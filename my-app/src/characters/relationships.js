import { normalizeAppearance } from './appearance.js'
import { getCharacter, isAvailable } from './roster.js'

export const initialSocialState = { player: null, relationships: {}, encounter: null }
export const emptyRelationship = { friendship: 0, romantic: false, visits: 0, lastDay: null, memory: '' }
export const relationshipFor = (state, id) => state.relationships[id] ?? emptyRelationship
export const friendshipLabel = (score) => score >= 40 ? 'Close friend' : score >= 20 ? 'Friend' : score >= 10 ? 'Acquaintance' : 'Not met yet'
export const personalize = (text, name) => text.replaceAll('{name}', () => name)

export function choicesFor(character, encounter, relationship) {
  if (!encounter || encounter.finished) return []
  const node = character.activity.nodes[encounter.node]
  if (!node?.ending) return node?.choices ?? []
  const choices = [{ id: 'friendship', text: 'I’d love to hang out again.', finish: true }]
  if (character.romance && relationship.friendship >= 10 && !relationship.romantic) {
    choices.push({ id: 'romance', text: 'Could our next outing be a date?', finish: true, romantic: true })
  }
  return choices
}

export function socialReducer(state, action) {
  if (action.type === 'profile') {
    const name = typeof action.name === 'string' ? action.name.trim().slice(0, 32) : ''
    if (!name || state.encounter) return state
    return { ...state, player: { name, appearance: normalizeAppearance(action.appearance ?? state.player?.appearance) } }
  }
  if (action.type === 'start') {
    const character = getCharacter(action.characterId)
    if (!state.player || state.encounter || !character || !isAvailable(character, action.timeOfDay)
      || !Number.isInteger(action.day) || action.day < 0 || action.view !== 'neighborhood') return state
    const relationship = relationshipFor(state, character.id)
    if (relationship.lastDay === action.day) return state
    const greeting = relationship.visits ? character.activity.returning : character.activity.greeting
    return { ...state, encounter: {
      characterId: character.id, day: action.day, node: 'start', finished: false,
      transcript: [{ speaker: character.name, text: personalize(greeting, state.player.name) }],
    } }
  }
  if (action.type === 'leave') return { ...state, encounter: null }
  if (action.type !== 'choose' || !state.encounter || state.encounter.finished) return state
  const encounter = state.encounter
  const character = getCharacter(encounter.characterId)
  const relationship = relationshipFor(state, character.id)
  const choice = choicesFor(character, encounter, relationship).find((item) => item.id === action.choiceId)
  if (!choice) return state
  const transcript = [...encounter.transcript, { speaker: state.player.name, text: choice.text }]
  if (!choice.finish) {
    const next = character.activity.nodes[choice.next]
    if (!next) return state
    transcript.push({ speaker: character.name, text: personalize(next.text, state.player.name) })
    return { ...state, encounter: { ...encounter, node: choice.next, transcript } }
  }
  transcript.push({ speaker: character.name, text: personalize(choice.romantic ? character.activity.romanticReply : character.activity.goodbye, state.player.name) })
  return {
    ...state,
    encounter: { ...encounter, finished: true, transcript },
    relationships: { ...state.relationships, [character.id]: {
      friendship: Math.min(100, relationship.friendship + 10),
      romantic: relationship.romantic || !!choice.romantic,
      visits: relationship.visits + 1, lastDay: encounter.day, memory: character.activity.memory,
    } },
  }
}
