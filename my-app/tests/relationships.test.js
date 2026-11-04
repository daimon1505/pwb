import test from 'node:test'
import assert from 'node:assert/strict'
import { characters } from '../src/characters/roster.js'
import { initialSocialState, socialReducer, choicesFor, relationshipFor, friendshipLabel, personalize } from '../src/characters/relationships.js'

const profile = () => socialReducer(initialSocialState, { type: 'profile', name: '  River  ' })
const start = (state, day = 0, characterId = 'jane', overrides = {}) => socialReducer(state, { type: 'start', characterId, day, timeOfDay: 'Day', view: 'neighborhood', ...overrides })
function finish(state, romantic = false) {
  const character = characters.find((person) => person.id === state.encounter.characterId)
  while (!state.encounter.finished) {
    const choices = choicesFor(character, state.encounter, relationshipFor(state, character.id))
    const choice = romantic ? choices.find((item) => item.romantic) ?? choices[0] : choices[0]
    state = socialReducer(state, { type: 'choose', choiceId: choice.id })
  }
  return state
}
const leave = (state) => socialReducer(state, { type: 'leave' })

test('profile requires only a nonblank name and ignores the removed gender field', () => {
  assert.equal(socialReducer(initialSocialState, { type: 'profile', name: ' ' }), initialSocialState)
  assert.equal(profile().player.name, 'River')
  assert.equal(Object.hasOwn(profile().player, 'gender'), false)
  const legacyInput = socialReducer(initialSocialState, { type: 'profile', name: 'River', gender: 'old value' })
  assert.equal(Object.hasOwn(legacyInput.player, 'gender'), false)
})

test('encounters require a player, an available character, outdoors, and a valid day', () => {
  assert.equal(start(initialSocialState), initialSocialState)
  const state = profile()
  for (const change of [{ timeOfDay: 'Dawn' }, { view: 'room' }, { day: -1 }, { day: NaN }, { characterId: 'unknown' }]) {
    assert.equal(start(state, 0, 'jane', change), state)
  }
  const active = start(state)
  assert.equal(start(active, 0, 'mina'), active)
  assert.equal(socialReducer(active, { type: 'profile', name: 'New' }), active)
})

test('leaving early and forged choices award nothing; completed activity awards only once per day', () => {
  const state = start(profile())
  assert.equal(socialReducer(state, { type: 'choose', choiceId: 'romance' }), state)
  assert.deepEqual(leave(state).relationships, {})
  const complete = finish(state)
  assert.equal(relationshipFor(complete, 'jane').friendship, 10)
  assert.equal(relationshipFor(complete, 'jane').visits, 1)
  assert.equal(socialReducer(complete, { type: 'choose', choiceId: 'friendship' }), complete)
  const closed = leave(complete)
  assert.equal(start(closed), closed)
  assert.ok(start(closed, 1).encounter)
  assert.ok(start(closed, 0, 'mina').encounter)
  assert.match(complete.encounter.transcript[0].text, /River/)
})

test('friendship advances separately from optional romance without gender selection', () => {
  const first = finish(start(profile()), true)
  assert.equal(relationshipFor(first, 'jane').romantic, false)
  const second = finish(start(leave(first), 1), true)
  assert.equal(relationshipFor(second, 'jane').romantic, true)
  assert.equal(friendshipLabel(relationshipFor(second, 'jane').friendship), 'Friend')
  assert.match(second.encounter.transcript.at(-1).text, /date/)
  let friends = profile()
  for (let day = 0; day < 12; day++) friends = leave(finish(start(friends, day), false))
  assert.equal(relationshipFor(friends, 'jane').friendship, 100)
  assert.equal(relationshipFor(friends, 'jane').romantic, false)
  assert.equal(friendshipLabel(100), 'Close friend')
})

test('friendship-only characters never offer romance and relationships remain independent', () => {
  let state = profile()
  for (let day = 0; day < 4; day++) state = leave(finish(start(state, day, 'mina'), true))
  assert.equal(relationshipFor(state, 'mina').romantic, false)
  assert.equal(relationshipFor(state, 'jane').friendship, 0)
})

test('every curated dialogue branch reaches a valid ending', () => {
  assert.equal(new Set(characters.map((character) => character.id)).size, characters.length)
  for (const character of characters) {
    assert.ok(character.age >= 18)
    assert.ok(character.available.length)
    if (character.romance) assert.ok(character.activity.romanticReply)
    function walk(state, depth = 0) {
      assert.ok(depth < 10, `${character.id}: dialogue loop`)
      assert.ok(!state.encounter.transcript.at(-1).text.includes('{name}'))
      if (state.encounter.finished) { assert.equal(relationshipFor(state, character.id).visits, 1); return }
      const choices = choicesFor(character, state.encounter, relationshipFor(state, character.id))
      assert.ok(choices.length, `${character.id}: dead end`)
      assert.equal(new Set(choices.map((choice) => choice.id)).size, choices.length)
      for (const choice of choices) walk(socialReducer(state, { type: 'choose', choiceId: choice.id }), depth + 1)
    }
    walk(start(profile(), 0, character.id))
  }
})

test('player names are interpolated literally, including replacement-pattern characters', () => {
  assert.equal(personalize('Hello, {name}!', '$&'), 'Hello, $&!')
  assert.equal(personalize('{name} and {name}', '<River>'), '<River> and <River>')
})
