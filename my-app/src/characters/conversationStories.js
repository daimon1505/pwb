// Developer-owned scene beats and choices. AI supplies wording within this arc;
// the offline preview uses these short lines without pretending to be a model.
const option = (id, text, value, reply, effects = {}, approach = 'open') => ({ id, text, value, reply, effects, approach })
const light = (text, value, reply) => option('light', text, value, reply, { comfort: 1 }, 'light')

export const conversationStories = {
  books: {
    id: 'shared-reading', title: 'Find something in a story together', exactOpening: true,
    steps: [{ label: 'Choose a story' }, { label: 'Share your reading' }, { label: 'Find an ending together' }],
    opening: 'Hi, I’m Theo. I brought two stories: a gentle one about an argument, and a funny one about a crow.',
    returning: {
      open: 'I enjoyed comparing our readings last time. Here’s a gentle story about an argument, and a funny one about a crow.',
      light: 'We kept our last reading light. I have a gentle story about an argument and a funny one about a crow.',
      strained: 'I’d like to read together again. There’s a gentle story about an argument and a funny one about a crow.',
    },
    choices: [
      option('gentle', 'The gentle story about the argument.', 'chose the gentle lamp story'),
      option('funny', 'The funny story about the crow.', 'chose the funny crow story'),
    ],
    branches: {
      gentle: {
        subject: 'a fictional baker leaving a lamp on for her brother after an argument; at the end, he knocks instead of walking in',
        intro: 'A baker leaves a lamp on for her brother after an argument. He sees it from the street, but doesn’t come in.',
        reactions: [
          option('comfort', 'The lamp feels hopeful. She hasn’t given up on him.', 'found the welcome comforting',
            'I hope so too. I like the welcome, but I’m waiting for him to apologize; the light can’t do that for him.', { trust: 1 }),
          option('pressure', 'It feels like pressure to forgive before she’s ready.', 'felt the welcome might pressure her to forgive',
            'I hadn’t considered that. I read the lamp as hope, but she shouldn’t have to forgive him before she’s ready.', { trust: 1 }),
        ],
        endings: () => [
          option('boundary', 'She can welcome him and still need an apology.', 'distinguished welcome from forgiveness',
            'On the last page, he knocks instead of walking in. I like that he gives her a choice about opening the door.', { trust: 1, comfort: 1 }),
          light('I hope she opens the door.', 'hoped the baker would open the door', 'He knocks, and she opens the door. I like that the choice is hers.'),
        ],
      },
      funny: {
        subject: 'a fictional crow stealing a baker’s socks for a nest; she offers a spare scarf, and the crow returns a sock',
        intro: 'The crow keeps stealing a baker’s socks for its nest. She chases it off, but it returns with a smaller sock.',
        reactions: [
          option('sympathy', 'They both need something; I feel for them.', 'sympathized with both the baker and the crow',
            'Me too. She offers it a spare scarf instead; I like that she finds a way to help without giving up her socks.', { trust: 1 }),
          option('limits', 'The crow still needs to stop stealing.', 'wanted the crow to respect the baker’s belongings',
            'Fair. She offers the crow a spare scarf instead. I like that she helps without surrendering her socks.', { trust: 1 }),
        ],
        endings: () => [
          option('kindness', 'That’s a kind way to set a boundary.', 'valued kindness with boundaries',
            'The crow leaves a sock on her doorstep. I like that tiny attempt at making things right, even if it’s still a ridiculous bird.', { trust: 1, comfort: 1 }),
          light('I hope the crow gives a sock back.', 'hoped the crow would return a sock', 'It leaves a sock on her doorstep. Not a bad apology for a bird with a criminal record.'),
        ],
      },
    },
    finishChoices: (decisions) => decisions[0].id === 'gentle' ? [
      { text: 'I liked hearing your take on the story.', reply: 'I liked hearing yours too. See you around the library.' },
      { text: 'That ending will stay with me.', reply: 'Me too. I’ll remember that little lamp. See you next time.' },
    ] : [
      { text: 'That crow was a menace.', reply: 'A well-dressed menace, at least. See you around.' },
      { text: 'I liked reading that with you.', reply: 'Me too. See you next time.' },
    ],
    date: 'I’d like that. Let’s call our next reading break a date.',
  },
  ramen: {
    id: 'shared-meal', title: 'Make room for different tastes',
    steps: [{ label: 'Settle into the meal' }, { label: 'Say what sharing means' }, { label: 'Find your rhythm' }],
    opening: 'Hi, I’m Jane. I picked the spicy broth, and it’s hotter than I remembered. Fair warning before I offer you a taste.',
    returning: {
      open: 'I liked finding our own rhythm last time. I’ve left the ordering open today; my usual isn’t the only good bowl.',
      light: 'A quiet meal worked for us last time. I’ve saved a seat, and we can each find our own bowl.',
      strained: 'I felt brushed off at our last meal. I still saved you a seat; I’d like us to make room for different tastes.',
    },
    choices: [
      option('share', 'I’d like to try a little of yours.', 'wanted to share a taste'),
      option('own', 'I’ll stick with my own bowl.', 'preferred a separate bowl'),
    ],
    branches: {
      share: {
        subject: 'Jane enjoys sharing food and wants to look out for the player when her ramen turns out spicier than expected',
        intro: 'I love this broth, but the chili has a kick. I got excited about sharing and nearly forgot to warn you.',
        reactions: [
          option('different', 'I’m glad you thought to warn me.', 'appreciated Jane’s warning',
            'I like sharing things I enjoy. I’d rather you know what you’re getting into than have me decide for you.', { trust: 1 }),
          option('dismiss', 'It’s just ramen. You’re overthinking it.', 'dismissed Jane’s concern about sharing',
            'I was trying to look out for you. Being told I’m overthinking it stings a little.', { trust: -1 }, 'strained'),
        ],
        endings: (reaction) => reaction.id === 'dismiss' ? [
          option('repair', 'Sorry. I brushed aside something you care about.', 'acknowledged dismissing something Jane cared about',
            'Thanks for saying that. I don’t need us to agree about every bowl; being heard makes this table feel easier.', { trust: 1, comfort: 1 }),
          option('quiet', 'Let’s just enjoy the meal quietly.', 'chose a quiet meal without addressing the disagreement',
            'A quiet meal is fine. I’m still a little hurt, but we can leave the argument here and eat.', { comfort: 1 }, 'strained'),
        ] : [
          option('curious', 'I like getting to know your tastes.', 'showed interest in Jane’s preferences',
            'I order the chili every time. The heat keeps surprising me, but the broth is worth it.', { trust: 1, comfort: 1 }),
          light('Actually, I’ll leave the chili to you.', 'decided to leave the chili to Jane', 'All mine, then. I’ll try not to look too pleased about it.'),
        ],
      },
      own: {
        subject: 'Jane enjoys sharing the table while the player chooses their own bowl',
        intro: 'Fair enough. My bowl is hot enough that I’m keeping my water close. Yours looks like a safer bet.',
        reactions: [
          option('thanks', 'Thanks for the warning.', 'appreciated Jane’s warning',
            'Anytime. I get carried away recommending things, but you should get to enjoy your own dinner.', { comfort: 1 }),
          option('company', 'I’m happy just sharing the table.', 'enjoyed sharing the table',
            'Me too. Good company and two bowls means I don’t have to surrender my precious chili.', { trust: 1 }),
        ],
        endings: () => [
          option('together', 'The company matters more than matching tastes.', 'valued company over matching tastes',
            'Agreed. I’ll enjoy my reckless amount of chili, and you can enjoy your dinner in peace.', { trust: 1, comfort: 1 }),
          light('I’ll enjoy my bowl while it’s hot.', 'chose to enjoy their own bowl', 'Good call. I should probably rescue mine before the noodles disappear into the broth.'),
        ],
      },
    },
    finishChoices: (decisions) => decisions.at(-1).approach === 'strained' ? [
      { text: 'I’ll give you some space. See you.', reply: 'I appreciate that. See you around.' },
      { text: 'Let’s leave it there for today.', reply: 'All right. See you around.' },
    ] : [
      { text: 'I’d like to eat here with you again.', reply: 'I’d like that too. See you around!' },
      { text: 'I’ll remember your chili warning.', reply: 'And I’ll remember to give one. See you around!' },
    ],
    date: 'I’d like our next meal here to be a date. Thanks for asking.',
  },
  cafe: {
    id: 'shared-sketch', title: 'Find a place for an imperfect line',
    steps: [{ label: 'Notice the sketch' }, { label: 'Share your perspective' }, { label: 'Choose what to keep' }],
    opening: 'Hi, I’m Mina. I’m sketching this café table, but my pencil slipped. Now the edge looks like it’s sliding away.',
    returning: {
      open: 'I liked having another pair of eyes last time. This sketch has a crooked line I haven’t decided what to do with.',
      light: 'We kept our last sketch break easy. I’ve made a crooked line today; we can look without turning it into a critique.',
      strained: 'I’m giving this sketch another look. There’s a crooked line, and I’d like to find my own way through it.',
    },
    choices: [
      option('keep', 'I like the crooked line.', 'noticed character in the crooked line'),
      option('change', 'Would you rather change it?', 'asked whether Mina wanted to change the line'),
    ],
    branches: {
      keep: {
        subject: 'Mina considers keeping an accidental pencil line in a sketch of the café table',
        intro: 'It looks like the table is leaning in to listen. I wanted to capture how this place feels, not make a perfect copy.',
        reactions: [
          option('feeling', 'It does feel like a cozy little table.', 'found the crooked table cozy',
            'Yes, that’s what I was hoping for. I always notice how people linger here over their drinks.', { trust: 1 }),
          option('balance', 'The cup could give it some balance.', 'preferred structure around the accidental line',
            'Good eye. A steadier cup could make the crooked table look intentional instead of distracting.', { trust: 1 }),
        ],
        endings: () => [
          option('accept', 'Keep it. The tilt makes me smile.', 'enjoyed the crooked line',
            'I’ll keep the tilt for now. I like that you saw something in it before I did.', { trust: 1, comfort: 1 }),
          light('Let’s take a break from the sketch.', 'suggested taking a break from the sketch', 'Good idea. The tilted table can wait while we finish our drinks.'),
        ],
      },
      change: {
        subject: 'Mina tries turning a stray pencil line into the shadow of a cup while keeping ownership of the sketch',
        intro: 'Maybe I could turn it into the cup’s shadow. I like trying new ideas, but I don’t want to erase every surprise.',
        reactions: [
          option('agency', 'The shadow could work. It’s your call.', 'respected Mina’s ownership of the sketch',
            'I think I’ll try it. Thanks for offering an idea without taking the pencil out of my hand.', { trust: 1 }),
          option('original', 'I liked the line as it was.', 'preferred the original line',
            'I can see why. I’m curious about the shadow, though, so I’d like to try it before deciding.', { trust: 1 }),
        ],
        endings: () => [
          option('compare', 'I’d like to see where you take it.', 'supported Mina trying her idea',
            'I’ll try the shadow alongside the first line. I like having room to experiment without losing the original.', { trust: 1, comfort: 1 }),
          light('Let’s finish our drinks first.', 'suggested finishing their drinks', 'Good idea. Our drinks are getting cold while I debate this one line.'),
        ],
      },
    },
    finishChoices: () => [
      { text: 'I liked seeing your take on this place.', reply: 'I liked hearing yours too. See you around the café.' },
      { text: 'I’ll leave you with your sketch. See you.', reply: 'See you! I’ll give the page another look.' },
    ],
  },
}
