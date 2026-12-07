// Developer-owned seed. Change it to reroll the cast; override fields in roster.js.
export const CAST_SEED = 'neighborhood-2026-11-04-v1'
export const temperaments = [
  { traits: ['warm', 'curious', 'a little impulsive'], voice: 'Enthusiastic but not gushy; asks specific questions and sometimes changes their mind aloud.', flaw: 'Says yes to too many plans and struggles to slow down.' },
  { traits: ['observant', 'reserved', 'quietly playful'], voice: 'Short, thoughtful sentences with occasional dry humor; opens up gradually.', flaw: 'Overthinks small decisions and hides nervousness behind jokes.' },
  { traits: ['imaginative', 'gentle', 'stubborn about small things'], voice: 'Notices sensory details; uses occasional unusual comparisons without becoming poetic every turn.', flaw: 'Finds it hard to abandon an idea even when it is not working.' },
  { traits: ['practical', 'loyal', 'secretly sentimental'], voice: 'Direct, grounded language; shows care through small offers of help rather than speeches.', flaw: 'Tries to fix problems before remembering to listen.' },
  { traits: ['outgoing', 'mischievous', 'considerate'], voice: 'Light teasing and easy questions; backs off a joke if it does not land.', flaw: 'Avoids admitting disappointment by pretending everything is fine.' },
  { traits: ['patient', 'independent', 'adventurous'], voice: 'Unhurried, candid language; likes hearing a different point of view.', flaw: 'Needs time alone but sometimes forgets to explain that to friends.' },
]
const interests = ['old films', 'balcony gardening', 'local history', 'puzzle games', 'photography', 'baking', 'live music', 'secondhand treasures', 'train journeys', 'mystery novels']
const quirks = ['Keeps ticket stubs in a tiny notebook.', 'Makes little lists on the backs of receipts.', 'Has a favorite chipped mug and refuses to replace it.', 'Gives overly specific ratings to rainy days.', 'Invents names for the pigeons in the square.', 'Sketches floor plans of places they want to visit.']
const backgrounds = ['Moved here recently and is learning the neighborhood by walking.', 'Grew up nearby, left for a few years, and is noticing what has changed.', 'Works from home and values small reasons to step outside.', 'Shares an apartment with an old friend and is learning to make room for their own routines.', 'Works irregular hours and treasures an unhurried afternoon.']
const goals = ['Find the courage to share a small creative project.', 'Build a routine that leaves more time for friends.', 'Learn one new skill without needing to be good at it immediately.', 'Organize a small neighborhood gathering.', 'Save up for a short trip and choose where to go.']

export function createPersona(id, seed = CAST_SEED, overrides = {}) {
  let value = 2166136261
  for (const char of `${seed}:${id}`) value = Math.imul(value ^ char.charCodeAt(0), 16777619) >>> 0
  const pick = (items) => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0
    return items[Math.floor(value / 4294967296 * items.length)]
  }
  const temperament = pick(temperaments)
  const firstInterest = pick(interests)
  return { ...temperament, interests: [firstInterest, pick(interests.filter((item) => item !== firstInterest))],
    quirk: pick(quirks), background: pick(backgrounds), goal: pick(goals), ...overrides }
}
