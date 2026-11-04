import { normalizeAppearance } from './appearance.js'
import { getCharacter, isAvailable } from './roster.js'
import { MAX_CONVERSATION_LINES, validDialogue } from './dialogueContract.js'
import { canOfferDate, goalChoices, goalDecisions, goalFor, goalOutcome, goalRelationship } from './conversationGoals.js'

export const initialSocialState = { player: null, relationships: {}, encounter: null }
export const emptyRelationship = { friendship: 0, trust: 0, comfort: 0, romantic: false, visits: 0, lastDay: null, memory: '', lastApproach: '', lastReflection: '' }
export const relationshipFor = (state, id) => ({ ...emptyRelationship, ...state.relationships[id] })
export const relationshipFeeling = (bond) => `${bond.trust < 0 ? 'Feeling cautious' : bond.trust > 0 ? 'Trust growing' : 'Getting acquainted'}${bond.comfort > 0 ? ' · Finding ease together' : ''}`
export const friendshipLabel = (score) => score >= 40 ? 'Close friend' : score >= 20 ? 'Friend' : score >= 10 ? 'Acquaintance' : 'Not met yet'
export const canInviteDate = canOfferDate
export const requestIdFor = (encounter) => `${encounter.id}:${encounter.turn}`

export function socialReducer(state, action) {
  if (action.type === 'profile') {
    const name = typeof action.name === 'string' ? action.name.trim().slice(0, 32) : ''
    if (!name || state.encounter) return state
    return { ...state, player: { name, appearance: normalizeAppearance(action.appearance ?? state.player?.appearance) } }
  }
  if (action.type === 'start') {
    const character = getCharacter(action.characterId)
    if (!state.player || state.encounter || !character || !isAvailable(character, action.timeOfDay)
      || !Number.isInteger(action.day) || action.day < 0 || action.view !== 'neighborhood'
      || typeof action.id !== 'string' || !/^[\w-]{1,64}$/.test(action.id)) return state
    return { ...state, encounter: {
      id: action.id, characterId: character.id, day: action.day, timeOfDay: action.timeOfDay,
      season: action.season ?? 'spring', turn: 0, attempt: 0, intent: 'opening', status: 'loading',
      finished: false, replies: 0, dateAsked: false, transcript: [], suggestions: [], error: '', outcome: '',
    } }
  }
  if (action.type === 'leave') return { ...state, encounter: null }
  const encounter = state.encounter
  if (!encounter || encounter.finished) return state
  const character = getCharacter(encounter.characterId)
  const relationship = relationshipFor(state, character.id)
  if (action.type === 'reply') {
    if (encounter.status !== 'ready' || encounter.transcript.length + 2 > MAX_CONVERSATION_LINES) return state
    const choice = goalChoices(character, encounter.replies, relationship, goalDecisions(character, encounter.transcript)).find((item) => item.text === action.text)
    if (!choice || !encounter.suggestions.includes(choice.text) || (action.intent && action.intent !== choice.intent)) return state
    const { text, intent } = choice
    return { ...state, encounter: { ...encounter, turn: encounter.turn + 1, intent, status: 'loading', error: '', suggestions: [],
      transcript: [...encounter.transcript, { speaker: state.player.name, role: 'player', text }],
    } }
  }
  if (action.type === 'retry' && encounter.status === 'error') {
    return { ...state, encounter: { ...encounter, status: 'loading', attempt: encounter.attempt + 1, error: '' } }
  }
  // Ignore late responses from a closed scene, prior turn, or cancelled attempt.
  if (action.requestId !== requestIdFor(encounter) || action.attempt !== encounter.attempt || encounter.status !== 'loading') return state
  if (action.type === 'dialogue-error') return { ...state, encounter: { ...encounter, status: 'error', error: action.message } }
  if (action.type !== 'dialogue-success' || !validDialogue(action.result)) return state
  if (encounter.transcript.length + 1 > MAX_CONVERSATION_LINES) return state
  const { line, memory, acceptsDate } = action.result
  const finished = ['finish', 'romance'].includes(encounter.intent)
  const decisions = goalDecisions(character, encounter.transcript)
  if (finished && decisions.length !== goalFor(character).steps.length) return state
  const replies = encounter.replies + (encounter.intent === 'reply' ? 1 : 0)
  const outcome = goalOutcome(character, decisions)
  const suggestions = finished ? [] : goalChoices(character, replies, relationship, decisions).map((item) => item.text)
  const earned = finished && relationship.lastDay !== encounter.day
  const effect = goalRelationship(character, decisions)
  const romantic = relationship.romantic || (encounter.intent === 'romance' && canInviteDate(character, relationship) && acceptsDate)
  return {
    ...state,
    encounter: { ...encounter, status: 'ready', finished, earned, suggestions, outcome, relationshipNote: finished ? effect.note : '', error: '', mode: action.result.mode === 'offline' ? 'offline' : 'openai',
      dateAsked: encounter.dateAsked || encounter.intent === 'romance',
      replies,
      transcript: [...encounter.transcript, { speaker: character.name, role: 'character', text: line }],
    },
    relationships: { ...state.relationships, [character.id]: { ...relationship, memory: finished ? memory : relationship.memory, romantic,
      friendship: Math.min(100, relationship.friendship + (earned ? 10 : 0)),
      trust: Math.max(-100, Math.min(100, relationship.trust + (earned ? effect.trust : 0))),
      comfort: Math.min(100, relationship.comfort + (earned ? effect.comfort : 0)),
      lastApproach: finished ? effect.approach : relationship.lastApproach,
      lastReflection: finished ? effect.reflection : relationship.lastReflection,
      visits: relationship.visits + (finished ? 1 : 0), lastDay: finished ? encounter.day : relationship.lastDay,
    } },
  }
}
