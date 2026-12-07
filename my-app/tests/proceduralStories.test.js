import test from 'node:test'
import assert from 'node:assert/strict'
import { getCharacter } from '../src/characters/roster.js'
import { goalFor } from '../src/characters/conversationGoals.js'
import { initialSocialState, socialReducer, relationshipFor, requestIdFor } from '../src/characters/relationships.js'
import { buildDialogueTree } from '../src/characters/dialogueTree.js'
import { validateRequest, generateDialogue } from '../server/dialogue.js'
import { validDialogue, MAX_SUGGESTION } from '../src/characters/dialogueContract.js'
import { relationshipStage, repeatPoolSize } from '../src/characters/proceduralStories.js'

function agreementVisits(character) {
  return [1, 2, 3].find((visits) => goalFor(character, { visits }).id.startsWith('relationship-'))
}

async function advance(state) {
  const e = state.encounter
  const input = validateRequest({ requestId: requestIdFor(e), characterId: e.characterId, playerName: state.player.name, intent: e.intent,
    context: { day: e.day, season: e.season, timeOfDay: e.timeOfDay }, relationship: relationshipFor(state, e.characterId),
    transcript: e.transcript.map(({ role, text }) => ({ role, text })) })
  const result = await generateDialogue(input, {})
  assert.ok(validDialogue(result), `Invalid line: ${result.line}`)
  return socialReducer(state, { type: 'dialogue-success', requestId: requestIdFor(e), attempt: e.attempt, result })
}

test('repeat visits produce different grounded situations and the tree matches every playable path', async () => {
  for (const id of ['jane', 'theo', 'mina']) {
    const character = getCharacter(id)
    const names = new Set()
    for (let visits = 1; visits <= 3; visits++) {
      const bond = { friendship: 10, visits, romantic: false, trust: 1, comfort: 1, lastDay: null, memory: '', lastApproach: 'open' }
      const tree = buildDialogueTree(character, bond, 4)
      names.add(tree.goal.id)
      assert.equal(tree.leaves.length, 8)
      for (const leaf of tree.leaves) {
        let state = socialReducer(initialSocialState, { type: 'profile', name: 'River' })
        state = { ...state, relationships: { [id]: bond } }
        state = socialReducer(state, { type: 'start', id: `procedural-${id}-${visits}`, characterId: id, day: 4, timeOfDay: 'Day', view: 'neighborhood' })
        state = await advance(state)
        assert.equal(state.encounter.transcript[0].text, tree.opening)
        for (const choice of leaf.decisions) {
          assert.ok(choice.text.length <= MAX_SUGGESTION)
          state = socialReducer(state, { type: 'reply', text: choice.text })
          state = await advance(state)
        }
        assert.equal(state.encounter.transcript.at(-1).text, leaf.reply)
        state = await advance(socialReducer(state, { type: 'reply', text: leaf.closings[0].text }))
        assert.equal(state.encounter.transcript.length, 9)
        assert.equal(state.encounter.finished, true)
        assert.deepEqual(relationshipFor(state, id).lastVisit.changes, leaf.projection.changes)
        assert.equal(relationshipFor(state, id).visits, visits + 1)
      }
    }
    assert.equal(names.size, 3)
    assert.equal(goalFor(character, { visits: 4 }).id, goalFor(character, { visits: 1 }).id, 'Finite ingredients repeat after their calibrated window')
  }
})

test('romance framing requires mutual interest and is never generated for Mina', () => {
  const jane = getCharacter('jane'), mina = getCharacter('mina')
  assert.notEqual(goalFor(jane, { visits: 1, romantic: false }).opening, goalFor(jane, { visits: 1, romantic: true }).opening)
  assert.equal(goalFor(mina, { visits: 1, romantic: false }).opening, goalFor(mina, { visits: 1, romantic: true }).opening)
})

