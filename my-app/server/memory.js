import { MAX_MEMORY } from '../src/characters/dialogueContract.js'

export function remember(previous, note) {
  if (!note || previous.includes(note)) return previous
  const sentences = previous.split(/(?<=[.!?])\s+/).filter(Boolean)
  sentences.push(note)
  while (sentences.join(' ').length > MAX_MEMORY) sentences.shift()
  return sentences.join(' ')
}
