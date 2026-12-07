import test from 'node:test'
import assert from 'node:assert/strict'
import { gameGuidance } from '../src/gameGuidance.js'

const context = { player: { name: 'River' }, relationships: {}, day: 0, timeOfDay: 'Day', view: 'neighborhood' }

test('the first prompt explains character setup before meetings', () => {
  const prompt = gameGuidance({ ...context, player: null })
  assert.equal(prompt.action, 'story')
  assert.match(prompt.message, /Create your character/)
})

test('players in their room are guided outside before a visit', () => {
  assert.equal(gameGuidance({ ...context, view: 'room' }).action, 'outside')
})

test('nighttime guidance opens messages and explains which neighbors are unlocked', () => {
  const room = { ...context, view: 'room', timeOfDay: 'Night' }
  const locked = gameGuidance(room)
  assert.equal(locked.action, 'phone')
  assert.match(locked.message, /Complete an in-person visit/)
  const unlocked = gameGuidance({ ...room, relationships: { theo: { visits: 1, friendship: 10 }, jane: { visits: 0, friendship: 10 } } })
  assert.equal(unlocked.action, 'phone')
  assert.match(unlocked.message, /Theo/)
  assert.doesNotMatch(unlocked.message, /Jane/)
})

test('nighttime guidance does not suggest a finished text again after midnight', () => {
  const prompt = gameGuidance({ ...context, view: 'room', timeOfDay: 'Night', day: 1, dayPhase: .02,
    relationships: { theo: { visits: 1, friendship: 10 } }, textThreads: { theo: [{ night: 0, finished: true }] } })
  assert.match(prompt.message, /chatted.*tonight/i)
  assert.doesNotMatch(prompt.message, /Message Theo/)
})

test('availability and daily visit status determine who can earn points now', () => {
  const first = gameGuidance(context)
  assert.match(first.message, /Jane, Theo, Mina are available/)
  const afterJane = gameGuidance({ ...context, relationships: { jane: { visits: 1, lastDay: 0 } } })
  assert.match(afterJane.message, /Theo, Mina are available/)
  assert.doesNotMatch(afterJane.message, /Jane/)
  const night = gameGuidance({ ...context, timeOfDay: 'Night' })
  assert.match(night.message, /Jane is available/)
  assert.doesNotMatch(night.message, /Theo|Mina/)
})

test('same-day revisits remain possible while the next daily reward waits', () => {
  const prompt = gameGuidance({ ...context, timeOfDay: 'Night', relationships: { jane: { visits: 1, lastDay: 0 } } })
  assert.equal(prompt.action, 'time')
  assert.match(prompt.message, /visit again/)
  assert.match(prompt.message, /another day/)
})

test('a later day refreshes the suggestion without mutating progress', () => {
  const relationships = { jane: { visits: 1, lastDay: 0 } }
  const prompt = gameGuidance({ ...context, relationships, day: 1, timeOfDay: 'Night' })
  assert.match(prompt.title, /day 2/)
  assert.match(prompt.message, /Jane is available/)
  assert.equal(relationships.jane.lastDay, 0)
})

test('an unavailable time points to the time controls', () => {
  const prompt = gameGuidance({ ...context, timeOfDay: 'unknown' })
  assert.equal(prompt.action, 'time')
  assert.match(prompt.message, /No neighbors are available/)
})
