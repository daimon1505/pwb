// Developer-owned street routes. Consecutive points follow the same connected
// streets as the player; each route returns along the same streets without cuts.
const routes = {
  jane: { offset: .02, points: [[9, .55], [.35, .55], [.35, -7], [9, -7]] },
  theo: { offset: .13, points: [[-10, -7], [.35, -7], [.35, .55], [-8, .55]] },
  mina: { offset: .24, points: [[-8, -7], [.35, -7], [.35, .55], [5, .55]] },
}

const CYCLE_DAYS = .34

export function locationLabel(x, z) {
  if (z < -6.25) {
    if (x < -7) return 'Near the library and café'
    if (x < -3) return 'Near the florist'
    if (x < 1) return 'Near the bakery'
    if (x < 5) return 'Near the boutique'
    return 'Along the north street'
  }
  if (z < -.5) return 'Along the center street'
  if (x < -7) return 'Along the west street'
  if (x < -1) return 'Near the school'
  if (x < 2) return 'At the crossroads'
  if (x < 7) return 'Near Petal Mall'
  return 'Along the east street'
}

// A deterministic there-and-back route moves with the game clock, not real time.
// This keeps the visible character and the location shown in the UI in sync.
export function neighborhoodPosition(characterId, totalDays) {
  const route = routes[characterId]
  if (!route || !Number.isFinite(totalDays)) return null
  const points = [...route.points, ...route.points.slice(0, -1).reverse()]
  const segments = points.slice(0, -1).map((from, i) => {
    const to = points[i + 1]
    return { from, to, length: Math.hypot(to[0] - from[0], to[1] - from[1]) }
  })
  const length = segments.reduce((sum, segment) => sum + segment.length, 0)
  let distance = (((totalDays + route.offset) / CYCLE_DAYS % 1) + 1) % 1 * length
  const segment = segments.find((part) => {
    if (distance <= part.length) return true
    distance -= part.length
    return false
  }) ?? segments.at(-1)
  const ratio = Math.max(0, Math.min(1, distance / segment.length))
  const x = segment.from[0] + (segment.to[0] - segment.from[0]) * ratio
  const z = segment.from[1] + (segment.to[1] - segment.from[1]) * ratio
  return { x, z, yaw: Math.atan2(segment.to[0] - segment.from[0], segment.to[1] - segment.from[1]), location: locationLabel(x, z) }
}
