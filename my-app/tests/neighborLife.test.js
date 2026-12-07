import test from 'node:test'
import assert from 'node:assert/strict'
import { characters } from '../src/characters/roster.js'
import { advanceNeighborLife, answerNeighborOffer, createNeighborLife, lifePlaces, noticePlayer, streetPath } from '../src/characters/neighborLife.js'
import { isWalkable } from '../src/streetView.js'

test('plans respond to weather and travel continuously on connected streets', () => {
  const initial = createNeighborLife(.34)
  const clear = advanceNeighborLife(initial, .341, 'spring', 'clear')
  const rainy = advanceNeighborLife(initial, .341, 'spring', 'rain')
  assert.notEqual(clear.agents.jane.target, rainy.agents.jane.target)
  assert.match(rainy.agents.jane.reason, /weather/)
  assert.deepEqual(initial, createNeighborLife(.34), 'planning does not mutate the prior state')
  for (const from of Object.keys(lifePlaces)) for (const to of Object.keys(lifePlaces)) {
    const route = streetPath(from, to)
    assert.equal(route.at(-1) ?? from, to)
    let current = from
    for (const next of route) { assert.ok(lifePlaces[current].links.includes(next)); current = next }
  }
  let state = initial
  for (let tick = 1; tick <= 500; tick++) {
    const previous = state
    state = advanceNeighborLife(state, .34 + tick * .001, 'spring', 'rain')
    for (const person of characters) {
      const agent = state.agents[person.id], before = previous.agents[person.id]
      assert.ok(isWalkable(agent.x, agent.z), `${person.name} remains on a street`)
      assert.ok(Math.hypot(agent.x - before.x, agent.z - before.z) <= .121, 'no teleporting during normal time')
    }
  }
  assert.equal(advanceNeighborLife(state, state.time, 'spring', 'rain'), state, 'paused time makes no changes')
})

test('neighbors can cross paths without generating greeting events', () => {
  const state = createNeighborLife(.5)
  const atCrossroads = (agent) => ({ ...agent, ...lifePlaces.crossroads, at: 'crossroads', path: [], nextDecision: 2, available: true })
  const placed = { ...state, agents: { ...state.agents, jane: atCrossroads(state.agents.jane), mina: atCrossroads(state.agents.mina) } }
  const met = advanceNeighborLife(placed, .501, 'spring', 'clear')
  assert.deepEqual(met.events, [])
  assert.deepEqual(met.agents.jane.memories, [])
  assert.deepEqual(met.agents.mina.memories, [])
  const stillTogether = advanceNeighborLife(met, .502, 'spring', 'clear')
  assert.deepEqual(stillTogether.events, [])
  const jumped = advanceNeighborLife(stillTogether, 7.5, 'spring', 'rain')
  assert.deepEqual(jumped.events, stillTogether.events, 'skipped time does not invent events')
})

test('a neighbor may invite a familiar nearby player, who can decline without changing scores', () => {
  const state = createNeighborLife(.34)
  assert.equal(noticePlayer(state, 'jane', { visits: 0, trust: 0 }), state)
  assert.equal(noticePlayer(state, 'jane', { visits: 1, trust: -1 }), state)
  const bond = { visits: 1, friendship: 10, trust: 0, comfort: 1 }
  const offered = noticePlayer(state, 'jane', bond)
  assert.equal(offered.agents.jane.lastOffer.status, 'pending')
  assert.match(offered.events.at(-1).text, /invited you/)
  assert.equal(noticePlayer(offered, 'jane', bond), offered, 'no repeated invitation that day')
  const declined = answerNeighborOffer(offered, 'jane', false)
  assert.equal(declined.agents.jane.lastOffer.status, 'declined')
  assert.deepEqual(bond, { visits: 1, friendship: 10, trust: 0, comfort: 1 })
  assert.equal(answerNeighborOffer(declined, 'jane', true), declined)
  const accepted = answerNeighborOffer(offered, 'jane', true)
  assert.equal(accepted.agents.jane.lastOffer.status, 'accepted')
})
