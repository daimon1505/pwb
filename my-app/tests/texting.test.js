import test from 'node:test'
import assert from 'node:assert/strict'
import { validateRequest, generateDialogue, createModelRequest } from '../server/dialogue.js'
import { initialSocialState, socialReducer, requestIdFor, relationshipFor, threadsFor, nightFor } from '../src/characters/relationships.js'
import { canText } from '../src/characters/textStories.js'
import { getCharacter } from '../src/characters/roster.js'
import { goalFor } from '../src/characters/conversationGoals.js'
import { buildDialogueTree } from '../src/characters/dialogueTree.js'
import { validDialogue } from '../src/characters/dialogueContract.js'

const bond = { friendship: 10, visits: 1, texts: 0, romantic: false, trust: 0, comfort: 0, lastDay: 0, memory: '', lastApproach: 'open' }
function begin(id, day = 1, updates = {}) {
  let state = socialReducer(initialSocialState, { type: 'profile', name: 'River' })
  state = { ...state, relationships: { [id]: { ...bond, ...updates } } }
  return socialReducer(state, { type: 'start', id: `text-${id}`, characterId: id, channel: 'text', day, timeOfDay: 'Night', view: 'room' })
}
function body(state) {
  const e = state.encounter
  return { requestId: requestIdFor(e), channel: e.channel, characterId: e.characterId, playerName: state.player.name, intent: e.intent,
    context: { day: e.day, timeOfDay: e.timeOfDay, season: e.season }, relationship: relationshipFor(state, e.characterId),
    transcript: e.transcript.map(({ role, text }) => ({ role, text })) }
}
async function advance(state) {
  const result = await generateDialogue(validateRequest(body(state)), {})
  assert.ok(validDialogue(result), result.line)
  return socialReducer(state, { type: 'dialogue-success', requestId: requestIdFor(state.encounter), attempt: state.encounter.attempt, result })
}

test('texting unlocks after a completed visit and requires nighttime at home', () => {
  assert.equal(canText(null), false)
  assert.equal(canText({ visits: 0, friendship: 10 }), false)
  assert.equal(canText({ visits: 1, friendship: 0 }), false)
  assert.equal(canText(bond), true)
  const ready = { ...initialSocialState, player: { name: 'River' }, relationships: { theo: bond } }
  const action = { type: 'start', id: 'test', characterId: 'theo', channel: 'text', day: 1, view: 'room', timeOfDay: 'Night' }
  assert.equal(socialReducer(ready, { ...action, view: 'neighborhood' }), ready)
  assert.equal(socialReducer(ready, { ...action, timeOfDay: 'Day' }), ready)
  assert.equal(socialReducer(ready, { ...action, characterId: 'unknown' }), ready)
  assert.ok(socialReducer(ready, action).encounter, 'Theo can text at night even when his library is closed')
  assert.throws(() => validateRequest({ ...body(begin('theo')), context: { day: 1, timeOfDay: 'Day', season: 'spring' } }), { code: 'invalid_request' })
  assert.throws(() => validateRequest({ ...body(begin('theo')), relationship: { ...bond, friendship: 0 } }), { code: 'invalid_request' })
})

