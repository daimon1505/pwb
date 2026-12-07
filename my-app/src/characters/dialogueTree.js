import { goalFor, goalChoices, goalNarrative, goalOutcome, goalRelationship, canAcceptOfflineDate } from './conversationGoals.js'
import { emptyRelationship, projectRelationshipScores } from './relationships.js'

// A hypothetical context can reuse choice IDs for a different scene. Compare
// every choice and reference reply before marking a path as actually played.
export function isPlayedPath(character, node, previewBond, playedDecisions, playedBond) {
  if (!playedBond || playedDecisions.length < node.depth) return false
  return node.decisions.every((choice, index) => {
    const played = playedDecisions[index]
    if (!played || choice.id !== played.id || choice.text !== played.text) return false
    return goalNarrative(character, node.decisions.slice(0, index + 1), previewBond).beat === goalNarrative(character, playedDecisions.slice(0, index + 1), playedBond).beat
  })
}

export function buildDialogueTree(character, relationship, day) {
  const bond = { ...emptyRelationship, ...relationship }
  const goal = goalFor(character, bond)
  const nodes = []
  const leaves = []
  function branch(decisions = []) {
    return goalChoices(character, decisions.length, bond, decisions).map((choice) => {
      const path = [...decisions, choice]
      const complete = path.length === goal.steps.length
      const effect = goalRelationship(character, path, bond)
      const earned = bond.lastDay !== day
      const node = {
        id: [character.id, ...path.map((item) => item.id)].join('/'),
        depth: path.length, choice, decisions: path, complete,
        reply: goalNarrative(character, path, bond).beat,
        cumulative: path.reduce((sum, item) => ({ trust: sum.trust + (item.effects?.trust ?? 0), comfort: sum.comfort + (item.effects?.comfort ?? 0) }), { trust: 0, comfort: 0 }),
        effect, outcome: goalOutcome(character, path, bond),
        projection: complete ? { ...projectRelationshipScores(bond, effect, earned), earned } : null,
        children: [],
      }
      nodes.push(node)
      if (complete) {
        leaves.push(node)
        const isText = bond.channel === 'text'
        const nextBond = { ...bond, ...node.projection.scores, visits: bond.visits + (isText ? 0 : 1), texts: (bond.texts ?? 0) + (isText ? 1 : 0), lastApproach: effect.approach, lastAgreement: effect.agreement || bond.lastAgreement }
        node.nextOpening = goalNarrative(character, [], nextBond).beat
        const active = goalChoices(character, path.length, bond, path)
        const all = [...goalChoices(character, path.length, { ...bond, friendship: 0, romantic: false }, path),
          ...goalChoices(character, path.length, { ...bond, friendship: 20, romantic: false }, path)]
        node.closings = [...new Map(all.map((item) => [item.id, item])).values()].map((closing) => {
          const available = active.some((item) => item.id === closing.id)
          const date = closing.intent === 'romance'
          const accepted = date && available && canAcceptOfflineDate(character, bond, effect.approach)
          return { ...closing, available, accepted,
            reason: available ? '' : date ? bond.romantic ? 'Mutual interest already established.' : 'Requires a previous completed visit (10 friendship XP).' : 'The date invitation replaces this option at your current stage.',
            reply: date ? accepted ? goal.date : 'I’d like to stay friends for now. Thanks for sharing this time with me.' : closing.reply,
            romanticAfter: bond.romantic || accepted,
          }
        })
      } else node.children = branch(path)
      return node
    })
  }
  const roots = branch()
  return { goal, bond, roots, nodes, leaves, opening: goalNarrative(character, [], bond).beat }
}
