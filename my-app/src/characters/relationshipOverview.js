import { emptyRelationship, friendshipProgress } from './relationships.js'
import { relationshipStage, storyCalibration } from './proceduralStories.js'

// Derived from the same game state as the full relationship panel and dialogue.
export function relationshipOverview(input = {}) {
  const bond = { ...emptyRelationship, ...input }
  const progress = friendshipProgress(bond.friendship)
  const phase = relationshipStage(bond)
  const stage = { introduction: 'First meeting', 'getting-to-know': 'Getting to know', closer: 'Closer conversations' }[phase]
  const status = bond.romantic ? (bond.trust < 0 ? '♡ Mutual interest · Trust needs care' : '♡ Mutual interest') : bond.trust < 0 ? 'Trust needs care'
    : phase === 'introduction' ? 'Not met yet' : bond.trust > 0 ? 'Trust growing' : bond.comfort > 0 ? 'Comfort growing' : 'Getting acquainted'
  const progressLabel = progress.next ? `${progress.earned} of ${progress.needed} XP toward ${progress.next.title}` : `${progress.total} XP, highest level`
  return { progress, stage, status, progressLabel }
}

// These stages describe the actual disclosure gate, not the XP label alone.
export function sharedKnowledgeOverview(input = {}) {
  const bond = { ...emptyRelationship, ...input }
  const stage = relationshipStage(bond)
  const remaining = {
    visits: Math.max(0, storyCalibration.closerVisits - bond.visits),
    friendship: Math.max(0, storyCalibration.closerFriendship - bond.friendship),
    trust: Math.max(0, storyCalibration.closerTrust - bond.trust),
  }
  const choices = bond.lastVisit?.choices ?? []
  const hasExchange = (choice) => choice?.text && choice?.reaction
  const exchange = hasExchange(choices[1]) ? choices[1] : choices.find(hasExchange) ?? null
  return { stage, remaining, exchange }
}
