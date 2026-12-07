import test from 'node:test'
import assert from 'node:assert/strict'
import { characters, getCharacter } from '../src/characters/roster.js'
import { buildDialogueTree, isPlayedPath } from '../src/characters/dialogueTree.js'
import { emptyRelationship, initialSocialState, socialReducer, relationshipFor, requestIdFor } from '../src/characters/relationships.js'
import { validateRequest, generateDialogue } from '../server/dialogue.js'
import { temperaments } from '../src/characters/personas.js'

let sequence = 0

test('hypothetical persona traits affect scene selection and offline date preview without changing the cast', () => {
  const original = getCharacter('jane')
  const before = JSON.stringify(original)
  const warm = { ...original, persona: { ...original.persona, ...temperaments[0] } }
  const reserved = { ...original, persona: { ...original.persona, ...temperaments[1] } }
  const bond = { ...emptyRelationship, visits: 1, friendship: 10, trust: 0 }
  const warmTree = buildDialogueTree(warm, bond, 1)
  const reservedTree = buildDialogueTree(reserved, bond, 1)
  assert.notEqual(warmTree.goal.id, reservedTree.goal.id)
  assert.equal(warmTree.leaves[0].closings.find((closing) => closing.id === 'date').accepted, true)
  assert.equal(reservedTree.leaves[0].closings.find((closing) => closing.id === 'date').accepted, false)
  assert.equal(JSON.stringify(original), before)
  assert.equal(relationshipFor(initialSocialState, original.id).friendship, 0)
})
async function receive(state) {
  const encounter = state.encounter
  const input = validateRequest({ requestId: requestIdFor(encounter), characterId: encounter.characterId,
    playerName: state.player.name, intent: encounter.intent,
    relationship: relationshipFor(state, encounter.characterId),
    context: { day: encounter.day, season: 'spring', timeOfDay: 'Day' },
    transcript: encounter.transcript.map(({ role, text }) => ({ role, text })) })
  const result = await generateDialogue(input, { fetchImpl: () => assert.fail('Inspecting branches must not require a provider') })
  return socialReducer(state, { type: 'dialogue-success', requestId: requestIdFor(encounter), attempt: encounter.attempt, result })
}

test('tree contains every authored branch with unique paths and the correct conditional endings', () => {
  for (const person of characters) {
    const bond = Object.freeze({ ...emptyRelationship })
    const before = JSON.stringify(bond)
    const tree = buildDialogueTree(person, bond, 0)
    assert.equal(tree.roots.length, 2)
    assert.equal(tree.nodes.length, 14)
    assert.equal(tree.leaves.length, 8)
    assert.equal(new Set(tree.nodes.map((node) => node.id)).size, 14)
    assert.equal(JSON.stringify(bond), before)
    for (const node of tree.nodes) {
      assert.equal(node.decisions.length, node.depth)
      assert.equal(node.children.length, node.complete ? 0 : 2)
      assert.ok(node.reply)
      assert.equal(node.projection !== null, node.complete)
    }
    for (const leaf of tree.leaves) {
      assert.equal(leaf.closings.filter((closing) => closing.available).length, 2)
      assert.equal(leaf.closings.some((closing) => closing.id === 'date'), person.romance)
    }
  }
  const jane = buildDialogueTree(getCharacter('jane'), emptyRelationship, 0)
  assert.ok(jane.nodes.find((node) => node.id === 'jane/share/dismiss/repair'))
  assert.equal(jane.nodes.some((node) => node.id === 'jane/share/different/repair'), false)
  assert.equal(jane.leaves.find((node) => node.id.endsWith('/dismiss/quiet')).effect.trust, -1)
  assert.equal(jane.leaves.find((node) => node.id.endsWith('/dismiss/repair')).effect.trust, 0)
})

