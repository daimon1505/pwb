import { venues } from './venues.js'
import { createPersona } from './personas.js'

// Developer-owned identities and persona overrides. Dialogue is generated on the server.
// See docs/CHARACTERS.md before adding a character or changing an existing ID.
const cast = [
  {
    id: 'jane', name: 'Jane', age: 24, pronouns: 'she/her', hairStyle: 'long', pantsColor: '#735568', color: '#ba718d', skinColor: '#d8a282', hairColor: '#51414d',
    personaOverrides: {},
    venueId: 'noodles',
    available: ['Day', 'Dusk', 'Night'], romance: true,
    activity: {
      id: 'ramen', title: 'Eat ramen with Jane', invitation: 'Jane saved you a booth inside Moonlight Noodles.',
    },
  },
  {
    id: 'theo', name: 'Theo', age: 26, pronouns: 'he/him', hairStyle: 'short', pantsColor: '#50515d', jacket: true, color: '#758bab', skinColor: '#b68162', hairColor: '#51414d',
    personaOverrides: {},
    venueId: 'library',
    available: ['Dawn', 'Day'], romance: true,
    activity: {
      id: 'books', title: 'Read at the library with Theo', invitation: 'Theo saved you a seat at the library reading table.',
    },
  },
  {
    id: 'mina', name: 'Mina', age: 23, pronouns: 'they/them', hairStyle: 'bob', pantsColor: '#e7d5bb', color: '#7b9271', skinColor: '#e1b695', hairColor: '#51414d',
    personaOverrides: {},
    venueId: 'cafe',
    available: ['Day', 'Dusk'], romance: false,
    activity: {
      id: 'cafe', title: 'Take a café break with Mina', invitation: 'Mina has a sketchbook open at the café’s window table.',
    },
  },
]

export const characters = cast.map(({ personaOverrides, ...character }) => {
  const venue = venues[character.venueId]
  const persona = createPersona(character.id, undefined, personaOverrides)
  return { ...character, persona, description: `${persona.traits.join(', ')}. Into ${persona.interests.join(' and ')}.`, location: venue.name, activity: { ...character.activity, scene: venue.scene, setting: venue.setting } }
})

export const getCharacter = (id) => characters.find((character) => character.id === id)
export const isAvailable = (character, timeOfDay) => !!character?.available.includes(timeOfDay)
