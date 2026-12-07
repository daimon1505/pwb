import { MAX_MEMORY } from '../src/characters/dialogueContract.js'

export function remember(previous, note) {
  if (!note || previous.includes(note)) return previous
  const sentences = previous.split(/(?<=[.!?])\s+/).filter(Boolean)
  sentences.push(note)
  while (sentences.join(' ').length > MAX_MEMORY) sentences.shift()
  return sentences.join(' ')
}

export function rememberVisitReplies(previous, character, transcript) {
  let memory = previous
  for (const index of [2, 4]) {
    if (transcript[index]?.role === 'character') memory = remember(memory, `${character.name} said: ${transcript[index].text}`)
  }
  return memory
}

export function rememberClosing(previous, character, playerName, transcript, reply) {
  const choice = transcript.at(-1)
  let memory = choice?.role === 'player' ? remember(previous, `${playerName} said: ${choice.text}`) : previous
  if (reply) memory = remember(memory, `${character.name} said: ${reply}`)
  return memory
}