test('every preview agrees with actual visits, including caps, daily limits, closing gates, and offline dates', async () => {
  for (const person of characters) for (const context of [
    {}, { friendship: 10, lastDay: 2 }, { friendship: 20, trust: 2 },
    { friendship: 95, trust: 99, comfort: 100 }, { friendship: 20, trust: -1 },
    { friendship: 40, romantic: true },
  ]) {
    const bond = { ...emptyRelationship, ...context, romantic: person.romance && !!context.romantic }
    const tree = buildDialogueTree(person, bond, 2)
    for (const leaf of tree.leaves) for (const closing of leaf.closings.filter((item) => item.available)) {
      let state = socialReducer(initialSocialState, { type: 'profile', name: 'River' })
      state = { ...state, relationships: { [person.id]: bond } }
      state = await receive(socialReducer(state, { type: 'start', id: `debug-${sequence++}`, characterId: person.id, day: 2, timeOfDay: 'Day', view: 'neighborhood' }))
      assert.equal(state.encounter.transcript[0].text, tree.opening)
      for (const decision of leaf.decisions) state = await receive(socialReducer(state, { type: 'reply', text: decision.text }))
      assert.equal(state.encounter.transcript.at(-1).text, leaf.reply)
      state = await receive(socialReducer(state, { type: 'reply', text: closing.text }))
      const actual = relationshipFor(state, person.id)
      assert.equal(state.encounter.finished, true)
      assert.equal(state.encounter.transcript.length, 9)
      assert.equal(state.encounter.transcript.at(-1).text, closing.reply)
      assert.deepEqual(actual.lastVisit.changes, leaf.projection.changes)
      for (const key of ['friendship', 'trust', 'comfort']) assert.equal(actual[key], leaf.projection.scores[key])
      assert.equal(actual.lastVisit.levelAfter, leaf.projection.levelAfter)
      assert.equal(actual.romantic, closing.romanticAfter)
      assert.equal(actual.lastReflection, leaf.effect.reflection)
    }
  }
})

test('opening and locked date explanations follow the selected context rather than awarding future eligibility', () => {
  const jane = getCharacter('jane')
  const fresh = buildDialogueTree(jane, emptyRelationship, 0)
  const leaf = fresh.leaves[0]
  assert.equal(leaf.projection.levelAfter, 2)
  assert.equal(leaf.closings.find((closing) => closing.id === 'date').available, false)
  assert.match(leaf.closings.find((closing) => closing.id === 'date').reason, /previous completed visit/)
  const returning = buildDialogueTree(jane, { ...emptyRelationship, friendship: 10, visits: 1, lastApproach: 'strained' }, 0)
  assert.match(returning.opening, /brushed off/)
  assert.equal(returning.leaves[0].closings.find((closing) => closing.id === 'thanks').available, false)
  assert.equal(returning.leaves[0].closings.find((closing) => closing.id === 'date').available, true)
})

test('played labels follow actual choices and replies, not reused IDs in hypothetical scenes', () => {
  const person = getCharacter('jane')
  const playedBond = { ...emptyRelationship, visits: 1, friendship: 10, trust: 1, lastApproach: 'open' }
  const actual = buildDialogueTree(person, playedBond, 2)
  const played = actual.leaves[0].decisions
  assert.equal(isPlayedPath(person, actual.leaves[0], actual.bond, played, playedBond), true)
  const anotherScene = buildDialogueTree(person, { ...playedBond, visits: 2, friendship: 20 }, 2)
  assert.equal(isPlayedPath(person, anotherScene.leaves[0], anotherScene.bond, played, playedBond), false)
  const closerSameScene = buildDialogueTree(person, { ...playedBond, visits: 4, friendship: 20 }, 2)
  assert.equal(closerSameScene.leaves[0].decisions[0].text, played[0].text)
  assert.equal(isPlayedPath(person, closerSameScene.leaves[0], closerSameScene.bond, played, playedBond), false)
  assert.equal(isPlayedPath(person, actual.leaves[0], actual.bond, played.slice(0, 1), playedBond), false)
})