test('a generated date can be accepted, stays concluded, and preserves its scene', async () => {
  const id = 'jane', person = getCharacter(id)
  const bond = { friendship: 20, visits: 2, romantic: false, trust: 2, comfort: 1, lastDay: 3, memory: '', lastApproach: 'open' }
  const tree = buildDialogueTree(person, bond, 4)
  const leaf = tree.leaves[0]
  const date = leaf.closings.find((option) => option.intent === 'romance')
  assert.equal(date.available, true)
  let state = socialReducer(initialSocialState, { type: 'profile', name: 'River' })
  state = { ...state, relationships: { [id]: bond } }
  state = await advance(socialReducer(state, { type: 'start', id: 'procedural-date', characterId: id, day: 4, timeOfDay: 'Day', view: 'neighborhood' }))
  for (const choice of leaf.decisions) state = await advance(socialReducer(state, { type: 'reply', text: choice.text }))
  state = await advance(socialReducer(state, { type: 'reply', text: date.text }))
  assert.equal(state.encounter.finished, true)
  assert.equal(state.encounter.transcript.length, 9)
  assert.equal(relationshipFor(state, id).romantic, true)
  assert.equal(goalFor(person, state.encounter.storyBond).id, tree.goal.id)
  assert.match(relationshipFor(state, id).memory, /accepted/)
})

test('generated scenes respect text limits for light and romantic returning contexts', () => {
  for (const id of ['jane', 'theo', 'mina']) for (const visits of [1, 2, 3]) for (const lastApproach of ['open', 'light']) for (const romantic of [false, true]) {
    const tree = buildDialogueTree(getCharacter(id), { visits, lastApproach, romantic, friendship: 20 }, 2)
    for (const text of [tree.opening, ...tree.nodes.map((node) => node.reply)]) {
      assert.ok(text.length <= 180, text)
      assert.ok(text.trim().split(/\s+/u).length <= 30, text)
    }
  }
})

test('romantic repeat scenes have distinct situations and valid playable paths', async () => {
  for (const id of ['jane', 'theo']) {
    const person = getCharacter(id)
    const scenes = new Set()
    for (let visits = 1; visits <= 2; visits++) {
      const bond = { friendship: 20, visits, romantic: true, trust: 2, comfort: 1, lastDay: null, memory: '', lastApproach: 'open' }
      const tree = buildDialogueTree(person, bond, 1)
      scenes.add(tree.opening)
      for (const leaf of tree.leaves) {
        let state = socialReducer(initialSocialState, { type: 'profile', name: 'River' })
        state = { ...state, relationships: { [id]: bond } }
        state = await advance(socialReducer(state, { type: 'start', id: `romantic-${id}-${visits}`, characterId: id, day: 1, timeOfDay: 'Day', view: 'neighborhood' }))
        for (const choice of leaf.decisions) state = await advance(socialReducer(state, { type: 'reply', text: choice.text }))
        state = await advance(socialReducer(state, { type: 'reply', text: leaf.closings[0].text }))
        assert.equal(state.encounter.finished, true)
        assert.equal(state.encounter.transcript.length, 9)
        assert.equal(relationshipFor(state, id).romantic, true)
      }
    }
    assert.equal(scenes.size, 2)
  }
})

test('a first meeting introduces each character; leaving early never advances familiarity', async () => {
  for (const id of ['jane', 'theo', 'mina']) {
    const person = getCharacter(id)
    let state = socialReducer(initialSocialState, { type: 'profile', name: 'River' })
    state = await advance(socialReducer(state, { type: 'start', id: `intro-${id}`, characterId: id, day: 0, timeOfDay: 'Day', view: 'neighborhood' }))
    assert.match(state.encounter.transcript[0].text, new RegExp(`I’m ${person.name}`))
    state = socialReducer(state, { type: 'leave' })
    assert.equal(relationshipFor(state, id).visits, 0)
    state = await advance(socialReducer(state, { type: 'start', id: `intro-again-${id}`, characterId: id, day: 0, timeOfDay: 'Day', view: 'neighborhood' }))
    assert.match(state.encounter.transcript[0].text, new RegExp(`I’m ${person.name}`))
  }
})

