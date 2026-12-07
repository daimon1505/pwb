import { characters, isAvailable } from './characters/roster.js'
import { canText } from './characters/textStories.js'
import { nightFor, threadForNight } from './characters/relationships.js'

/** Suggestions reflect the current game state; they do not change it or award rewards. */
export function gameGuidance({ player, relationships, textThreads, day, dayPhase, timeOfDay, view }) {
  if (!player) return {
    title: 'Your story starts here',
    message: 'Create your character, then meet your neighbors and build relationships through shared moments.',
    action: 'story', label: 'Create your character',
  }

  if (view === 'room' && timeOfDay === 'Night') {
    const unlocked = characters.filter((person) => canText(relationships[person.id]))
    const available = unlocked.filter((person) => !threadForNight({ textThreads }, person.id, nightFor(day, dayPhase))?.finished)
    return {
      title: 'Your phone is ready',
      message: available.length ? `Message ${available.map((person) => person.name).join(', ')} tonight, or spend some time at home.` : unlocked.length ? 'You have chatted with your available friends tonight. Read your messages or return tomorrow night.' : 'Complete an in-person visit with a neighbor to unlock texting them at night.',
      action: 'phone', label: 'Open messages',
    }
  }

  if (view === 'room' && timeOfDay === 'Dusk') return {
    title: 'Your evening at home',
    message: 'Change your outfit, get some rest, or text an unlocked friend when night falls.',
    action: 'home', label: 'See home activities',
  }

  if (view !== 'neighborhood') return {
    title: 'Your neighbors are around the block',
    message: 'Go outside to visit a neighbor. You can come back to your room whenever you like.',
    action: 'outside', label: 'Go to the neighborhood',
  }

  const available = characters.filter((person) => isAvailable(person, timeOfDay))
  const fresh = available.filter((person) => relationships[person.id]?.lastDay !== day)
  const visits = Object.values(relationships).reduce((sum, bond) => sum + (bond.visits || 0), 0)
  if (fresh.length) {
    const names = fresh.map((person) => person.name).join(', ')
    return {
      title: visits ? `A new moment on day ${day + 1}` : 'Meet your first neighbor',
      message: `${visits ? 'Keep building your connections. ' : 'Share an activity and make a choice that feels right to you. '}${names} ${fresh.length === 1 ? 'is' : 'are'} available now. A first completed visit or text with each neighbor today can earn up to 10 friendship XP.`,
      action: 'story', label: 'Meet a neighbor',
    }
  }
  if (available.length) return {
    title: 'Your visits today are remembered',
    message: 'You can visit again to make a new memory, or wait for another day for the next friendship reward. Other neighbors may be available at a different time.',
    action: 'time', label: 'See day & night',
  }
  return {
    title: 'The neighborhood is quiet',
    message: 'No neighbors are available right now. Change the time to find someone to visit.',
    action: 'time', label: 'See day & night',
  }
}
