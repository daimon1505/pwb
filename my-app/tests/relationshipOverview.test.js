import test from 'node:test'
import assert from 'node:assert/strict'
import { relationshipOverview, sharedKnowledgeOverview } from '../src/characters/relationshipOverview.js'

test('relationship circles use friendship milestones and the actual conversation stage', () => {
  const fresh = relationshipOverview({})
  assert.equal(fresh.progress.level, 1)
  assert.equal(fresh.progress.percent, 0)
  assert.equal(fresh.stage, 'First meeting')
  assert.equal(fresh.status, 'Not met yet')
  assert.match(fresh.progressLabel, /0 of 10 XP/)
  const familiar = relationshipOverview({ visits: 1, friendship: 15, trust: 1, comfort: 0 })
  assert.equal(familiar.progress.level, 2)
  assert.equal(familiar.progress.percent, 50)
  assert.equal(familiar.stage, 'Getting to know')
  assert.equal(familiar.status, 'Trust growing')
  const cautiousFriend = relationshipOverview({ visits: 2, friendship: 20, trust: 0 })
  assert.equal(cautiousFriend.progress.title, 'Friend')
  assert.equal(cautiousFriend.stage, 'Getting to know', 'Friendship level alone does not unlock closer conversation')
  const closer = relationshipOverview({ visits: 2, friendship: 20, trust: 1 })
  assert.equal(closer.stage, 'Closer conversations')
})

test('relationship status keeps romance, caution, and level progress distinct', () => {
  assert.equal(relationshipOverview({ visits: 1, friendship: 10, trust: -1 }).status, 'Trust needs care')
  assert.equal(relationshipOverview({ visits: 1, friendship: 10, comfort: 1 }).status, 'Comfort growing')
  const romantic = relationshipOverview({ visits: 1, friendship: 10, trust: -1, romantic: true })
  assert.equal(romantic.status, '♡ Mutual interest · Trust needs care')
  assert.equal(romantic.progress.level, 2)
  const maximum = relationshipOverview({ visits: 4, friendship: 100, trust: 2 })
  assert.equal(maximum.progress.level, 4)
  assert.equal(maximum.progress.percent, 100)
  assert.match(maximum.progressLabel, /highest level/)
})

test('shared knowledge shows the disclosure gate and only an actual completed exchange', () => {
  const fresh = sharedKnowledgeOverview({})
  assert.equal(fresh.stage, 'introduction')
  assert.deepEqual(fresh.remaining, { visits: 2, friendship: 20, trust: 1 })
  assert.equal(fresh.exchange, null)
  const exchange = { text: 'A player perspective', reaction: 'The actual character response' }
  const friend = sharedKnowledgeOverview({ visits: 1, texts: 5, friendship: 20, trust: 0, lastVisit: { choices: [{ text: 'First choice', reaction: 'First response' }, exchange] } })
  assert.equal(friend.stage, 'getting-to-know')
  assert.deepEqual(friend.remaining, { visits: 1, friendship: 0, trust: 1 })
  assert.deepEqual(friend.exchange, exchange)
  assert.equal(sharedKnowledgeOverview({ visits: 2, friendship: 20, trust: 1 }).stage, 'closer')
  assert.equal(sharedKnowledgeOverview({ visits: 2, friendship: 20, trust: -1 }).stage, 'getting-to-know')
})
