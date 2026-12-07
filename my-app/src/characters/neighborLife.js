import { characters, isAvailable } from './roster.js'
import { getSolarState } from '../solarCycle.js'

// Street intersections: all edges follow the same walkable streets as the player.
export const lifePlaces = {
  west: { name: 'the west street', x: -8, z: .55, links: ['crossroads'] },
  crossroads: { name: 'the crossroads', x: .35, z: .55, links: ['west', 'east', 'north'] },
  east: { name: 'the east street', x: 9, z: .55, links: ['crossroads'] },
  north: { name: 'the north crossroads', x: .35, z: -7, links: ['crossroads', 'library', 'noodles'] },
  library: { name: 'the library and café', x: -8, z: -7, links: ['north'] },
  noodles: { name: 'the ramen shop', x: 9, z: -7, links: ['north'] },
}
const startPlaces = { jane: 'east', theo: 'library', mina: 'west' }
const homePlaces = { jane: 'noodles', theo: 'library', mina: 'library' }
const allPlaces = Object.keys(lifePlaces)
const MAX_MEMORIES = 12
const MAX_LOG = 20
const SPEED = 120 // street units per simulated day

function hash(value) {
  let result = 2166136261
  for (const char of String(value)) result = Math.imul(result ^ char.charCodeAt(0), 16777619) >>> 0
  return result
}

export function streetPath(from, to) {
  if (!lifePlaces[from] || !lifePlaces[to]) return []
  const queue = [[from]]
  const seen = new Set([from])
  while (queue.length) {
    const path = queue.shift()
    const current = path.at(-1)
    if (current === to) return path.slice(1)
    for (const next of lifePlaces[current].links) if (!seen.has(next)) { seen.add(next); queue.push([...path, next]) }
  }
  return []
}

function phaseAt(time, season) {
  const sun = getSolarState(((time % 1) + 1) % 1, season)
  return sun.altitude > 6 * Math.PI / 180 ? 'Day' : sun.altitude > -6 * Math.PI / 180 ? (sun.rising ? 'Dawn' : 'Dusk') : 'Night'
}
const remember = (agent, event) => [...agent.memories, event].slice(-MAX_MEMORIES)

export function createNeighborLife(time = .34, season = 'spring') {
  return { time, agents: Object.fromEntries(characters.map((person) => {
    const at = startPlaces[person.id]
    const place = lifePlaces[at]
    return [person.id, { id: person.id, at, x: place.x, z: place.z, yaw: 0, path: [], target: at, moving: false,
      activity: `Near ${place.name}`, reason: 'Starting the day', nextDecision: time, planNumber: 0,
      available: isAvailable(person, phaseAt(time, season)), memories: [] }]
  })), events: [] }
}

function choosePlan(agent, person, time, weather, bond) {
  const wet = weather === 'rain' || weather === 'snow'
  const candidates = allPlaces.filter((place) => place !== agent.at).map((place) => {
    const preference = place === homePlaces[person.id] ? 3 : 0
    const shelter = wet && (place === 'library' || place === 'noodles') ? 4 : 0
    const personality = person.persona.traits.includes('adventurous') && (place === 'east' || place === 'west') ? 2 : 0
    const space = bond?.lastApproach === 'strained' && place === 'west' ? 3 : 0
    const variety = hash(`${person.id}:${Math.floor(time)}:${agent.planNumber}:${place}`) % 5
    return { place, score: preference + shelter + personality + space + variety, factors: { preference, weather: shelter, personality, space, variety } }
  }).sort((a, b) => b.score - a.score || a.place.localeCompare(b.place))
  const selected = candidates[0]
  let reason = selected.place === homePlaces[person.id] ? 'A familiar place for their usual activity' : 'A change of scenery'
  if (wet && ['library', 'noodles'].includes(selected.place)) reason = 'The weather made a nearby indoor destination appealing'
  else if (bond?.lastApproach === 'strained' && selected.place === 'west') reason = 'Taking a little space after a tense visit'
  return { place: selected.place, reason, candidates }
}

