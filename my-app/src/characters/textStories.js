// Developer-authored, finite text situations; these are messages between two
// people in different places, not an in-person venue scene.
export const canText = (bond = {}) => (bond?.visits ?? 0) >= 1 && (bond?.friendship ?? 0) >= 10
const texts = {
  jane: [
    {
      id: 'chili', title: 'Jane’s spicy dinner', opening: 'I added way too much chili to dinner. This might be the first meal that defeats me.',
      first: [
        ['help', 'Try adding more broth.', 'suggested adding broth', 'Good idea. I’ll add some broth before my pride makes this worse.'],
        ['tease', 'The chili finally got its revenge.', 'teased Jane about the chili', 'It waited until I was home to strike. I’m taking a very cautious second bite.'],
      ],
      reactions: [
        ['kind', 'Dinner doesn’t have to be a challenge.', 'encouraged Jane to enjoy dinner without a challenge', 'True. I wanted something comforting, not a contest with a pepper.'],
        ['fun', 'I admire your dedication to spice.', 'appreciated Jane’s sense of adventure', 'Thank you. My taste buds have filed a formal complaint, though.'],
      ],
      endings: [
        ['rest', 'Let the broth win this round.', 'suggested letting dinner be easy', 'Broth wins. I’m going to enjoy the rest without declaring a rematch.', { comfort: 1 }, 'light'],
        ['next', 'Maybe less chili next time.', 'suggested less chili next time', 'A sensible plan. I reserve the right to forget it the next time I cook.', { trust: 1, comfort: 1 }, 'open'],
      ],
      finish: [['Hope dinner turns out better.', 'It already is. Have a good night!'], ['Your taste buds deserve a break.', 'They agree. Sleep well!']],
    },
    {
      id: 'plans', title: 'A little room for tomorrow', opening: 'I almost filled every hour tomorrow, then realized I’d like some time to myself too.',
      first: [
        ['space', 'You can leave some time open.', 'encouraged Jane to leave time open', 'I think I will. An empty hour doesn’t have to mean I’ve wasted it.'],
        ['pick', 'Choose the plan you want most.', 'suggested Jane choose her favorite plan', 'That helps. I can pick one thing instead of saying yes to everything.'],
      ],
      reactions: [
        ['care', 'Your time matters as much as the plans.', 'recognized that Jane’s time matters', 'I needed that reminder. I can care about people and still need a break.'],
        ['easy', 'An empty hour sounds pretty good.', 'appreciated a free hour', 'It does, especially if I don’t turn relaxing into another task.'],
      ],
      endings: [
        ['keep', 'Keep that hour for yourself.', 'encouraged Jane to keep time for herself', 'I will. I’m looking forward to letting the hour be mine.', { trust: 1, comfort: 1 }, 'open'],
        ['rest', 'I hope you get a real break.', 'wished Jane a restful break', 'Me too. I’ll stop rearranging tomorrow and get some sleep.', { comfort: 1 }, 'light'],
      ],
      finish: [['Enjoy your quiet hour tomorrow.', 'I will. Good night!'], ['I’m glad you made room for yourself.', 'Me too. Sleep well!']],
    },
  ],
  theo: [
    {
      id: 'note', title: 'Theo’s unfinished ending', opening: 'I finished a story where someone left a note instead of saying goodbye. I’m still thinking about it.',
      first: [
        ['kind', 'A note can be a kind goodbye.', 'saw the note as a kind goodbye', 'I can see that. It gives the other person something to keep.'],
        ['voice', 'I’d rather hear goodbye in person.', 'preferred an in-person goodbye', 'I understand. A note can also leave the other person with no chance to answer.'],
      ],
      reactions: [
        ['words', 'The words should say what mattered.', 'valued a meaningful goodbye', 'Yes. The note says what the writer was nervous to say and gives an address for a reply.'],
        ['answer', 'I’d want room to respond, too.', 'wanted room to respond', 'Me too. In the story, the note includes an address, so the other person can write back.'],
      ],
      endings: [
        ['try', 'At least they tried to be honest.', 'appreciated the character’s honesty', 'I like that. It isn’t a perfect goodbye, but it’s a start.', { trust: 1, comfort: 1 }, 'open'],
        ['choice', 'I like that there’s room to reply.', 'valued the chance to reply', 'So do I. The ending gives both people a voice instead of closing the door.', { comfort: 1 }, 'light'],
      ],
      finish: [['I liked hearing your take on it.', 'I liked hearing yours too. Good night.'], ['I’ll be thinking about that ending.', 'Me too. Sleep well.']],
    },
    {
      id: 'reading', title: 'Theo’s reading break', opening: 'I was going to finish one more chapter, but I keep rereading the same sentence.',
      first: [
        ['stop', 'Sounds like a good place to stop.', 'suggested Theo stop reading for the night', 'You’re probably right. The book will still be there tomorrow.'],
        ['line', 'Was it at least a good sentence?', 'asked about the sentence', 'It was, the first three times. Now the words are starting to blur.'],
      ],
      reactions: [
        ['rest', 'Getting some rest sounds better.', 'encouraged Theo to rest', 'Agreed. I like books more when I’m awake enough to understand them.'],
        ['joke', 'The sentence might need a break too.', 'joked about the repeated sentence', 'Fair. I’ve made it work overtime.'],
      ],
      endings: [
        ['save', 'Save the next chapter for tomorrow.', 'suggested saving the chapter for tomorrow', 'I will. A little anticipation is better than a tired reread.', { trust: 1, comfort: 1 }, 'open'],
        ['sleep', 'Put the book down and get some sleep.', 'encouraged Theo to put the book down', 'Done. You’ve convinced me the chapter can wait.', { comfort: 1 }, 'light'],
      ],
      finish: [['Good night, Theo.', 'Good night. Sleep well.'], ['Hope the sentence behaves tomorrow.', 'I’ll give it another chance. Good night.']],
    },
  ],
  mina: [
    {
      id: 'old-sketch', title: 'Mina’s unfinished sketch', opening: 'I found a sketch I put aside because it wasn’t perfect. Looking at it tonight, I don’t hate it.',
      first: [
        ['curious', 'What do you like about it now?', 'asked what Mina liked about the sketch', 'The lines are messy, but they catch the energy I wanted. I missed that before.'],
        ['time', 'A little distance can change a sketch.', 'noticed that time can change a perspective', 'It really can. I was so focused on the mistakes that I missed the lively lines.'],
      ],
      reactions: [
        ['energy', 'Those lively lines sound worth keeping.', 'valued the energy in Mina’s sketch', 'I think so too. I don’t need to make every mark neat.'],
        ['own', 'You get to decide what it needs.', 'respected Mina’s choice about the sketch', 'That’s a relief. I can keep the energy without forcing it to look finished.'],
      ],
      endings: [
        ['keep', 'Keep the lines you like.', 'encouraged Mina to keep the lines they liked', 'I will. I’m glad I looked at it again before changing it.', { trust: 1, comfort: 1 }, 'open'],
        ['pause', 'It can stay unfinished tonight.', 'supported leaving the sketch unfinished', 'Yes. I’m happy to let it be a sketch for now.', { comfort: 1 }, 'light'],
      ],
      finish: [['I’m glad you gave it another look.', 'Me too. Good night!'], ['Let that sketch rest for tonight.', 'I will. Sleep well!']],
    },
    {
      id: 'palette', title: 'Mina picks a color', opening: 'I’m choosing a color for a sketch and somehow have three nearly identical greens in front of me.',
      first: [
        ['bold', 'Pick the one that stands out.', 'suggested choosing the boldest green', 'I’m tempted. The brightest one has more energy, even if it’s a little loud.'],
        ['quiet', 'The softer green might be easier to use.', 'suggested a softer green', 'I like how calm it is. I’m still curious about the brighter one, though.'],
      ],
      reactions: [
        ['try', 'You could try both on a spare page.', 'suggested testing the colors on a spare page', 'That would let me compare without committing the sketch. I like that.'],
        ['own', 'Choose whichever feels right to you.', 'left Mina room to choose a color', 'Thanks. I’m leaning toward the bright one, but it helps to say it out loud.'],
      ],
      endings: [
        ['bright', 'Give the bright one a chance.', 'encouraged Mina to try the bright green', 'I will. If it’s too loud, at least I’ll know.', { trust: 1, comfort: 1 }, 'open'],
        ['wait', 'You don’t have to decide tonight.', 'left the color choice open', 'Good point. The greens can compete again tomorrow.', { comfort: 1 }, 'light'],
      ],
      finish: [['Good luck with the green debate.', 'Thank you. Good night!'], ['I hope the sketch turns out how you want.', 'Me too. Sleep well!']],
    },
  ],
}
const option = (id, text, value, reply, effects = {}, approach = 'open') => ({ id, text, value, reply, effects, approach })

export function textStoryFor(character, bond = {}) {
  const choices = texts[character.id]
  if (!choices) return null
  const scene = choices[(bond.texts ?? 0) % choices.length]
  const reactions = scene.reactions.map(([id, text, value, reply], index) => option(id, text, value, reply, index ? { comfort: 1 } : { trust: 1 }))
  const branches = Object.fromEntries(scene.first.map(([id, , , intro]) => [id, {
    subject: `${character.name}'s nighttime text: ${scene.title}`,
    intro, reactions,
    endings: () => scene.endings.map(([endId, text, value, reply, effects, approach]) => option(endId, text, value, reply, effects, approach)),
  }]))
  return {
    id: `text-${character.id}-${scene.id}`, title: scene.title,
    steps: [{ label: 'Respond' }, { label: 'Share a thought' }, { label: 'Wrap up' }],
    opening: scene.opening, returning: { open: scene.opening, light: scene.opening, strained: scene.opening },
    choices: scene.first.map(([id, text, value]) => option(id, text, value)), branches,
    finishChoices: () => scene.finish.map(([text, reply]) => ({ text, reply })),
  }
}