test('disclosure progresses only after earned visits, friendship, and trust; actual speech is remembered', async () => {
  const id = 'jane', character = getCharacter(id)
  assert.equal(relationshipStage({ visits: 0, friendship: 100, trust: 99 }), 'introduction')
  assert.equal(relationshipStage({ visits: 2, friendship: 10, trust: 99 }), 'getting-to-know')
  assert.equal(relationshipStage({ visits: 2, friendship: 20, trust: 0 }), 'getting-to-know')
  assert.equal(relationshipStage({ visits: 1, friendship: 20, trust: 2 }), 'getting-to-know')
  assert.equal(relationshipStage({ visits: 2, friendship: 20, trust: 1 }), 'closer')

  let state = socialReducer(initialSocialState, { type: 'profile', name: 'River' })
  async function visit(day, token) {
    state = await advance(socialReducer(state, { type: 'start', id: token, characterId: id, day, timeOfDay: 'Day', view: 'neighborhood' }))
    for (let i = 0; i < 3; i++) state = await advance(socialReducer(state, { type: 'reply', text: state.encounter.suggestions[0] }))
    const actualSpeech = state.encounter.transcript[2].text
    state = await advance(socialReducer(state, { type: 'reply', text: state.encounter.suggestions[0] }))
    return actualSpeech
  }
  await visit(0, 'intro-progress')
  assert.equal(relationshipFor(state, id).visits, 1)
  state = socialReducer(state, { type: 'leave' })
  const familiar = await visit(0, 'familiar-same-day')
  assert.ok(familiar.length > 0)
  assert.ok(relationshipFor(state, id).memory.includes(familiar))
  assert.equal(relationshipFor(state, id).friendship, 10)
  assert.equal(relationshipStage(relationshipFor(state, id)), 'getting-to-know')
  state = socialReducer(state, { type: 'leave' })
  await visit(1, 'familiar-next-day')
  assert.equal(relationshipStage(relationshipFor(state, id)), 'closer')
  state = socialReducer(state, { type: 'leave' })
  const closer = await visit(2, 'closer-progress')
  const startingBond = state.encounter.storyBond
  const firstChoice = goalFor(character, startingBond).choices[0]
  const familiarIntro = goalFor(character, { ...startingBond, friendship: 10 }).branches[firstChoice.id].intro
  assert.notEqual(closer, familiarIntro, 'Earned closeness changes the personal detail')
  assert.ok(relationshipFor(state, id).memory.includes(closer))
  assert.equal(state.encounter.transcript.length, 9)
  assert.notEqual(goalFor(character, state.encounter.storyBond).id, '')
})

