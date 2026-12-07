import { agreementFor, createProceduralStory } from './proceduralStories.js'
import { conversationStories } from './conversationStories.js'
import { textStoryFor } from './textStories.js'
import { createWeatherStory } from './weatherStories.js'

export const goalFor = (character, bond = {}) => (bond.channel === 'text' ? textStoryFor(character, bond) : null) ?? (bond.visits > 0 && bond.lastApproach !== 'strained' ? createWeatherStory(character, bond) ?? createProceduralStory(character, bond) : null) ?? conversationStories[character.activity.scene]
export const canOfferDate = (character, bond) => character.romance && bond.friendship >= 10 && !bond.romantic
// The finite demo's rule; AI acceptance remains a generated response, not a score guarantee.
export function canAcceptOfflineDate(character, bond, approach) {
  const reflective = character.persona.traits.some((trait) => ['reserved', 'patient', 'practical'].includes(trait))
  return canOfferDate(character, bond) && approach !== 'strained' && bond.trust >= 0 && (bond.friendship >= 20 || !reflective)
}
const branchFor = (goal, decisions) => goal.branches[decisions[0]?.id]

export function goalChoices(character, completedSteps, bond, decisions = []) {
  const goal = goalFor(character, bond)
  const branch = branchFor(goal, decisions)
  const choices = completedSteps === 0 ? goal.choices
    : completedSteps === 1 ? branch?.reactions
      : completedSteps === 2 ? branch?.endings(decisions[1]) : null
  if (completedSteps < goal.steps.length) return (choices ?? []).map((item) => ({ ...item, intent: 'reply' }))
  if (completedSteps !== goal.steps.length) return []
  const finish = goal.finishChoices(decisions)
  return [
    { id: 'goodbye', ...finish[0], intent: 'finish' },
    bond.channel !== 'text' && canOfferDate(character, bond)
      ? { id: 'date', text: 'Could our next outing here be a date?', intent: 'romance' }
      : { id: 'thanks', ...finish[1], intent: 'finish' },
  ]
}

export function goalDecisions(character, transcript, bond = {}) {
  const decisions = []
  const playerLines = transcript.filter((line) => line.role === 'player')
  for (let step = 0; step < Math.min(playerLines.length, goalFor(character, bond).steps.length); step++) {
    const choice = goalChoices(character, step, bond, decisions).find((item) => item.text === playerLines[step].text)
    if (!choice) break
    decisions.push(choice)
  }
  return decisions
}

export function goalNarrative(character, decisions, relationship) {
  const goal = goalFor(character, relationship)
  const branch = branchFor(goal, decisions)
  const line = decisions.length === 0 ? (relationship.visits > 0 ? goal.returning[relationship.lastApproach] ?? goal.opening : goal.opening)
    : decisions.length === 1 ? branch.intro : decisions.at(-1).reply
  return { subject: branch?.subject ?? goal.title, beat: line }
}

export function goalOutcome(character, decisions, bond = {}) {
  if (decisions.length !== goalFor(character, bond).steps.length) return ''
  const text = decisions.map((item) => item.value).join('; ')
  return `${text[0].toUpperCase()}${text.slice(1)}.`
}

export function goalRelationship(character, decisions, bond = {}) {
  if (decisions.length !== goalFor(character, bond).steps.length) return { trust: 0, comfort: 0, approach: '', note: '', reflection: '', agreement: '' }
  const total = decisions.reduce((sum, item) => ({ trust: sum.trust + (item.effects?.trust ?? 0), comfort: sum.comfort + (item.effects?.comfort ?? 0) }), { trust: 0, comfort: 0 })
  const approach = decisions.at(-1).approach
  const agreement = agreementFor(character, decisions.at(-1).agreement) ? decisions.at(-1).agreement : ''
  const note = agreement ? `You agreed: ${agreementFor(character, agreement).summary}` : approach === 'strained' ? 'Some distance remains after the disagreement.'
    : decisions.at(-1).id === 'slow' ? 'You left this plan open for now.' : approach === 'light' ? 'You shared a thoughtful moment together.'
      : (goalFor(character, bond).id.startsWith('activity-') || bond.channel === 'text') ? 'You shared a moment and heard each other’s perspective.'
      : total.trust > 0 ? 'You made more room for each other’s perspective.' : 'You acknowledged the hurt and eased the tension.'
  const reflection = `${character.name} ${agreement ? 'may feel more at ease trying the shared plan; it can change' : decisions.at(-1).id === 'slow' ? 'noticed the player preferred to leave this plan open for now' : approach === 'strained' ? 'still feels brushed off and may need some space' : approach === 'light' ? 'may feel at ease after this exchange; their impression can change' : 'may feel more comfortable sharing a perspective after this exchange'}.`
  return { ...total, approach, note, reflection, agreement }
}
