import test from 'node:test'
import assert from 'node:assert/strict'
import { morningAfter } from '../src/homeActivities.js'
import { gameGuidance } from '../src/gameGuidance.js'
import { initialSocialState, socialReducer } from '../src/characters/relationships.js'
import { outfitColors } from '../src/characters/appearance.js'

const base = { player: { name: 'River' }, relationships: {}, day: 1, timeOfDay: 'Day', view: 'neighborhood' }

test('sleep advances to the next 8 AM, including after midnight and over a season boundary', () => {
  assert.equal(morningAfter(.875), 1 + 8 / 24)
  assert.equal(morningAfter(1.1), 1 + 8 / 24)
  assert.equal(morningAfter(89.9), 90 + 8 / 24)
})

test('trying on an outfit immediately changes the player appearance', () => {
  let state = socialReducer(initialSocialState, { type: 'profile', name: 'River' })
  const before = state.player.appearance.color
  const selected = outfitColors.find((color) => color !== before)
  state = socialReducer(state, { type: 'change-outfit', color: selected })
  assert.equal(state.player.appearance.color, selected)
  assert.equal(socialReducer(state, { type: 'change-outfit', color: 'red' }), state)
  assert.equal(socialReducer(initialSocialState, { type: 'change-outfit', color: selected }), initialSocialState)
  const inConversation = { ...state, encounter: {} }
  assert.equal(socialReducer(inConversation, { type: 'change-outfit', color: before }), inConversation)
})

test('the dusk prompt points to outfits, messaging, and rest', () => {
  const guidance = gameGuidance({ ...base, view: 'room', timeOfDay: 'Dusk' })
  assert.equal(guidance.action, 'home')
  assert.match(guidance.message, /outfit.*rest.*text/)
})
