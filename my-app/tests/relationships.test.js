import test from 'node:test'
import assert from 'node:assert/strict'
import { characters } from '../src/characters/roster.js'
import { createPersona } from '../src/characters/personas.js'
import { initialSocialState, socialReducer, relationshipFor, requestIdFor } from '../src/characters/relationships.js'
import { MAX_CONVERSATION_LINES } from '../src/characters/dialogueContract.js'

let sequence = 0
const profile = () => socialReducer(initialSocialState, { type: 'profile', name: '  River  ' })
const start = (state, day = 0, characterId = 'jane', overrides = {}) => socialReducer(state, { type: 'start', id: `visit-${sequence++}`, characterId, day, timeOfDay: 'Day', view: 'neighborhood', ...overrides })
const reply = (state, index = 0) => socialReducer(state, { type: 'reply', text: state.encounter.suggestions[index] })
const leave = (state) => socialReducer(state, { type: 'leave' })
const result = { line: 'We have a plan for our meal.', suggestions: ['Model suggestion one', 'Model suggestion two'], memory: 'Jane and River met at the ramen shop.', acceptsDate: false }
const successAction = (state, overrides = {}) => ({ type: 'dialogue-success', requestId: requestIdFor(state.encounter), attempt: state.encounter.attempt, result: { ...result, ...overrides } })
const receive = (state, overrides) => socialReducer(state, successAction(state, overrides))
function finish(state, closingIndex = 0, overrides = {}) {
  state = receive(state)
  for (let i = 0; i < 3; i++) state = receive(reply(state))
  return receive(reply(state, closingIndex), overrides)
}

test('generated personas are stable, varied, and developer-overridable', () => {
  assert.deepEqual(createPersona('jane'), createPersona('jane'))
  assert.notDeepEqual(createPersona('jane'), createPersona('jane', 'different-seed'))
  assert.equal(new Set(characters.map((person) => JSON.stringify(person.persona))).size, 3)
  assert.equal(createPersona('jane', undefined, { goal: 'Open a bakery.' }).goal, 'Open a bakery.')
  for (const person of characters) {
    assert.ok(person.age >= 18)
    assert.equal(person.persona.traits.length, 3)
    assert.ok(person.persona.voice && person.persona.background && person.persona.flaw)
    assert.equal(person.activity.nodes, undefined)
  }
})

test('profile and venue rules still protect encounters', () => {
  assert.equal(socialReducer(initialSocialState, { type: 'profile', name: ' ' }), initialSocialState)
  const state = profile()
  assert.equal(state.player.name, 'River')
  assert.equal(Object.hasOwn(state.player, 'gender'), false)
  assert.equal(start(initialSocialState), initialSocialState)
  for (const change of [{ timeOfDay: 'Dawn' }, { view: 'room' }, { day: -1 }, { day: NaN }, { characterId: 'unknown' }, { id: '' }]) {
    assert.equal(start(state, 0, 'jane', change), state)
  }
  const active = start(state)
  assert.equal(start(active, 0, 'mina'), active)
  assert.equal(socialReducer(active, { type: 'profile', name: 'New' }), active)
})

test('failed, duplicate and stale responses cannot advance progress', () => {
  const loading = start(profile())
  assert.equal(reply(loading), loading)
  const oldResponse = successAction(loading)
  let failed = socialReducer(loading, { type: 'dialogue-error', requestId: oldResponse.requestId, attempt: 0, message: 'Try again' })
  assert.equal(failed.encounter.status, 'error')
  assert.equal(relationshipFor(failed, 'jane').friendship, 0)
  failed = socialReducer(failed, { type: 'retry' })
  assert.equal(failed.encounter.attempt, 1)
  assert.equal(socialReducer(failed, oldResponse), failed)
  const ready = receive(failed)
  assert.equal(socialReducer(ready, successAction(failed)), ready)
  assert.equal(ready.encounter.transcript.length, 1)
  const newVisit = start(leave(ready))
  assert.equal(socialReducer(newVisit, oldResponse), newVisit)
  assert.equal(socialReducer(newVisit, successAction(newVisit, { line: '' })), newVisit)
})

