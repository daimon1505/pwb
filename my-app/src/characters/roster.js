import { venues } from './venues.js'

// Developer-authored cast. Stable IDs connect dialogue, scene markers, and relationships.
// See docs/CHARACTERS.md before adding a character or changing an existing ID.
const cast = [
  {
    id: 'jane', name: 'Jane', age: 24, pronouns: 'she/her', hairStyle: 'long', pantsColor: '#735568', color: '#ba718d', skinColor: '#d8a282', hairColor: '#51414d',
    description: 'A warm-hearted food enthusiast who remembers everyone’s favorite order.',
    venueId: 'noodles',
    available: ['Day', 'Dusk', 'Night'], romance: true,
    activity: {
      id: 'ramen', title: 'Eat ramen with Jane', invitation: 'Jane saved you a booth inside Moonlight Noodles.',
      memory: 'Shared a bowl-side conversation at Moonlight Noodles.',
      greeting: 'Hi, {name}! I was just about to order. Want to join me? What sounds good?',
      returning: '{name}! Our ramen table is free again. What are you in the mood for today?',
      nodes: {
        start: { choices: [
          { id: 'recommendation', text: 'What would you recommend?', next: 'food' },
          { id: 'her-day', text: 'Something warm. How has your day been?', next: 'day' },
        ] },
        food: { text: 'The miso broth is my favorite. I always save the egg for last — a tiny reward for slowing down.', choices: [
          { id: 'ritual', text: 'I like that. Little rituals make a place feel like home.', next: 'home' },
          { id: 'adventure', text: 'I’ll try it! Next time we should order something new.', next: 'adventure' },
        ] },
        day: { text: 'A little hectic, honestly. Sitting down with someone makes it better. What brings you here?', choices: [
          { id: 'settling', text: 'I’m finding my feet in the neighborhood.', next: 'home' },
          { id: 'company', text: 'Good food and a little company.', next: 'adventure' },
        ] },
        home: { text: 'Then let this be one of your places. You don’t have to know everyone all at once.', ending: true },
        adventure: { text: 'Deal. We’ll make a tiny adventure out of the menu. I’m glad you stopped by.', ending: true },
      },
      goodbye: 'Same table another day? I’d like that, {name}. Get home safely!',
      romanticReply: 'I was hoping you might ask, {name}. Yes — next time, let’s call it a date.',
    },
  },
  {
    id: 'theo', name: 'Theo', age: 26, pronouns: 'he/him', hairStyle: 'short', pantsColor: '#50515d', jacket: true, color: '#758bab', skinColor: '#b68162', hairColor: '#51414d',
    description: 'A quiet reader with a dry sense of humor and a soft spot for handwritten notes.',
    venueId: 'library',
    available: ['Dawn', 'Day'], romance: true,
    activity: {
      id: 'books', title: 'Read at the library with Theo', invitation: 'Theo saved you a seat at the library reading table.',
      memory: 'Traded reading recommendations at Little Chapter Library.',
      greeting: 'Hey, {name}. Help me choose? A faraway adventure, or a story about ordinary people?',
      returning: '{name}, perfect timing. I’m stuck between two books again. Want to help?',
      nodes: {
        start: { choices: [
          { id: 'adventure', text: 'Let’s go somewhere far away.', next: 'adventure' },
          { id: 'ordinary', text: 'Ordinary people can be interesting.', next: 'ordinary' },
        ] },
        adventure: { text: 'Excellent. Traveling without packing is my specialty. Do you read the ending first?', choices: [
          { id: 'surprise', text: 'Never. I want to be surprised.', next: 'surprise' },
          { id: 'safe', text: 'Sometimes. I like knowing things will be okay.', next: 'safe' },
        ] },
        ordinary: { text: 'Exactly. Someone making tea for a friend can tell you more than a battle scene.', choices: [
          { id: 'notice', text: 'I like stories that notice small things.', next: 'safe' },
          { id: 'surprise', text: 'Especially when they still surprise you.', next: 'surprise' },
        ] },
        surprise: { text: 'Then no spoilers from me. We can compare notes when we finish.', ending: true },
        safe: { text: 'There’s room for that kind of story here. I’ll find you one with a gentle ending.', ending: true },
      },
      goodbye: 'Thanks for the company, {name}. I’ll keep an eye out for your next read.',
      romanticReply: 'A reading date? Yes, I’d really like that, {name}. I’ll try not to spend the whole time reading.',
    },
  },
  {
    id: 'mina', name: 'Mina', age: 23, pronouns: 'they/them', hairStyle: 'bob', pantsColor: '#e7d5bb', color: '#7b9271', skinColor: '#e1b695', hairColor: '#51414d',
    description: 'An observant sketchbook keeper who finds little stories in everyday places.',
    venueId: 'cafe',
    available: ['Day', 'Dusk'], romance: false,
    activity: {
      id: 'cafe', title: 'Take a café break with Mina', invitation: 'Mina has a sketchbook open at the café’s window table.',
      memory: 'Shared a café break and noticed the neighborhood with Mina.',
      greeting: 'Hi, {name}. Sit with me? I’m trying to draw this street without making every window perfectly straight.',
      returning: '{name}! There’s room here. Want to see what made it into my sketchbook today?',
      nodes: {
        start: { choices: [
          { id: 'drawing', text: 'Can I see your drawing?', next: 'drawing' },
          { id: 'street', text: 'What caught your eye today?', next: 'street' },
        ] },
        drawing: { text: 'Of course. The crooked window is staying. It looks more like a place someone actually lives.', choices: [
          { id: 'character', text: 'The imperfections give it character.', next: 'notice' },
          { id: 'learn', text: 'Maybe I could try sketching with you.', next: 'try' },
        ] },
        street: { text: 'The light on the awning. Same street, completely different colors from yesterday.', choices: [
          { id: 'notice', text: 'I want to get better at noticing things like that.', next: 'notice' },
          { id: 'try', text: 'Let’s each draw one small thing.', next: 'try' },
        ] },
        notice: { text: 'We can practice together. Start with something you’d miss if it disappeared.', ending: true },
        try: { text: 'Yes! No judging the results. Today’s drawing only has to look like today.', ending: true },
      },
      goodbye: 'That was a lovely break, {name}. Same sketchbooks, new little things next time.',
    },
  },
]

export const characters = cast.map((character) => {
  const venue = venues[character.venueId]
  return { ...character, location: venue.name, activity: { ...character.activity, scene: venue.scene, setting: venue.setting } }
})

export const getCharacter = (id) => characters.find((character) => character.id === id)
export const isAvailable = (character, timeOfDay) => character.available.includes(timeOfDay)
