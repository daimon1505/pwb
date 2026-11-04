// Developer-owned scene beats and choices. AI supplies wording within this arc;
// the offline preview uses these short lines without pretending to be a model.
const option = (id, text, value, reply, effects = {}, approach = 'open') => ({ id, text, value, reply, effects, approach })
const light = (reply) => option('light', 'I’d rather keep this one light today.', 'preferred a light, quiet ending', reply, { comfort: 1 }, 'light')

export const conversationStories = {
  books: {
    id: 'shared-reading', title: 'Find something in a story together',
    steps: [{ label: 'Choose a story' }, { label: 'Share your reading' }, { label: 'Find an ending together' }],
    opening: 'I found a gentle story and a funny one. I could use something quiet today.',
    returning: {
      open: 'I enjoyed comparing our readings last time. There’s a gentle story here, and a funny one with a stubborn crow.',
      light: 'We kept our last reading light. I’ve brought a gentle story and a funny one; we can take either at your pace.',
      strained: 'I’d like to give reading together another try. I have a gentle story and a funny one here.',
    },
    choices: [
      option('gentle', 'Let’s read the gentle one.', 'chose the gentle lamp story'),
      option('funny', 'I’d like the funny one.', 'chose the funny crow story'),
    ],
    branches: {
      gentle: {
        subject: 'a fictional baker leaving a lamp on for her brother after an argument; at the end, he knocks instead of walking in',
        intro: 'A baker leaves a lamp on for her brother, even after an argument. I like that she still makes room for him.',
        reactions: [
          option('comfort', 'That feels comforting. She hasn’t given up on him.', 'found the welcome comforting',
            'It comforts me too, though I wish he’d apologize. Keeping the lamp on shouldn’t mean pretending nothing happened.', { trust: 1 }),
          option('pressure', 'It feels like pressure to forgive before she’s ready.', 'felt the welcome might pressure her to forgive',
            'That hesitation makes sense. I liked the hope, but hadn’t considered what waiting might cost her.', { trust: 1 }),
        ],
        endings: () => [
          option('boundary', 'She can welcome him and still need an apology.', 'distinguished welcome from forgiveness',
            'He finally knocks instead of walking in. Your reading makes that small gesture matter more to me.', { trust: 1, comfort: 1 }),
          light('He knocks, and she opens the door. We can leave the story there and enjoy a quiet page together.'),
        ],
      },
      funny: {
        subject: 'a fictional crow stealing a baker’s socks for a nest; she offers a spare scarf, and the crow returns a sock',
        intro: 'I’m amused by this crow stealing a baker’s socks for its nest. She keeps chasing it, and neither will budge.',
        reactions: [
          option('sympathy', 'They both need something; I feel for them.', 'sympathized with both the baker and the crow',
            'I feel for them too. Still, the baker needs her socks; I’m relieved when she offers a spare scarf instead.', { trust: 1 }),
          option('limits', 'The crow still needs to stop stealing.', 'wanted the crow to respect the baker’s belongings',
            'Fair. A need doesn’t erase someone else’s boundaries; her spare scarf gives the crow another way.', { trust: 1 }),
        ],
        endings: () => [
          option('kindness', 'That’s a kind way to set a boundary.', 'valued kindness with boundaries',
            'The crow leaves a sock on her doorstep. I like that tiny attempt at making things right, even if it’s still a ridiculous bird.', { trust: 1, comfort: 1 }),
          light('The crow leaves a sock on her doorstep. I’m happy to end on that silly little peace offering.'),
        ],
      },
    },
    closing: 'I’m glad we read it together.',
    goodbye: { open: 'Me too. I liked hearing your reading alongside mine; that gave this little story more room.', light: 'Thanks for the quiet company. We can let the story rest here.', strained: 'Thanks for reading with me. Let’s leave the story here for today.' },
    date: 'I’d like that. Let’s call our next reading break a date.',
  },
  ramen: {
    id: 'shared-meal', title: 'Make room for different tastes',
    steps: [{ label: 'Settle into the meal' }, { label: 'Say what sharing means' }, { label: 'Find your rhythm' }],
    opening: 'I nearly ordered my usual for both of us. I forget that sharing a table doesn’t mean sharing a taste.',
    returning: {
      open: 'I liked finding our own rhythm last time. I’ve left the ordering open today; my usual isn’t the only good bowl.',
      light: 'A quiet meal worked for us last time. I’ve saved a seat, and we can each find our own bowl.',
      strained: 'I felt brushed off at our last meal. I still saved you a seat; I’d like us to make room for different tastes.',
    },
    choices: [
      option('share', 'I’d like to try a little of yours.', 'wanted to share a taste'),
      option('own', 'I’d rather choose my own bowl.', 'preferred a separate bowl'),
    ],
    branches: {
      share: {
        subject: 'Jane enjoys sharing food but worries that different tastes mean a meal has gone badly',
        intro: 'I like sharing a taste, though I sometimes turn it into a test of whether we like the same things.',
        reactions: [
          option('different', 'Different tastes can still make a good evening.', 'welcomed different tastes',
            'That takes some pressure off. I can love the chili without needing you to love it too.', { trust: 1 }),
          option('dismiss', 'It’s just ramen. You’re overthinking it.', 'dismissed Jane’s concern about sharing',
            'Maybe it seems small, but sharing matters to me. I’d rather you didn’t brush that off.', { trust: -1 }, 'strained'),
        ],
        endings: (reaction) => reaction.id === 'dismiss' ? [
          option('repair', 'Sorry. I brushed aside something you care about.', 'acknowledged dismissing something Jane cared about',
            'Thanks for saying that. I don’t need us to agree about every bowl; being heard makes this table feel easier.', { trust: 1, comfort: 1 }),
          option('quiet', 'Let’s just enjoy the meal quietly.', 'chose a quiet meal without addressing the disagreement',
            'A quiet meal is fine. I’m still a little hurt, but we can leave the argument here and eat.', { comfort: 1 }, 'strained'),
        ] : [
          option('curious', 'I like getting to know your tastes.', 'showed interest in Jane’s preferences',
            'Then I’ll keep the chili on my side and leave you room to explore. Our bowls can be different and the company still good.', { trust: 1, comfort: 1 }),
          light('Of course. I’ll enjoy my bowl, and we can let the steam and the quiet do the rest.'),
        ],
      },
      own: {
        subject: 'Jane learns that a separate bowl can be a preference without being rejection of her company',
        intro: 'Of course. I caught myself taking that personally, but your bowl is yours; I’m glad you said what you wanted.',
        reactions: [
          option('thanks', 'Thanks for letting me choose.', 'appreciated room to choose',
            'You shouldn’t have to earn that. I’m learning to offer company without deciding the whole evening.', { comfort: 1 }),
          option('company', 'Sharing can mean sitting together, too.', 'saw sitting together as a way of sharing',
            'I like that way of putting it. A shared table can hold two very different bowls.', { trust: 1 }),
        ],
        endings: () => [
          option('together', 'The company matters more than matching tastes.', 'valued company over matching tastes',
            'That feels like a good meal already. I’ll leave your bowl to you and enjoy having you across the table.', { trust: 1, comfort: 1 }),
          light('A quiet bowl together sounds good. I’m glad we found a pace that leaves us both some room.'),
        ],
      },
    },
    closing: 'Thanks for sharing this meal with me.',
    goodbye: { open: 'Thanks for making room for my tastes, too. Enjoy the rest of your bowl.', light: 'Thanks for the company. Enjoy your bowl; we can keep the rest quiet.', strained: 'Thanks for staying for the meal. I’ll take a little space now; enjoy your bowl.' },
    date: 'I’d like our next meal here to be a date. Thanks for asking.',
  },
  cafe: {
    id: 'shared-sketch', title: 'Find a place for an imperfect line',
    steps: [{ label: 'Notice the sketch' }, { label: 'Share your perspective' }, { label: 'Choose what to keep' }],
    opening: 'My pencil slipped on this sketch of our table. I was aiming for neat, but that crooked line keeps catching my eye.',
    returning: {
      open: 'I liked having another pair of eyes last time. This sketch has a crooked line I haven’t decided what to do with.',
      light: 'We kept our last sketch break easy. I’ve made a crooked line today; we can look without turning it into a critique.',
      strained: 'I’m giving this sketch another look. There’s a crooked line, and I’d like to find my own way through it.',
    },
    choices: [
      option('keep', 'That crooked line gives it character.', 'noticed character in the crooked line'),
      option('change', 'We could try a different shape.', 'suggested trying a different shape'),
    ],
    branches: {
      keep: {
        subject: 'Mina considers keeping an accidental pencil line in a sketch of the café table',
        intro: 'It does look a little like the table is leaning toward us. I’m fond of it, even though it wasn’t what I planned.',
        reactions: [
          option('feeling', 'It feels more like this cozy table now.', 'found the crooked table cozy',
            'That’s close to what I wanted the sketch to hold. I can let the feeling matter more than getting every edge straight.', { trust: 1 }),
          option('balance', 'I still like a little structure around it.', 'preferred structure around the accidental line',
            'I can see that. One steady edge might give the crooked one room without making the whole page feel unsettled.', { trust: 1 }),
        ],
        endings: () => [
          option('accept', 'Keep the line; let the rest support it.', 'supported keeping the accidental line',
            'I’ve left the crooked line and steadied the cup beside it. This feels like my sketch again, with a little of your perspective in it.', { trust: 1, comfort: 1 }),
          light('I’ll leave the line for now and put the pencil down. We can just enjoy our drinks beside an unfinished sketch.'),
        ],
      },
      change: {
        subject: 'Mina tries turning a stray pencil line into the shadow of a cup while keeping ownership of the sketch',
        intro: 'I could turn it into the cup’s shadow. I want to try that, though I don’t want to chase every mark until nothing of mine remains.',
        reactions: [
          option('agency', 'Try it if it feels like your choice.', 'respected Mina’s ownership of the sketch',
            'It does. Thanks for leaving the decision with me; suggestions feel easier when they aren’t instructions.', { trust: 1 }),
          option('original', 'I think the first version has more warmth.', 'preferred the warmth of the original version',
            'I still want to try the shadow. I like that we can see the page differently without either of us having to win.', { trust: 1 }),
        ],
        endings: () => [
          option('compare', 'Let’s keep both versions on the page.', 'suggested keeping both versions',
            'I’ve drawn the shadow beside the first attempt. Keeping both lets me see what changed without erasing where I started.', { trust: 1, comfort: 1 }),
          light('I’ll stop after this small shadow. The sketch can wait; our drinks and a quiet break are enough for now.'),
        ],
      },
    },
    closing: 'I’m glad you shared your sketch with me.',
    goodbye: { open: 'I’m glad I did. Your view gave me something to work with, and the page still feels like mine.', light: 'Thanks for the easy company. I’ll let the sketch rest and enjoy this break.', strained: 'Thanks for looking with me. I’ll spend a little quiet time with the page now.' },
  },
}
