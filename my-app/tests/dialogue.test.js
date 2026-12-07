import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createModelRequest, generateDialogue, validateRequest } from '../server/dialogue.js'
import { createDialogueMiddleware } from '../server/middleware.js'
import { MAX_LINE, MAX_SUGGESTION, validDialogue } from '../src/characters/dialogueContract.js'
import { goalFor } from '../src/characters/conversationGoals.js'
import { getCharacter } from '../src/characters/roster.js'
import { conversationScenarios } from '../server/conversationScenarios.js'

const input = (overrides = {}) => ({ requestId: 'test-visit:0', characterId: 'jane', playerName: 'River', intent: 'opening',
  context: { day: 0, timeOfDay: 'Day', season: 'spring' },
  relationship: { friendship: 0, visits: 0, romantic: false, memory: '' }, transcript: [], ...overrides })
const turn = { line: 'The broth smells good. I’m trying it before adding chili.', suggestions: goalFor(getCharacter('jane')).choices.map((item) => item.text), memory: 'Jane met River at Moonlight Noodles.', acceptsDate: false }
const providerResponse = (value = turn) => Response.json({ status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify(value) }] }] })

test('prompt uses developer persona and venue, bounded memory and recent context', () => {
  const validated = validateRequest(input({ persona: { voice: 'client cannot override this' } }))
  const request = createModelRequest(validated, 'gpt-5.4-mini')
  assert.ok(request.instructions.includes(validated.character.persona.voice))
  assert.match(request.instructions, /Moonlight Noodles/)
  assert.ok(!JSON.stringify(request).includes('client cannot override this'))
  assert.equal(request.store, false)
  assert.equal(request.text.format.strict, true)
  assert.equal(request.text.format.schema.additionalProperties, false)
  assert.equal(request.text.format.schema.properties.line.maxLength, MAX_LINE)
  assert.equal(request.text.format.schema.properties.suggestions.items.maxLength, MAX_SUGGESTION)
  const bond = { friendship: 20, visits: 3, romantic: false, memory: 'River keeps a balcony garden.' }
  const option = goalFor(getCharacter('jane'), bond).choices[0].text
  const next = input({ intent: 'reply', transcript: [{ role: 'character', text: turn.line }, { role: 'player', text: option }], relationship: bond })
  const context = JSON.parse(createModelRequest(validateRequest(next), 'test-model').input)
  assert.match(context.relationship.memory, /balcony garden/)
  assert.equal(context.transcript.at(-1).text, option)
  assert.ok(context.conversation.narrative.subject)
})

test('rejects malformed context, oversize messages, unavailable meetings and invalid romance', () => {
  for (const overrides of [{ characterId: 'unknown' }, { playerName: '' }, { transcript: Array(17).fill({ role: 'player', text: 'Hi' }) },
    { context: { day: 0, season: 'spring', timeOfDay: 'Dawn' } }, { intent: 'reply', transcript: [{ role: 'player', text: 'x'.repeat(401) }] },
    { intent: 'romance', transcript: [{ role: 'player', text: 'A date?' }] }, { relationship: { friendship: 999, visits: 0, romantic: false, memory: '' } }]) {
    assert.throws(() => validateRequest(input(overrides)), { code: 'invalid_request' })
  }
})

test('provider receives only server credentials and returns validated dynamic text', async () => {
  let sent
  const output = await generateDialogue(validateRequest(input()), { apiKey: 'test-only-key', fetchImpl: async (url, options) => {
    sent = options
    assert.equal(url, 'https://api.openai.com/v1/responses')
    return providerResponse()
  } })
  assert.deepEqual(output, turn)
  assert.equal(sent.headers.Authorization, 'Bearer test-only-key')
  assert.ok(!sent.body.includes('test-only-key'))
  const noConsent = await generateDialogue(validateRequest(input()), { apiKey: 'test', fetchImpl: async () => providerResponse({ ...turn, acceptsDate: true }) })
  assert.equal(noConsent.acceptsDate, false)
})