test('all nighttime message paths conclude, remember choices, and share the daily reward limit', async () => {
  for (const id of ['jane', 'theo', 'mina']) for (const count of [0, 1]) for (let path = 0; path < 8; path++) {
    let state = begin(id, 1, { texts: count })
    const input = validateRequest(body(state))
    const model = createModelRequest(input, 'test')
    assert.match(model.instructions, /nighttime in-game text exchange/)
    assert.match(model.instructions, /physically together/)
    assert.match(goalFor(getCharacter(id), state.encounter.storyBond).id, /^text-/)
    state = await advance(state)
    for (let step = 0; step < 3; step++) {
      state = socialReducer(state, { type: 'reply', text: state.encounter.suggestions[(path >> step) & 1] })
      state = await advance(state)
    }
    assert.equal(state.encounter.suggestions.length, 2)
    assert.ok(state.encounter.suggestions.every((choice) => !choice.includes('date')))
    state = await advance(socialReducer(state, { type: 'reply', text: state.encounter.suggestions[0] }))
    assert.equal(state.encounter.finished, true)
    assert.equal(state.encounter.transcript.length, 9)
    const after = relationshipFor(state, id)
    assert.equal(after.visits, 1, 'A text is not an in-person visit')
    assert.equal(after.texts, count + 1)
    assert.equal(after.friendship, 20)
    assert.equal(after.lastVisit.kind, 'text')
    assert.match(after.memory, /nighttime messages/)
    const current = socialReducer(state, { type: 'leave' })
    const repeat = socialReducer(current, { type: 'start', id: 'again', characterId: id, channel: 'text', day: 1, timeOfDay: 'Night', view: 'room' })
    assert.equal(repeat, current, 'A second conversation cannot start the same night')
    assert.deepEqual(threadsFor(current, id)[0].transcript, state.encounter.transcript, 'The actual messages remain in history')
    const next = socialReducer(current, { type: 'start', id: 'next-night', characterId: id, channel: 'text', day: 2, timeOfDay: 'Night', view: 'room' })
    assert.ok(next.encounter, 'A new conversation opens the following night')
    assert.equal(threadsFor(next, id).length, 2, 'Earlier messages remain available')
  }
})

test('leaving a text preserves the thread and resumes it without starting over', async () => {
  let state = await advance(begin('theo'))
  state = socialReducer(state, { type: 'reply', text: state.encounter.suggestions[0] })
  state = await advance(state)
  const transcript = state.encounter.transcript
  const left = socialReducer(state, { type: 'leave' })
  assert.deepEqual(threadsFor(left, 'theo')[0].transcript, transcript)
  const duplicate = socialReducer(left, { type: 'start', id: 'new', characterId: 'theo', channel: 'text', day: 1, timeOfDay: 'Night', view: 'room' })
  assert.equal(duplicate, left)
  const resumed = socialReducer(left, { type: 'resume-text', characterId: 'theo', day: 1, timeOfDay: 'Night', view: 'room' })
  assert.deepEqual(resumed.encounter.transcript, transcript)
  assert.equal(resumed.encounter.id, state.encounter.id)
  assert.equal(socialReducer(left, { type: 'resume-text', characterId: 'theo', day: 1, timeOfDay: 'Day', view: 'room' }), left)
})

test('the nightly limit survives midnight and is separate for each neighbor', async () => {
  assert.equal(nightFor(1, .02), nightFor(0, .9))
  let state = begin('theo', 0)
  state = { ...state, relationships: { ...state.relationships, jane: bond } }
  state = await advance(state)
  state = socialReducer(state, { type: 'leave' })
  const sameNight = { type: 'start', id: 'again', characterId: 'theo', channel: 'text', day: 1, dayPhase: .02, timeOfDay: 'Night', view: 'room' }
  assert.equal(socialReducer(state, sameNight), state)
  const resumed = socialReducer(state, { ...sameNight, type: 'resume-text' })
  assert.equal(resumed.encounter.id, 'text-theo')
  const other = socialReducer(state, { ...sameNight, id: 'jane', characterId: 'jane' })
  assert.equal(other.encounter.characterId, 'jane')
  const nextNight = socialReducer(state, { ...sameNight, dayPhase: .9 })
  assert.equal(nextNight.encounter.id, 'again')
})

test('a message thread cannot be replayed as an in-person conversation or forged', () => {
  const state = begin('theo')
  const invalid = { ...body(state), channel: 'visit' }
  assert.throws(() => validateRequest(invalid), { code: 'invalid_request' })
  assert.throws(() => validateRequest({ ...body(state), channel: 'unknown' }), { code: 'invalid_request' })
})


test('the dialogue viewer previews the next text without inventing an in-person visit', () => {
  for (const id of ['jane', 'theo', 'mina']) {
    const person = getCharacter(id)
    const context = { ...bond, channel: 'text', texts: 0 }
    const tree = buildDialogueTree(person, context, 1)
    const next = goalFor(person, { ...context, texts: 1 }).opening
    assert.notEqual(tree.opening, next)
    assert.ok(tree.leaves.every((leaf) => leaf.nextOpening === next))
    assert.ok(tree.leaves.every((leaf) => leaf.closings.every((choice) => choice.intent === 'finish')))
  }
})
