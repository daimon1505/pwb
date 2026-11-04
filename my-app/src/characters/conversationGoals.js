import { conversationStories } from './conversationStories.js'

export const goalFor = (character) => conversationStories[character.activity.scene]
export const canOfferDate = (character, bond) => character.romance && bond.friendship >= 10 && !bond.romantic
const branchFor = (goal, decisions) => goal.branches[decisions[0]?.id]

export function goalChoices(character, completedSteps, bond, decisions = []) {
  const goal = goalFor(character)
  const branch = branchFor(goal, decisions)
  const choices = completedSteps === 0 ? goal.choices
    : completedSteps === 1 ? branch?.reactions
      : completedSteps === 2 ? branch?.endings(decisions[1]) : null
  if (completedSteps < goal.steps.length) return (choices ?? []).map((item) => ({ ...item, intent: 'reply' }))
  if (completedSteps !== goal.steps.length) return []
  return [
    { id: 'goodbye', text: goal.closing, intent: 'finish' },
    canOfferDate(character, bond)
      ? { id: 'date', text: 'Could our next outing here be a date?', intent: 'romance' }
      : { id: 'thanks', text: 'Thanks for spending this time with me.', intent: 'finish' },
  ]
}

export function goalDecisions(character, transcript) {
  const decisions = []
  const playerLines = transcript.filter((line) => line.role === 'player')
  for (let step = 0; step < Math.min(playerLines.length, goalFor(character).steps.length); step++) {
    const choice = goalChoices(character, step, {}, decisions).find((item) => item.text === playerLines[step].text)
    if (!choice) break
    decisions.push(choice)
  }
  return decisions
}

export function goalNarrative(character, decisions, relationship) {
  const goal = goalFor(character)
  const branch = branchFor(goal, decisions)
  const line = decisions.length === 0 ? (goal.returning[relationship.lastApproach] ?? goal.opening)
    : decisions.length === 1 ? branch.intro : decisions.at(-1).reply
  return { subject: branch?.subject ?? goal.title, beat: line }
}

export function goalOutcome(character, decisions) {
  if (decisions.length !== goalFor(character).steps.length) return ''
  const text = decisions.map((item) => item.value).join('; ')
  return `${text[0].toUpperCase()}${text.slice(1)}.`
}

export function goalRelationship(character, decisions) {
  if (decisions.length !== goalFor(character).steps.length) return { trust: 0, comfort: 0, approach: '', note: '', reflection: '' }
  const total = decisions.reduce((sum, item) => ({ trust: sum.trust + (item.effects?.trust ?? 0), comfort: sum.comfort + (item.effects?.comfort ?? 0) }), { trust: 0, comfort: 0 })
  const approach = decisions.at(-1).approach
  const note = approach === 'strained' ? 'Some distance remains after the disagreement.'
    : approach === 'light' ? 'You found a comfortable pace together.'
      : total.trust > 0 ? 'You made more room for each other’s perspective.' : 'You acknowledged the hurt and eased the tension.'
  const reflection = `${character.name} ${approach === 'strained' ? 'still feels brushed off and may need some space' : approach === 'light' ? 'noticed the player preferred a lighter ending this time; their preference may change' : 'may feel more comfortable sharing a perspective after this exchange'}.`
  return { ...total, approach, note, reflection }
}
