// Finite story beats for previews without a key; this is not a language model.
import { canOfferDate, goalFor } from '../src/characters/conversationGoals.js'
import { remember } from './memory.js'

export function generateOfflineDialogue(input) {
  const { character, playerName, relationship, intent, conversation } = input
  const goal = goalFor(character)
  const effect = conversation.relationshipEffect
  const reflective = character.persona.traits.some((trait) => ['reserved', 'patient', 'practical'].includes(trait))
  const acceptsDate = intent === 'romance' && canOfferDate(character, relationship)
    && effect.approach !== 'strained' && relationship.trust >= 0
    && (relationship.friendship >= 20 || !reflective)
  let memory = remember(relationship.memory, `${playerName} visited ${character.name} at ${character.location}.`)
  memory = remember(memory, conversation.outcome)
  let line = conversation.narrative.beat
  if (conversation.phase === 'closing') {
    line = intent === 'romance'
      ? acceptsDate ? goal.date : 'I’d like to stay friends for now. Thanks for sharing this time with me.'
      : goal.goodbye[effect.approach]
    if (intent === 'romance') memory = remember(memory, `${character.name} ${acceptsDate ? 'accepted' : 'declined'} ${playerName}'s date invitation.`)
  }
  return { line, suggestions: conversation.options, memory, acceptsDate, mode: 'offline' }
}
