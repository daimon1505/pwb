import { createActivityStory } from './activityStories.js'
import { relationshipStage } from './proceduralStories.js'

// Weather changes the shared problem and choices, not the length or scoring rules.
const scenes = {
  jane: {
    title: 'Make a plan after ramen',
    opening: (weather) => `${weather} outside is getting heavier. I want to finish my ramen, but I don’t want you to feel stuck here waiting with me.`,
    closer: 'I sometimes worry that asking someone to wait is asking too much.',
    choices: [
      ['wait', 'I’m happy to stay while you finish.', 'offered to stay while Jane finishes her meal', 'That helps. I’d like to finish my bowl without rushing you.'],
      ['leave', 'I’d rather head out soon.', 'said they would rather leave soon', 'Thanks for telling me. I can finish my ramen without asking you to wait.'],
    ],
    reactions: [
      ['check', 'Let’s check the weather before deciding.', 'suggested checking the weather together', 'Good idea. The window should tell us whether it is easing.'],
      ['pace', 'We can each choose our own pace.', 'made room for different schedules', 'I like that. Neither of us has to pretend we want the same thing.'],
    ],
    endings: [
      ['window', 'Let’s check the window together.', 'checked the weather before parting', 'It’s hard to tell when it will ease. I’ll finish up, and you can decide when to head out.'],
      ['space', 'I’ll let you finish without rushing.', 'gave Jane room to finish her meal', 'Thanks. I’ll enjoy the last of it, and we can each go when we’re ready.'],
    ],
    finishChoices: [
      { text: 'I’m glad we could talk about timing.', reply: 'Me too. Take care on your way home.' },
      { text: 'Enjoy the rest of your ramen.', reply: 'I will. See you around!' },
    ],
  },
  theo: {
    title: 'Find a quiet place to read',
    opening: (weather) => `${weather} is falling outside the library window. I’m distracted by it, but I don’t know if moving tables would interrupt your reading.`,
    closer: 'I sometimes stay quiet about a distraction longer than I should.',
    choices: [
      ['move', 'We could try the quieter table.', 'offered to move to a quieter table', 'I’d like to try that, if the change works for you too.'],
      ['stay', 'I’d rather stay at this table.', 'preferred to keep the current table', 'That’s fair. I can try a different seat here without moving your things.'],
    ],
    reactions: [
      ['ask', 'Tell me if you still can’t concentrate.', 'invited Theo to say if he remained distracted', 'I will. It helps to know I can say so.'],
      ['pause', 'We could pause reading for a moment.', 'suggested pausing their reading', 'A pause sounds good. Then I can see whether the sound still bothers me.'],
    ],
    endings: [
      ['adjust', 'Let’s find a spot that works for both.', 'looked for a comfortable reading spot together', 'Agreed. We can adjust our seats without either of us having to guess.'],
      ['break', 'Let’s take a short reading break.', 'chose a short reading break', 'Let’s take a moment, then come back to the book.'],
    ],
    finishChoices: [
      { text: 'I’m glad you mentioned the distraction.', reply: 'I’m glad I did. See you at the library.' },
      { text: 'Let’s pick up the book next time.', reply: 'I’d like that. See you around.' },
    ],
  },
  mina: {
    title: 'Sketch the view together',
    opening: (weather) => `${weather} has blurred the café window I wanted to sketch. I can’t decide whether to keep the blur or wait for a clearer view.`,
    closer: 'I can get nervous when a drawing changes from what I imagined.',
    choices: [
      ['blur', 'The blurred view could be interesting.', 'noticed possibility in the blurred window', 'I see it too. The shapes feel different from what I planned.'],
      ['wait', 'You could wait for a clearer view.', 'suggested waiting for a clearer view', 'I could. I don’t need to decide immediately.'],
    ],
    reactions: [
      ['choice', 'It’s your sketch; choose what feels right.', 'left Mina room to choose the sketch', 'Thanks. I like hearing your view while keeping the decision mine.'],
      ['try', 'You could try the blur on a spare page.', 'suggested testing the blur on a spare page', 'A spare page would let me experiment without changing this sketch.'],
    ],
    endings: [
      ['test', 'You could try a few marks on a spare page.', 'supported a small sketch experiment', 'I’ll try a few marks on another page and decide what I like.'],
      ['pause', 'The sketch can wait for now.', 'gave Mina time to decide about the sketch', 'I’ll leave it for now and enjoy the café with you.'],
    ],
    finishChoices: [
      { text: 'I liked seeing your sketch take shape.', reply: 'I liked hearing your perspective. See you around.' },
      { text: 'Enjoy the rest of your café break.', reply: 'You too. See you!' },
    ],
  },
}

export function createWeatherStory(character, bond) {
  if (!['rain', 'snow'].includes(bond.weather) || !scenes[character.id]) return null
  const scene = scenes[character.id]
  const opening = scene.opening(bond.weather === 'rain' ? 'The rain' : 'The snow')
  return { ...createActivityStory(character, bond, 1, relationshipStage(bond) === 'closer', { ...scene, id: `weather-${bond.weather}`, opening }), exactOpening: true }
}
