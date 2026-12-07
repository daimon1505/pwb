// Finite story beats for previews without a key; this is not a language model.
import { canAcceptOfflineDate, goalFor } from '../src/characters/conversationGoals.js'
import { remember, rememberVisitReplies, rememberClosing } from './memory.js'

export function generateOfflineDialogue(input) {
  const { character, playerName, relationship, intent, conversation, transcript } = input
  const goal = goalFor(character, relationship)
  const effect = conversation.relationshipEffect
  const acceptsDate = intent === 'romance' && canAcceptOfflineDate(character, relationship, effect.approach)
  let memory = remember(relationship.memory, input.channel === 'text' ? `${playerName} exchanged nighttime messages with ${character.name}.` : `${playerName} visited ${character.name} at ${character.location}.`)
  memory = remember(memory, conversation.outcome)
  let line = conversation.narrative.beat
  if (conversation.phase === 'closing') {
    if (goal.id.includes('-weather-')) memory = remember(memory, `The ${relationship.weather} shaped this visit.`)
    memory = rememberVisitReplies(memory, character, transcript)
    line = intent === 'romance'
      ? acceptsDate ? goal.date : 'I’d like to stay friends for now. Thanks for sharing this time with me.'
      : conversation.closingReply
    memory = rememberClosing(memory, character, playerName, transcript, line)
    if (intent === 'romance') memory = remember(memory, `${character.name} ${acceptsDate ? 'accepted' : 'declined'} ${playerName}'s date invitation.`)
  }
  return { line, suggestions: conversation.options, memory, acceptsDate, mode: 'offline' }
}
