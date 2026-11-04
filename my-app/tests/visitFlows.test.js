import test from 'node:test'
import assert from 'node:assert/strict'
import { validateRequest, generateDialogue, createModelRequest } from '../server/dialogue.js'
import { initialSocialState, socialReducer, requestIdFor, relationshipFor } from '../src/characters/relationships.js'
import { goalFor, goalChoices, goalDecisions } from '../src/characters/conversationGoals.js'
import { getCharacter } from '../src/characters/roster.js'
import { MAX_CONVERSATION_LINES, validDialogue } from '../src/characters/dialogueContract.js'

let sequence = 0
function start(characterId = 'jane', friendship = 0) {
  let state = socialReducer(initialSocialState, { type: 'profile', name: 'River' })
  state = { ...state, relationships: { [characterId]: { friendship, visits: 0, romantic: false, lastDay: null, memory: '' } } }
  return socialReducer(state, { type: 'start', id: `flow-${sequence++}`, characterId, day: 0, timeOfDay: 'Day', season: 'spring', view: 'neighborhood' })
}
function bodyFor(state) {
  const e = state.encounter
  return { requestId: requestIdFor(e), characterId: e.characterId, playerName: state.player.name, intent: e.intent,
    context: { day: 0, season: 'spring', timeOfDay: 'Day' }, relationship: relationshipFor(state, e.characterId),
    transcript: e.transcript.map(({ role, text }) => ({ role, text })) }
}
async function receive(state, voice) {
  const data = validateRequest(bodyFor(state))
  if (voice) data.character = { ...data.character, persona: { ...data.character.persona, traits: [voice], interests: ['space battles'], goal: 'Build an empire.' } }
  const result = await generateDialogue(data, { fetchImpl: () => assert.fail('Offline mode must not contact a provider') })
  assert.equal(validDialogue(result), true)
  assert.ok(result.line.split(/\s+/).length <= 30)
  const next = socialReducer(state, { type: 'dialogue-success', requestId: requestIdFor(state.encounter), attempt: state.encounter.attempt, result })
  assert.notEqual(next, state)
  return next
}
const choose = (state, index = 0) => socialReducer(state, { type: 'reply', text: state.encounter.suggestions[index] })

test('every story branch records its choices, affects the relationship and concludes at nine lines', async () => {
  for (const characterId of ['jane', 'theo', 'mina']) {
    const outcomes = new Set()
    for (const voice of ['reserved', 'outgoing']) for (let branch = 0; branch < 8; branch++) for (const closingChoice of [0, 1]) {
      let state = await receive(start(characterId, 20), voice)
      assert.equal(state.encounter.transcript.length, 1)
      for (let step = 0; step < 3; step++) {
        state = await receive(choose(state, (branch >> step) & 1), voice)
        assert.equal(state.encounter.transcript.length, 3 + step * 2)
        assert.equal(state.encounter.finished, false)
        assert.equal(state.encounter.suggestions.length, 2)
        assert.equal(relationshipFor(state, characterId).visits, 0)
        assert.ok(!state.encounter.transcript.at(-1).text.includes('space battles'))
      }
      const decisions = goalDecisions(getCharacter(characterId), state.encounter.transcript)
      const outcome = state.encounter.outcome
      for (const { value } of decisions) assert.ok(outcome.toLowerCase().includes(value.toLowerCase()))
      outcomes.add(outcome)
      const strained = decisions.at(-1).approach === 'strained'
      state = await receive(choose(state, closingChoice), voice)
      assert.equal(state.encounter.finished, true)
      assert.equal(state.encounter.transcript.length, 9)
      assert.ok(state.encounter.transcript.length <= MAX_CONVERSATION_LINES)
      assert.equal(state.encounter.transcript.at(-1).role, 'character')
      assert.deepEqual(state.encounter.suggestions, [])
      assert.ok(relationshipFor(state, characterId).memory.includes(outcome))
      assert.equal(relationshipFor(state, characterId).visits, 1)
      assert.equal(relationshipFor(state, characterId).friendship, 30)
      assert.equal(relationshipFor(state, characterId).romantic, closingChoice === 1 && characterId !== 'mina' && !strained)
      assert.ok(relationshipFor(state, characterId).lastReflection)
      assert.equal(choose(state), state)
    }
    assert.equal(outcomes.size, 8, 'Each path records its own perspective and ending')
  }
})

test('server rejects skipped objectives, early finish, extra lines and forged choices', async () => {
  let state = choose(await receive(start()))
  const first = bodyFor(state)
  const invalid = [
    { ...first, intent: 'finish' }, { ...first, intent: 'romance' },
    { ...first, transcript: [{ role: 'player', text: first.transcript[1].text }] },
    { ...first, transcript: [{ role: 'character', text: 'Hi' }, { role: 'player', text: 'Invented option' }] },
  ]
  state = await receive(state)
  for (let i = 0; i < 2; i++) state = await receive(choose(state))
  state = choose(state)
  invalid.push({ ...bodyFor(state), intent: 'reply' })
  state = await receive(state)
  invalid.push({ ...bodyFor(state), intent: 'reply' })
  invalid.push({ ...bodyFor(state), intent: 'reply', transcript: [...state.encounter.transcript, { role: 'player', text: 'One more?' }] })
  for (const body of invalid) assert.throws(() => validateRequest(body), { code: 'invalid_request' })
})

