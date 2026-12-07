import { advanceToPhase } from './worldClock.js'

// At night, the next 8 AM can be later today or tomorrow.
export const morningAfter = (totalDays) => advanceToPhase(totalDays, 8 / 24)