test('every visit settles its goal and concludes within ten lines, including the goodbye', () => {
  let state = receive(start(profile()))
  assert.equal(socialReducer(state, { type: 'reply', text: 'invented option' }), state)
  assert.equal(socialReducer(state, { type: 'reply', intent: 'finish', text: state.encounter.suggestions[0] }), state)
  assert.ok(!state.encounter.suggestions.includes('Model suggestion one'), 'The model cannot replace objective choices')
  for (let i = 0; i < 3; i++) {
    state = receive(reply(state))
    assert.equal(state.encounter.transcript.length, 3 + i * 2)
    assert.equal(relationshipFor(state, 'jane').friendship, 0)
  }
  assert.match(state.encounter.outcome, /share a taste.*different tastes.*interest in Jane/)
  state = receive(reply(state))
  assert.equal(state.encounter.finished, true)
  assert.equal(state.encounter.transcript.length, 9)
  assert.ok(state.encounter.transcript.length <= MAX_CONVERSATION_LINES)
  assert.deepEqual(state.encounter.suggestions, [])
  assert.equal(reply(state), state)
  assert.equal(receive(state), state)
  assert.equal(relationshipFor(state, 'jane').friendship, 10)
  assert.equal(relationshipFor(state, 'jane').trust, 2)
  assert.equal(relationshipFor(state, 'jane').comfort, 1)
})

test('failed closing can retry without extra lines, rewards, or losing the objective', () => {
  let state = receive(start(profile()))
  for (let i = 0; i < 3; i++) state = receive(reply(state))
  state = reply(state)
  const failedAction = { type: 'dialogue-error', requestId: requestIdFor(state.encounter), attempt: 0, message: 'Try again' }
  state = socialReducer(state, failedAction)
  assert.equal(state.encounter.transcript.length, 8)
  assert.equal(state.encounter.finished, false)
  assert.equal(relationshipFor(state, 'jane').visits, 0)
  assert.equal(relationshipFor(state, 'jane').trust, 0)
  assert.equal(relationshipFor(state, 'jane').memory, '')
  state = socialReducer(state, { type: 'retry' })
  state = receive(state)
  assert.equal(state.encounter.transcript.length, 9)
  assert.equal(state.encounter.finished, true)
  assert.equal(relationshipFor(state, 'jane').visits, 1)
  assert.equal(relationshipFor(state, 'jane').trust, 2)
  assert.equal(receive(state), state, 'A duplicate closing cannot reapply its effect')
})

test('early departure awards nothing; revisits reward once per day and scores cap at 100', () => {
  assert.equal(relationshipFor(leave(receive(start(profile()))), 'jane').visits, 0)
  let state = finish(start(profile()))
  assert.equal(relationshipFor(state, 'jane').friendship, 10)
  assert.equal(state.encounter.earned, true)
  state = finish(start(leave(state)))
  assert.equal(state.encounter.earned, false)
  assert.equal(relationshipFor(state, 'jane').friendship, 10)
  assert.equal(relationshipFor(state, 'jane').visits, 2)
  for (let day = 1; day < 12; day++) state = finish(start(leave(state), day))
  assert.equal(relationshipFor(state, 'jane').friendship, 100)
  assert.equal(relationshipFor(state, 'mina').friendship, 0)
})

test('optional romance is part of the closing exchange and cannot extend the visit', () => {
  const first = finish(start(profile()), 1, { acceptsDate: true })
  assert.equal(relationshipFor(first, 'jane').romantic, false)
  const familiar = leave(first)
  const accepted = finish(start(familiar, 1), 1, { acceptsDate: true })
  assert.equal(relationshipFor(accepted, 'jane').romantic, true)
  assert.equal(accepted.encounter.transcript.length, 9)
  assert.equal(accepted.encounter.finished, true)
  const declined = finish(start(familiar, 1), 1, { acceptsDate: false })
  assert.equal(relationshipFor(declined, 'jane').romantic, false)
  assert.equal(declined.encounter.finished, true)
  const mina = finish(start(profile(), 0, 'mina'), 1, { acceptsDate: true })
  assert.equal(relationshipFor(mina, 'mina').romantic, false)
})
