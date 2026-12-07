import { normalizeAppearance, outfitColors } from './appearance.js'
import { getCharacter, isAvailable } from './roster.js'
import { canText } from './textStories.js'
import { MAX_CONVERSATION_LINES, validDialogue } from './dialogueContract.js'
import { canOfferDate, goalChoices, goalDecisions, goalFor, goalOutcome, goalRelationship } from './conversationGoals.js'

export const initialSocialState = { player: null, relationships: {}, encounter: null, textThreads: {} }
// The hours after midnight belong to the night that began on the previous day.
export const nightFor = (day, phase = 0.875) => day - (phase < 0.5 ? 1 : 0)
export const threadsFor = (state, id) => state.textThreads?.[id] ?? []
export const threadForNight = (state, id, night) => threadsFor(state, id).find((thread) => thread.night === night)
export const FRIENDSHIP_PER_VISIT = 10
export const friendshipMilestones = [
  { level: 1, score: 0, label: 'Not met yet', title: 'New neighbor' },
  { level: 2, score: 10, label: 'Acquaintance', title: 'Acquaintance' },
  { level: 3, score: 20, label: 'Friend', title: 'Friend' },
  { level: 4, score: 40, label: 'Close friend', title: 'Close friend' },
]
export function friendshipProgress(score) {
  const total = Math.max(0, Math.min(100, score))
  const current = friendshipMilestones.findLast((milestone) => total >= milestone.score)
  const next = friendshipMilestones.find((milestone) => total < milestone.score) ?? null
  const earned = total - current.score
  const needed = next ? next.score - current.score : 0
  return { ...current, next, total, earned, needed, remaining: next ? next.score - total : 0, percent: next ? earned / needed * 100 : 100 }
}
export const emptyRelationship = { friendship: 0, trust: 0, comfort: 0, romantic: false, visits: 0, lastDay: null, memory: '', lastApproach: '', lastReflection: '', lastAgreement: '', lastVisit: null, texts: 0 }
export const relationshipFor = (state, id) => ({ ...emptyRelationship, ...state.relationships[id] })
export const relationshipFeeling = (bond) => `${bond.trust < 0 ? 'Feeling cautious' : bond.trust > 0 ? 'Trust growing' : 'Getting acquainted'}${bond.comfort > 0 ? ' · Finding ease together' : ''}`
export const friendshipLabel = (score) => friendshipMilestones.findLast((milestone) => score >= milestone.score)?.label ?? friendshipMilestones[0].label
export const canInviteDate = canOfferDate
export const requestIdFor = (encounter) => `${encounter.id}:${encounter.turn}`

export function projectRelationshipScores(bond, effect, earned) {
  const scores = {
    friendship: Math.min(100, bond.friendship + (earned ? FRIENDSHIP_PER_VISIT : 0)),
    trust: Math.max(-100, Math.min(100, bond.trust + (earned ? effect.trust : 0))),
    comfort: Math.min(100, bond.comfort + (earned ? effect.comfort : 0)),
  }
  return { scores, changes: Object.fromEntries(Object.entries(scores).map(([key, value]) => [key, value - bond[key]])),
    levelBefore: friendshipProgress(bond.friendship).level, levelAfter: friendshipProgress(scores.friendship).level }
}

export function socialReducer(state, action) {
  const next = reduceSocial(state, action)
  const encounter = next.encounter
  if (next === state || encounter?.channel !== 'text') return next
  const threads = threadsFor(next, encounter.characterId)
  const record = { id: encounter.id, day: encounter.day, night: encounter.night, finished: encounter.finished, transcript: encounter.transcript, encounter }
  const existing = threads.findIndex((thread) => thread.id === encounter.id)
  const updated = existing < 0 ? [...threads, record] : threads.map((thread, index) => index === existing ? record : thread)
  return { ...next, textThreads: { ...next.textThreads, [encounter.characterId]: updated } }
}

