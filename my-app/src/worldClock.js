export const DAY_DURATION_MS = 5 * 60 * 1000

export function formatWorldTime(phase) {
  const minutes = Math.floor((((phase % 1) + 1) % 1) * 1440 + 1e-8) % 1440
  const hour = Math.floor(minutes / 60)
  return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`
}

// Jumps always move forward, including across day and season boundaries.
export function advanceToPhase(totalDays, phase) {
  const target = Math.floor(totalDays) + phase
  return target > totalDays + 1e-9 ? target : target + 1
}