function beginPlan(agent, person, time, weather, bond) {
  const plan = choosePlan(agent, person, time, weather, bond)
  const path = streetPath(agent.at, plan.place)
  return { ...agent, target: plan.place, path, moving: path.length > 0, activity: `Heading toward ${lifePlaces[plan.place].name}`,
    reason: plan.reason, candidates: plan.candidates, planWeather: weather, planNumber: agent.planNumber + 1 }
}

function moveAgent(agent, distance, time) {
  let { x, z, at, yaw } = agent
  const path = [...agent.path]
  while (distance > 0 && path.length) {
    const next = lifePlaces[path[0]]
    const dx = next.x - x, dz = next.z - z
    const length = Math.hypot(dx, dz)
    if (length > 0) yaw = Math.atan2(dx, dz)
    if (length <= distance + 1e-9) { x = next.x; z = next.z; distance -= length; at = path.shift() }
    else { x += dx / length * distance; z += dz / length * distance; distance = 0 }
  }
  const arrived = path.length === 0
  return { ...agent, x, z, at, yaw, path, moving: !arrived,
    ...(arrived ? { activity: `Stopping near ${lifePlaces[at].name}`, nextDecision: time + .035 } : {}) }
}

// Large clock jumps do not replay past weather or simulate skipped movement.
export function advanceNeighborLife(state, time, season, weather, relationships = {}) {
  if (!Number.isFinite(time) || time <= state.time) return state
  if (time - state.time > .15) return { ...state, time, agents: Object.fromEntries(Object.entries(state.agents).map(([id, agent]) => [id, { ...agent, nextDecision: time }])) }
  const agents = { ...state.agents }
  let now = state.time
  while (now < time - 1e-9) {
    const dt = Math.min(.002, time - now)
    now += dt
    const phase = phaseAt(now, season)
    for (const person of characters) {
      let agent = agents[person.id]
      if (!isAvailable(person, phase)) { agents[person.id] = { ...agent, available: false }; continue }
      agent = { ...agent, available: true }
      if (!agent.path.length && (now >= agent.nextDecision || (agent.planWeather && agent.planWeather !== weather))) agent = beginPlan(agent, person, now, weather, relationships[person.id])
      if (agent.path.length) agent = moveAgent(agent, SPEED * dt, now)
      agents[person.id] = agent
    }
  }
  return { ...state, time, agents }
}

// The caller reports a real proximity event; neighbors initiate at most one
// invitation per day after meeting the player. No relationship points change.
export function noticePlayer(state, characterId, bond = {}) {
  const agent = state.agents[characterId]
  const person = characters.find((item) => item.id === characterId)
  const day = Math.floor(state.time)
  if (!agent || !person || !agent.available || !(bond.visits > 0) || bond.trust < 0 || agent.lastOffer?.day === day) return state
  const event = { type: 'invitation', time: state.time, people: [characterId], text: `${person.name} invited you to ${person.location}.` }
  return { ...state, agents: { ...state.agents, [characterId]: { ...agent, lastOffer: { day, status: 'pending' }, memories: remember(agent, event) } }, events: [...state.events, event].slice(-MAX_LOG) }
}

export function answerNeighborOffer(state, characterId, accepted) {
  const agent = state.agents[characterId]
  const person = characters.find((item) => item.id === characterId)
  if (!agent || !person || agent.lastOffer?.status !== 'pending') return state
  const event = { type: 'invitation-response', time: state.time, people: [characterId], text: accepted ? `You accepted ${person.name}’s invitation.` : `You decided not to visit ${person.name} right now.` }
  return { ...state, agents: { ...state.agents, [characterId]: { ...agent, lastOffer: { ...agent.lastOffer, status: accepted ? 'accepted' : 'declined' }, memories: remember(agent, event) } }, events: [...state.events, event].slice(-MAX_LOG) }
}

export function neighborLifeReducer(state, action) {
  if (action.type === 'advance') return advanceNeighborLife(state, action.time, action.season, action.weather, action.relationships)
  if (action.type === 'notice-player') return noticePlayer(state, action.characterId, action.bond)
  if (action.type === 'answer-offer') return answerNeighborOffer(state, action.characterId, action.accepted)
  return state
}