test('relationship needs lead to different agreements, visible effects, and truthful follow-ups', async () => {
  for (const id of ['jane', 'theo', 'mina']) {
    const character = getCharacter(id)
    const outcomes = []
    for (const response of [0, 1]) {
      let state = socialReducer(initialSocialState, { type: 'profile', name: 'River' })
      state = { ...state, relationships: { [id]: { friendship: 10, visits: agreementVisits(character), romantic: false, trust: 0, comfort: 0, lastDay: 0, memory: '', lastApproach: 'open' } } }
      const before = relationshipFor(state, id)
      const tree = buildDialogueTree(character, before, 1)
      const leaf = tree.leaves.find((node) => node.decisions[0].id === tree.roots[0].choice.id && node.decisions[1].id === tree.roots[0].children[response].choice.id && node.decisions[2].id === 'agree')
      state = await advance(socialReducer(state, { type: 'start', id: `agreement-${id}-${response}`, characterId: id, day: 1, timeOfDay: 'Day', view: 'neighborhood' }))
      for (const choice of leaf.decisions) state = await advance(socialReducer(state, { type: 'reply', text: choice.text }))
      assert.ok(!relationshipFor(state, id).lastAgreement, 'An unfinished visit cannot commit a plan')
      state = await advance(socialReducer(state, { type: 'reply', text: state.encounter.suggestions[0] }))
      const bond = relationshipFor(state, id)
      assert.equal(state.encounter.transcript.length, 9)
      assert.equal(bond.lastAgreement, leaf.effect.agreement)
      assert.match(bond.lastVisit.note, /You agreed:/)
      assert.deepEqual(bond.lastVisit.changes, leaf.projection.changes)
      state = socialReducer(state, { type: 'leave' })
      state = await advance(socialReducer(state, { type: 'start', id: `followup-${id}-${response}`, characterId: id, day: 1, timeOfDay: 'Day', view: 'neighborhood' }))
      assert.equal(state.encounter.transcript[0].text, leaf.nextOpening)
      assert.equal(relationshipFor(state, id).lastAgreement, bond.lastAgreement)
      const laterOpening = goalFor(character, { ...bond, visits: agreementVisits(character) + 3 }).opening
      assert.match(laterOpening, /Earlier, we agreed/)
      outcomes.push({ agreement: bond.lastAgreement, opening: laterOpening, changes: bond.lastVisit.changes })
    }
    assert.notEqual(outcomes[0].agreement, outcomes[1].agreement)
    assert.notEqual(outcomes[0].opening, outcomes[1].opening)
    assert.notDeepEqual(outcomes[0].changes, outcomes[1].changes)
  }
})

test('taking it slowly does not create an agreement or falsely claim one next time', async () => {
  const id = 'mina'
  let state = socialReducer(initialSocialState, { type: 'profile', name: 'River' })
  state = { ...state, relationships: { [id]: { friendship: 10, visits: agreementVisits(getCharacter(id)), romantic: false, trust: 0, comfort: 0, lastDay: 0, memory: '', lastApproach: 'open' } } }
  state = await advance(socialReducer(state, { type: 'start', id: 'no-promise', characterId: id, day: 1, timeOfDay: 'Day', view: 'neighborhood' }))
  for (const index of [0, 0, 1]) state = await advance(socialReducer(state, { type: 'reply', text: state.encounter.suggestions[index] }))
  state = await advance(socialReducer(state, { type: 'reply', text: state.encounter.suggestions[0] }))
  assert.equal(relationshipFor(state, id).lastAgreement, '')
  assert.equal(relationshipFor(state, id).lastVisit.note, 'You left this plan open for now.')
  state = socialReducer(state, { type: 'leave' })
  state = await advance(socialReducer(state, { type: 'start', id: 'no-promise-return', characterId: id, day: 1, timeOfDay: 'Day', view: 'neighborhood' }))
  assert.doesNotMatch(state.encounter.transcript[0].text, /agreed/)
})

test('AI wording cannot silently change an agreed plan, and unknown agreement IDs are rejected', async () => {
  const id = 'jane'
  let state = socialReducer(initialSocialState, { type: 'profile', name: 'River' })
  state = { ...state, relationships: { [id]: { friendship: 10, visits: agreementVisits(getCharacter(id)), romantic: false, trust: 0, comfort: 0, lastDay: 0, memory: '', lastApproach: 'open' } } }
  state = await advance(socialReducer(state, { type: 'start', id: 'ai-agreement', characterId: id, day: 1, timeOfDay: 'Day', view: 'neighborhood' }))
  for (const index of [0, 0]) state = await advance(socialReducer(state, { type: 'reply', text: state.encounter.suggestions[index] }))
  state = socialReducer(state, { type: 'reply', text: state.encounter.suggestions[0] })
  const e = state.encounter
  const body = { requestId: requestIdFor(e), characterId: id, playerName: 'River', intent: e.intent,
    context: { day: e.day, season: e.season, timeOfDay: e.timeOfDay }, relationship: relationshipFor(state, id),
    transcript: e.transcript.map(({ role, text }) => ({ role, text })) }
  assert.throws(() => validateRequest({ ...body, relationship: { ...body.relationship, lastAgreement: 'toString' } }), { code: 'invalid_request' })
  const input = validateRequest(body)
  const provider = async () => Response.json({ status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify({ line: 'I refuse the plan.', suggestions: [], memory: 'A conversation.', acceptsDate: false }) }] }] })
  const result = await generateDialogue(input, { apiKey: 'test', fetchImpl: provider })
  assert.equal(result.line, input.conversation.narrative.beat)
  assert.match(result.line, /check-in/)
})

