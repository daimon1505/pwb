import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceToPhase, formatWorldTime } from '../src/worldClock.js'
import { getSolarState } from '../src/solarCycle.js'

test('clock reads midnight, noon, and minute boundaries without floating point drift', () => {
  for (const [phase, label] of [[0, '12:00 AM'], [1, '12:00 AM'], [.5, '12:00 PM'], [.875, '9:00 PM'], [8 / 24, '8:00 AM'], [1439 / 1440, '11:59 PM']]) {
    assert.equal(formatWorldTime(phase), label)
  }
})

test('day/night jumps move forward and preserve the absolute day at season boundaries', () => {
  assert.equal(advanceToPhase(.34, .5), .5)
  assert.equal(advanceToPhase(.5, .5), 1.5)
  assert.equal(advanceToPhase(12.7, .875), 12.875)
  assert.equal(advanceToPhase(12.95, .875), 13.875)
  const afterWinterEve = advanceToPhase(89.9, .5)
  assert.equal(afterWinterEve, 90.5)
  assert.equal(Math.floor(afterWinterEve / 90), 1)
  assert.equal(Math.floor(afterWinterEve) % 90 + 1, 1)
})

test('daytime and nighttime jump targets match their labels in every season', () => {
  for (const season of ['spring', 'summer', 'autumn', 'winter']) {
    assert.ok(getSolarState(.5, season).altitude > 6 * Math.PI / 180, `noon must be Day in ${season}`)
    assert.ok(getSolarState(.875, season).altitude < -6 * Math.PI / 180, `9 PM must be Night in ${season}`)
  }
})
