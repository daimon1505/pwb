// Short, synthesized sounds keep the game self-contained and require no external assets.
const sounds = {
  navigate: [{ frequency: 587.33, duration: .08, wave: 'sine' }],
  choice: [
    { frequency: 659.25, duration: .10, wave: 'sine' },
    { frequency: 783.99, delay: .065, duration: .12, wave: 'sine' },
  ],
  complete: [
    { frequency: 523.25, duration: .14, wave: 'sine' },
    { frequency: 659.25, delay: .10, duration: .14, wave: 'sine' },
    { frequency: 783.99, delay: .20, duration: .20, wave: 'sine' },
  ],
}

const clampVolume = (value) => Number.isFinite(Number(value)) ? Math.max(0, Math.min(1, Number(value))) : .5
const browserContext = () => {
  if (typeof window === 'undefined') return null
  const AudioContext = window.AudioContext || window.webkitAudioContext
  return AudioContext ? new AudioContext() : null
}
const ignoreRejection = (promise) => promise?.catch?.(() => {})

/** Call unlock from a user gesture; effects play only after browser audio is unlocked. */
export function createSoundPlayer({ enabled = true, volume = .5, contextFactory = browserContext } = {}) {
  let context = null
  let master = null
  let isEnabled = !!enabled
  let level = clampVolume(volume)
  let disposed = false

  function applyVolume() {
    if (master && context) master.gain.setValueAtTime(isEnabled ? level * .16 : 0, context.currentTime)
  }

  function unlock() {
    if (disposed || !isEnabled) return false
    try {
      if (!context) {
        const next = contextFactory()
        if (!next) return false
        const gain = next.createGain()
        gain.connect(next.destination)
        context = next
        master = gain
        applyVolume()
      }
      if (context.state === 'suspended') ignoreRejection(context.resume())
      return true
    } catch {
      // Sound is optional: unavailable or blocked browser audio must not break play.
      return false
    }
  }

  function play(name) {
    if (disposed || !isEnabled || level === 0 || !context || !master || !sounds[name]) return false
    try {
      if (context.state === 'suspended') ignoreRejection(context.resume())
      for (const { frequency, duration, delay = 0, wave } of sounds[name]) {
        const start = context.currentTime + delay
        const oscillator = context.createOscillator()
        const envelope = context.createGain()
        oscillator.type = wave
        oscillator.frequency.setValueAtTime(frequency, start)
        envelope.gain.setValueAtTime(.001, start)
        envelope.gain.linearRampToValueAtTime(1, start + .008)
        envelope.gain.exponentialRampToValueAtTime(.001, start + duration)
        oscillator.connect(envelope)
        envelope.connect(master)
        oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect() }
        oscillator.start(start)
        oscillator.stop(start + duration + .01)
      }
      return true
    } catch {
      return false
    }
  }

  function setEnabled(value) { isEnabled = !!value; applyVolume() }
  function setVolume(value) { level = clampVolume(value); applyVolume() }
  function dispose() {
    if (disposed) return
    disposed = true
    if (master) master.disconnect()
    if (context && context.state !== 'closed') ignoreRejection(context.close())
    context = null
    master = null
  }

  return { unlock, play, setEnabled, setVolume, dispose }
}