test('configured provider failures stay explicit instead of silently switching to offline dialogue', async () => {
  const data = validateRequest(input())
  for (const [fetchImpl, code] of [
    [async () => new Response('secret error detail', { status: 401 }), 'invalid_key'],
    [async () => new Response('', { status: 429 }), 'busy'],
    [async () => { throw new TypeError('network') }, 'unavailable'],
    [async () => { throw new DOMException('slow', 'TimeoutError') }, 'timeout'],
    [async () => Response.json({ status: 'incomplete', output: [] }), 'invalid_response'],
    [async () => Response.json({ status: 'completed', output: [{ type: 'message', content: [{ type: 'refusal', refusal: 'No' }] }] }), 'refused'],
    [async () => providerResponse({ ...turn, memory: 'x'.repeat(1201) }), 'invalid_response'],
    [async () => providerResponse({ ...turn, line: 'x'.repeat(MAX_LINE + 1) }), 'invalid_response'],
    [async () => providerResponse({ ...turn, line: Array(31).fill('a').join(' ') }), 'invalid_response'],
    [async () => providerResponse({ ...turn, suggestions: ['x'.repeat(MAX_SUGGESTION + 1), 'A short option.'] }), 'invalid_response'],
  ]) await assert.rejects(generateDialogue(data, { apiKey: 'test', fetchImpl }), { code })
})

test('a missing key plays a clearly labeled offline conversation without contacting a provider', async () => {
  const settings = { fetchImpl: () => { assert.fail('Offline mode must not contact a model') } }
  const data = validateRequest(input())
  const opening = await generateDialogue(data, settings)
  assert.equal(opening.mode, 'offline')
  assert.equal(validDialogue(opening), true)
  assert.equal(opening.suggestions.length, 2)
  assert.deepEqual(await generateDialogue(data, settings), opening, 'Retried turns are deterministic')
  const different = await generateDialogue(validateRequest(input({ requestId: 'another-visit:0' })), settings)
  assert.deepEqual(different, opening)
})



test('AI scene boundaries match each venue, and earlier longer dialogue can still be submitted as context', () => {
  for (const [characterId, scene] of [['jane', 'ramen'], ['theo', 'books'], ['mina', 'cafe']]) {
    const data = validateRequest(input({ characterId, intent: 'reply', transcript: [
      { role: 'character', text: 'x'.repeat(400) }, { role: 'player', text: goalFor(getCharacter(characterId)).choices[0].text },
    ] }))
    const request = createModelRequest(data, 'test-model')
    assert.ok(request.instructions.includes(conversationScenarios[scene].focus))
    assert.match(request.instructions, /never more than ten/)
  }
})


test('local endpoint rejects cross-origin calls, deduplicates requests and limits paid calls', async () => {
  let calls = 0
  const middleware = createDialogueMiddleware({ apiKey: 'test-only-key', fetchImpl: async () => { calls++; return providerResponse() } })
  const server = createServer((req, res) => middleware(req, res, () => { res.writeHead(404); res.end() }))
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve) })
  const origin = `http://127.0.0.1:${server.address().port}`
  const post = (body = input(), headers = {}) => fetch(`${origin}/api/dialogue`, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'X-PWB-Dialogue': '1', ...headers }, body: JSON.stringify(body) })
  try {
    assert.equal((await post(input(), { Origin: 'https://example.com' })).status, 403)
    assert.equal((await post(input(), { 'X-PWB-Dialogue': '' })).status, 403)
    assert.equal((await post({ ...input(), padding: 'x'.repeat(25000) })).status, 413)
    assert.equal(calls, 0)
    const duplicates = await Promise.all([post(), post()])
    assert.deepEqual(await duplicates[0].json(), turn)
    assert.deepEqual(await duplicates[1].json(), turn)
    assert.equal(calls, 1)
    assert.equal((await post(input({ playerName: 'Someone else' }))).status, 409)
    for (let i = 1; i < 30; i++) assert.equal((await post(input({ requestId: `other-${i}:0` }))).status, 200)
    assert.equal((await post(input({ requestId: 'over-limit:0' }))).status, 429)
    assert.equal(calls, 30)
  } finally { await new Promise((resolve) => { server.close(resolve); server.closeAllConnections() }) }
})
