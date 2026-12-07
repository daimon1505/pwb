import test from 'node:test'
import assert from 'node:assert/strict'
import { createSoundPlayer } from '../src/sounds.js'

function fakeAudio() {
  const gains = [], oscillators = []
  const param = () => ({ events: [], setValueAtTime(value, time) { this.events.push(['set', value, time]) }, linearRampToValueAtTime(value, time) { this.events.push(['linear', value, time]) }, exponentialRampToValueAtTime(value, time) { this.events.push(['exponential', value, time]) } })
  return {
    gains, oscillators, currentTime: 5, destination: {}, state: 'running', closed: false,
    createGain() { const gain = { gain: param(), connect() {}, disconnect() {} }; gains.push(gain); return gain },
    createOscillator() { const oscillator = { frequency: param(), connect() {}, disconnect() {}, start(time) { this.started = time }, stop(time) { this.stopped = time } }; oscillators.push(oscillator); return oscillator },
    close() { this.closed = true; return Promise.resolve() },
  }
}

test('sound stays silent until unlocked by the caller and plays bounded short notes', () => {
  const audio = fakeAudio()
  let creates = 0
  const player = createSoundPlayer({ contextFactory: () => { creates++; return audio }, volume: .5 })
  assert.equal(player.play('choice'), false)
  assert.equal(creates, 0)
  assert.equal(player.unlock(), true)
  assert.equal(audio.gains[0].gain.events.at(-1)[1], .08)
  assert.equal(player.play('choice'), true)
  assert.equal(audio.oscillators.length, 2)
  assert.ok(audio.oscillators.every((oscillator) => oscillator.stopped - oscillator.started < .25))
  assert.equal(player.play('missing'), false)
})

test('mute stops output and prevents new cues, and volume remains bounded', () => {
  const audio = fakeAudio()
  const player = createSoundPlayer({ contextFactory: () => audio })
  player.unlock()
  player.setEnabled(false)
  assert.equal(audio.gains[0].gain.events.at(-1)[1], 0)
  assert.equal(player.play('complete'), false)
  player.setVolume(50)
  player.setEnabled(true)
  assert.equal(audio.gains[0].gain.events.at(-1)[1], .16)
  assert.equal(player.play('complete'), true)
  assert.equal(audio.oscillators.length, 3)
  player.setVolume(-1)
  assert.equal(player.play('navigate'), false)
})

test('disabled, unavailable or disposed audio never prevents gameplay', () => {
  let attempts = 0
  const player = createSoundPlayer({ enabled: false, contextFactory: () => { attempts++; throw new Error('unavailable') } })
  assert.equal(player.unlock(), false)
  assert.equal(attempts, 0)
  player.setEnabled(true)
  assert.equal(player.unlock(), false)
  assert.equal(player.play('navigate'), false)
  player.dispose()
  assert.equal(player.unlock(), false)
  assert.equal(attempts, 1)
  const audio = fakeAudio()
  const another = createSoundPlayer({ contextFactory: () => audio })
  another.unlock()
  another.dispose()
  another.dispose()
  assert.equal(audio.closed, true)
  assert.equal(another.play('navigate'), false)
})