test('the server owns goal context and options, including the final empty choice list', async () => {
  const body = bodyFor(start())
  const data = validateRequest({ ...body, conversation: { objective: 'Leave the neighborhood', phase: 'closing' } })
  const context = JSON.parse(createModelRequest(data, 'test-model').input)
  assert.equal(context.conversation.objective, 'Make room for different tastes')
  assert.equal(context.conversation.maxLines, 10)
  const fakeProvider = async () => Response.json({ status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify({
    line: 'Our ramen plan is ready.', suggestions: ['Go on an adventure.', 'Move to a different town.'], memory: 'Jane and River visited.', acceptsDate: true,
  }) }] }] })
  const opening = await generateDialogue(data, { apiKey: 'test', fetchImpl: fakeProvider })
  assert.deepEqual(opening.suggestions, goalFor(getCharacter('jane')).choices.map((item) => item.text))
  assert.equal(opening.acceptsDate, false)
  let state = await receive(start())
  for (let i = 0; i < 3; i++) state = await receive(choose(state))
  const closing = validateRequest(bodyFor(choose(state)))
  const final = await generateDialogue(closing, { apiKey: 'test', fetchImpl: fakeProvider })
  assert.deepEqual(final.suggestions, [])
  assert.ok(final.memory.includes(closing.conversation.outcome))
  assert.equal(closing.conversation.phase, 'closing')
})

async function visit(characterId, path) {
  let state = await receive(start(characterId))
  for (const index of path) state = await receive(choose(state, index))
  return receive(choose(state))
}

test('Theo discusses the chosen story; different readings and boundaries have distinct effects', async () => {
  const comfort = await visit('theo', [0, 0, 0])
  const pressure = await visit('theo', [0, 1, 0])
  const light = await visit('theo', [0, 0, 1])
  const crow = await visit('theo', [1, 0, 0])
  assert.match(comfort.encounter.transcript[2].text, /baker.*lamp/)
  assert.match(crow.encounter.transcript[2].text, /crow.*socks/)
  assert.notEqual(comfort.encounter.transcript[4].text, pressure.encounter.transcript[4].text)
  assert.match(pressure.encounter.transcript[4].text, /hadn’t considered/)
  assert.match(light.encounter.transcript[6].text, /quiet page/)
  assert.ok(comfort.encounter.transcript.filter((item) => item.role === 'character').every((item) => !item.text.endsWith('?')))
  assert.equal(relationshipFor(comfort, 'theo').trust, 2)
  assert.equal(relationshipFor(pressure, 'theo').trust, 2, 'Respectful disagreement also builds trust')
  assert.equal(relationshipFor(light, 'theo').trust, 1)
  assert.equal(relationshipFor(light, 'theo').comfort, 1, 'Keeping things light is respected')
  assert.equal(relationshipFor(light, 'theo').friendship, 10)
  assert.match(relationshipFor(pressure, 'theo').memory, /pressure her to forgive/)
  assert.ok(!relationshipFor(pressure, 'theo').memory.includes('found the welcome comforting'))
})

test('Jane can retain hurt or acknowledge a repair; impressions influence the next visit', async () => {
  const hurt = await visit('jane', [0, 1, 1])
  const repair = await visit('jane', [0, 1, 0])
  assert.equal(relationshipFor(hurt, 'jane').trust, -1)
  assert.equal(relationshipFor(repair, 'jane').trust, 0)
  assert.equal(relationshipFor(repair, 'jane').comfort, 1)
  assert.match(hurt.encounter.transcript[6].text, /still a little hurt/)
  assert.match(repair.encounter.transcript[6].text, /being heard/)
  let next = socialReducer(hurt, { type: 'leave' })
  next = socialReducer(next, { type: 'start', id: 'after-hurt', characterId: 'jane', day: 0, timeOfDay: 'Day', view: 'neighborhood' })
  next = await receive(next)
  assert.match(next.encounter.transcript[0].text, /felt brushed off/)
  for (const index of [1, 1, 0]) next = await receive(choose(next, index))
  next = await receive(choose(next))
  assert.equal(relationshipFor(next, 'jane').trust, -1, 'Same-day revisits cannot farm relationship scores')
  assert.equal(relationshipFor(next, 'jane').lastApproach, 'open', 'New impressions still reflect the latest visit')
})

test('choices from another story branch cannot be spliced into a visit', async () => {
  let state = await receive(start('theo'))
  state = await receive(choose(state, 0))
  const character = getCharacter('theo')
  const other = goalChoices(character, 1, {}, [goalFor(character).choices[1]])[0].text
  assert.equal(socialReducer(state, { type: 'reply', text: other }), state)
  const body = bodyFor(choose(state))
  body.transcript.at(-1).text = other
  assert.throws(() => validateRequest(body), { code: 'invalid_request' })
})