test('activity scenes offer distinct reactions and endings without inventing agreements', () => {
  for (const id of ['jane', 'theo', 'mina']) {
    const character = getCharacter(id)
    const scenes = [1, 2, 3].map((visits) => goalFor(character, { visits, friendship: 20, trust: 1, lastApproach: 'open' }))
      .filter((scene) => scene.id.startsWith('activity-'))
    assert.equal(scenes.length, 2)
    assert.notEqual(scenes[0].title, scenes[1].title)
    for (const scene of scenes) {
      assert.equal(scene.choices.length, 2)
      const branches = scene.choices.map((choice) => scene.branches[choice.id])
      assert.notEqual(branches[0].intro, branches[1].intro)
      for (const branch of branches) {
        assert.equal(branch.reactions.length, 2)
        assert.notEqual(branch.reactions[0].reply, branch.reactions[1].reply)
        for (const reaction of branch.reactions) {
          const endings = branch.endings(reaction)
          assert.equal(endings.length, 2)
          assert.notEqual(endings[0].reply, endings[1].reply)
          assert.ok(endings.every((ending) => !ending.agreement))
        }
      }
    }
  }
})

test('all remembered-plan openings and closer replies stay within the dialogue contract', () => {
  const agreements = { jane: ['checkin', 'plans'], theo: ['pause', 'return'], mina: ['ask', 'signal'] }
  for (const [id, plans] of Object.entries(agreements)) for (const lastAgreement of ['', ...plans]) for (const visits of [1, 2, 3]) for (const romantic of [false, true]) {
    const scene = goalFor(getCharacter(id), { visits, romantic, lastAgreement, friendship: 20, trust: 1 })
    for (const line of [scene.opening, ...Object.values(scene.branches).map((branch) => branch.intro)]) {
      assert.ok(line.length <= 180 && line.trim().split(/\s+/u).length <= 30, line)
    }
  }
})

test('new authored activity scenes can join the repeat rotation without a fixed three-scene cap', () => {
  assert.equal(repeatPoolSize(2), 3)
  assert.equal(repeatPoolSize(4), 5)
  assert.equal(repeatPoolSize(4, 3), 3)
  assert.equal(repeatPoolSize(4, 20), 5)
})

test('each scene provides distinct, bounded closing intentions and responses', () => {
  for (const id of ['jane', 'theo', 'mina']) for (const visits of [0, 1, 2, 3]) {
    const tree = buildDialogueTree(getCharacter(id), { visits, friendship: 0, trust: 1, lastApproach: 'open' }, 2)
    for (const leaf of tree.leaves) {
      const closings = leaf.closings.filter((item) => item.intent === 'finish')
      assert.equal(closings.length, 2)
      assert.notEqual(closings[0].text, closings[1].text)
      assert.notEqual(closings[0].reply, closings[1].reply)
      for (const closing of closings) {
        assert.ok(closing.text.length <= MAX_SUGGESTION, closing.text)
        assert.ok(closing.reply.length <= 180 && closing.reply.trim().split(/\s+/u).length <= 30, closing.reply)
        assert.doesNotMatch(closing.text, /spending this time|keep this one light/i)
      }
    }
  }
})