function reduceSocial(state, action) {
  if (action.type === 'profile') {
    const name = typeof action.name === 'string' ? action.name.trim().slice(0, 32) : ''
    if (!name || state.encounter) return state
    return { ...state, player: { name, appearance: normalizeAppearance(action.appearance ?? state.player?.appearance) } }
  }
  if (action.type === 'change-outfit') {
    if (!state.player || state.encounter || !outfitColors.includes(action.color)) return state
    return { ...state, player: { ...state.player, appearance: normalizeAppearance({ ...state.player.appearance, color: action.color }) } }
  }
  if (action.type === 'start') {
    const character = getCharacter(action.characterId)
    const channel = action.channel ?? 'visit'
    const bond = character ? relationshipFor(state, character.id) : null
    const night = nightFor(action.day, action.dayPhase)
    const validLocation = channel === 'text' ? action.view === 'room' && action.timeOfDay === 'Night' && canText(bond) && !threadForNight(state, action.characterId, night)
      : channel === 'visit' && action.view === 'neighborhood' && isAvailable(character, action.timeOfDay)
    if (!state.player || state.encounter || !character || !validLocation
      || !Number.isInteger(action.day) || action.day < 0
      || typeof action.id !== 'string' || !/^[\w-]{1,64}$/.test(action.id)) return state
    return { ...state, encounter: {
      id: action.id, characterId: character.id, day: action.day, timeOfDay: action.timeOfDay, channel, ...(channel === 'text' ? { night } : {}),
      season: action.season ?? 'spring', weather: ['clear', 'rain', 'snow', 'wind', 'fog'].includes(action.weather) ? action.weather : 'clear', storyBond: { ...bond, weather: ['clear', 'rain', 'snow', 'wind', 'fog'].includes(action.weather) ? action.weather : 'clear', ...(channel === 'text' ? { channel } : {}) }, turn: 0, attempt: 0, intent: 'opening', status: 'loading',
      finished: false, replies: 0, dateAsked: false, transcript: [], suggestions: [], error: '', outcome: '',
    } }
  }
  if (action.type === 'resume-text') {
    if (!state.player || state.encounter || action.view !== 'room' || action.timeOfDay !== 'Night' || !Number.isInteger(action.day) || action.day < 0) return state
    const thread = threadForNight(state, action.characterId, nightFor(action.day, action.dayPhase))
    if (!thread || thread.finished || !canText(relationshipFor(state, action.characterId))) return state
    return { ...state, encounter: thread.encounter }
  }
  if (action.type === 'leave') return { ...state, encounter: null }
  const encounter = state.encounter
  if (!encounter || encounter.finished) return state
  const character = getCharacter(encounter.characterId)
  const relationship = relationshipFor(state, character.id)
  if (action.type === 'reply') {
    if (encounter.status !== 'ready' || encounter.transcript.length + 2 > MAX_CONVERSATION_LINES) return state
    const choice = goalChoices(character, encounter.replies, encounter.storyBond, goalDecisions(character, encounter.transcript, encounter.storyBond)).find((item) => item.text === action.text)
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
  const decisions = goalDecisions(character, encounter.transcript, encounter.storyBond)
  if (finished && decisions.length !== goalFor(character, encounter.storyBond).steps.length) return state
  const replies = encounter.replies + (encounter.intent === 'reply' ? 1 : 0)
  const outcome = goalOutcome(character, decisions, encounter.storyBond)
  const suggestions = finished ? [] : goalChoices(character, replies, encounter.storyBond, decisions).map((item) => item.text)
  const earned = finished && relationship.lastDay !== encounter.day
  const effect = goalRelationship(character, decisions, encounter.storyBond)
  const romantic = relationship.romantic || (encounter.intent === 'romance' && canInviteDate(character, relationship) && acceptsDate)
  const projection = projectRelationshipScores(relationship, effect, earned)
  const { scores } = projection
  // Keep a bounded receipt of the last completed visit, including actual replies
  // and applied changes (after daily limits and score caps), for the player journal.
  const lastVisit = finished ? {
    day: encounter.day, earned, kind: encounter.channel === 'text' ? 'text' : 'visit',
    levelBefore: projection.levelBefore, levelAfter: projection.levelAfter, changes: projection.changes,
    choices: decisions.map((choice, index) => ({
      text: choice.text, reaction: encounter.transcript[index * 2 + 2].text,
      effects: { trust: choice.effects?.trust ?? 0, comfort: choice.effects?.comfort ?? 0 },
    })),
    note: effect.note,
    agreement: effect.agreement,
    romance: encounter.intent === 'romance' ? (romantic ? 'accepted' : 'declined') : '',
  } : relationship.lastVisit
  return {
    ...state,
    encounter: { ...encounter, status: 'ready', finished, earned, suggestions, outcome, relationshipNote: finished ? effect.note : '', error: '', mode: action.result.mode === 'offline' ? 'offline' : 'openai',
      dateAsked: encounter.dateAsked || encounter.intent === 'romance',
      replies,
      transcript: [...encounter.transcript, { speaker: character.name, role: 'character', text: line }],
    },
    relationships: { ...state.relationships, [character.id]: { ...relationship, ...scores, lastVisit, memory: finished ? memory : relationship.memory, romantic,
      lastApproach: finished ? effect.approach : relationship.lastApproach,
      lastReflection: finished ? effect.reflection : relationship.lastReflection,
      lastAgreement: finished && effect.agreement ? effect.agreement : relationship.lastAgreement,
      visits: relationship.visits + (finished && encounter.channel !== 'text' ? 1 : 0), texts: relationship.texts + (finished && encounter.channel === 'text' ? 1 : 0), lastDay: finished ? encounter.day : relationship.lastDay,
    } },
  }
}
