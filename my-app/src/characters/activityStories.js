// Finite, developer-written repeat scenes. Each has an activity, a small
// development, two perspectives, and two ways to end the shared moment.
const scenes = {
  jane: [
    {
      id: 'surprise-topping', title: 'Make room for a surprise at dinner',
      opening: 'This topping is different from what I expected. I was about to call it an adventure, but you get a say too.',
      romantic: 'I like sharing meals with you. This topping is a surprise, though, and you get a say about it too.',
      closer: 'I sometimes act braver about surprises than I feel.',
      choices: [
        ['try', 'I’d be curious to try a little.', 'was curious about the unexpected topping', 'I’m curious too. I nearly assumed we both had to like it for this meal to be a success.'],
        ['aside', 'I’d rather leave it aside.', 'preferred to leave the topping aside', 'That’s completely fair. I nearly treated trying it as the only way to enjoy the meal.'],
      ],
      reactions: [
        ['different', 'We can enjoy different things together.', 'welcomed different tastes', 'I like that. My enthusiasm doesn’t have to set the menu for both of us.'],
        ['laugh', 'Your adventurous menu has met its match.', 'teased Jane about her adventurous menu', 'A formidable opponent: one mysterious topping. I can admit defeat with dignity. Probably.'],
      ],
      endings: [
        ['company', 'The company is the best part anyway.', 'valued the company over matching tastes', 'Then the surprise can just be part of dinner, not a test. I’m glad we’re here.'],
        ['easy', 'Let’s enjoy our own bowls.', 'chose an easy meal with separate tastes', 'Deal. Two bowls, two opinions, and absolutely no topping tribunal.'],
      ],
      finishChoices: [
        { text: 'I’d like to eat here with you again.', reply: 'I’d like that too. See you around!' },
        { text: 'I’ll watch out for mysterious toppings.', reply: 'I’ll be on topping patrol too. See you!' },
      ],
    },
    {
      id: 'last-bite', title: 'A little generosity at the ramen shop',
      opening: 'I was saving the last bite of my ramen, and now I’m torn between enjoying it and offering it to you.',
      romantic: 'I was saving my last bite, but sharing it with you sounds tempting too. Decisions, decisions.',
      closer: 'I sometimes offer things before checking what I actually want.',
      choices: [
        ['keep', 'You saved it. You should enjoy it.', 'encouraged Jane to enjoy her last bite', 'You noticed. I do want it, and it’s nice not to make generosity into a competition.'],
        ['offer', 'That’s sweet, but only if you want to.', 'appreciated Jane’s offer without pressure', 'I do like offering, but you’re right: I can say what I want instead of guessing what I should do.'],
      ],
      reactions: [
        ['honest', 'Being honest makes sharing feel easier.', 'valued honesty when sharing', 'Yes. An offer means more when neither person has to pretend.'],
        ['tease', 'I won’t challenge you to a noodle duel.', 'teased Jane about her last bite', 'Good, because my chopstick skills are extremely overconfident.'],
      ],
      endings: [
        ['enjoy', 'Then enjoy your well-earned bite.', 'encouraged Jane to enjoy her meal', 'Happily. I appreciate the company and the lack of noodle diplomacy.'],
        ['together', 'I’m happy just sharing the table.', 'valued sharing the table', 'Me too. Somehow that makes the last bite feel less important.'],
      ],
      finishChoices: [
        { text: 'I’d like to eat here with you again.', reply: 'I’d like that too. See you around!' },
        { text: 'Your last bite is safe from me.', reply: 'My noodles and I are grateful. See you!' },
      ],
    },
  ],
  theo: [
    {
      id: 'umbrella-page', title: 'Read between the lines',
      opening: 'In this story, someone returns a borrowed umbrella after an argument, but leaves no note. I can’t tell what that means yet.',
      romantic: 'I like reading beside you. This story has someone returning an umbrella after an argument, without a note.',
      closer: 'I sometimes need a little time before I know what I mean.',
      choices: [
        ['apology', 'Maybe returning it is an apology.', 'read the umbrella as an apology', 'I see the kindness in that. I wonder whether the person receiving it can recognize the apology.'],
        ['distance', 'Maybe they just want some distance.', 'read the umbrella as a need for distance', 'That’s possible. I was looking for reconciliation, but leaving it quietly could mean needing room.'],
      ],
      reactions: [
        ['words', 'I’d want a few words, too.', 'wanted words as well as the gesture', 'Me too. The next page reveals a small note tucked inside: “I’m sorry.”'],
        ['gesture', 'A small gesture can say a lot.', 'valued the small gesture', 'It can. The next page reveals a note tucked inside as well: “I’m sorry.”'],
      ],
      endings: [
        ['both', 'The gesture and words work together.', 'valued the gesture and apology together', 'I like that reading. The umbrella makes the apology tangible, and the words make it clear.'],
        ['quiet', 'I like that the apology is quiet.', 'appreciated the quiet apology', 'So do I. It doesn’t fix the argument, but it gives the other person something honest to answer.'],
      ],
      finishChoices: [
        { text: 'I liked hearing how you read it.', reply: 'I liked hearing your take too. See you around.' },
        { text: 'I’ll remember that note in the umbrella.', reply: 'Me too. It changed how I read the whole scene. See you.' },
      ],
    },
    {
      id: 'odd-ending', title: 'Find the humor in a story',
      opening: 'This story’s solemn detective just tripped over his own magnifying glass. I wasn’t expecting that.',
      romantic: 'Reading with you makes even a serious story feel lighter. This detective just tripped over his magnifying glass.',
      closer: 'I like stories that let serious people be a little ridiculous.',
      choices: [
        ['funny', 'That makes him more likable.', 'found the detective’s mistake endearing', 'I think so too. He gets up and tries to look dignified, which somehow makes it funnier.'],
        ['serious', 'I hope the mystery stays serious.', 'wanted the mystery to keep its serious tone', 'That’s fair. He gets up and keeps investigating; the story doesn’t abandon the mystery.'],
      ],
      reactions: [
        ['relief', 'A little humor gives the tension room.', 'appreciated a pause in the tension', 'I enjoy that breathing room too. The clue he dropped turns out to be the one he needed.'],
        ['balance', 'The mystery still needs a real answer.', 'wanted the mystery to have a real answer', 'Agreed. The clue he dropped is real, not just a joke; it points him toward the answer.'],
      ],
      endings: [
        ['accident', 'His mistake actually helped him.', 'enjoyed the useful accident', 'A lucky stumble, then. I like when a story makes room for both competence and mistakes.'],
        ['clue', 'Let’s leave him with his clue.', 'chose to end on the detective’s clue', 'A good place to stop. I’ll try not to trip over my own books on the way out.'],
      ],
      finishChoices: [
        { text: 'I liked reading that with you.', reply: 'Me too. See you at the library.' },
        { text: 'Mind your books on the way out.', reply: 'I’ll do my best to stay upright. See you!' },
      ],
    },
  ],
  mina: [
    {
      id: 'smudged-sketch', title: 'See a sketch differently',
      opening: 'There’s a smudge on my sketch of this café table. I was ready to erase it, but it almost looks like a shadow.',
      closer: 'I can be impatient with a page when it doesn’t match my first idea.',
      choices: [
        ['shadow', 'I can see the shadow you mean.', 'noticed a shadow in the smudge', 'Right? I still want to decide for myself, but I’m less certain the mark has ruined the page.'],
        ['pause', 'It’s okay to pause before deciding.', 'offered Mina time to decide about the smudge', 'Thanks. I was treating a small mark like it demanded an immediate decision.'],
      ],
      reactions: [
        ['keep', 'The unexpected shape has some charm.', 'found charm in the unexpected mark', 'I see that too. I may leave it there and let the rest of the sketch be imperfect.'],
        ['choice', 'Whatever you choose, it’s your sketch.', 'respected Mina’s ownership of the sketch', 'That helps. I want your perspective, but I also want to choose what the page becomes.'],
      ],
      endings: [
        ['leave', 'Leaving it for now sounds good.', 'supported leaving the mark for now', 'I’ll leave it for now. It feels less like a mistake and more like a choice.'],
        ['break', 'A break from the sketch sounds good.', 'chose a break from the sketch', 'Good idea. The page can wait while we enjoy the café.'],
      ],
      finishChoices: [
        { text: 'I like seeing how you approach a sketch.', reply: 'I liked hearing your perspective too. See you around.' },
        { text: 'I’ll leave you to your café break.', reply: 'Enjoy yours too. See you!' },
      ],
    },
    {
      id: 'two-cups', title: 'Notice the table together',
      opening: 'I’m sketching the cups on our table, but one looks taller than the other. I can’t decide whether that bothers me.',
      closer: 'I like it when someone sees a detail I missed without taking over the page.',
      choices: [
        ['character', 'The different heights make them lively.', 'found the different cups lively', 'That’s a fun way to see it. I was aiming for symmetry, but the table isn’t perfectly symmetrical either.'],
        ['balance', 'A little balance might help the drawing.', 'preferred more balance in the drawing', 'I can see why. I still like the taller cup, so I’m looking for balance without making them identical.'],
      ],
      reactions: [
        ['difference', 'They can be different and still belong.', 'welcomed the different shapes', 'Exactly. I like that they look like they’re sharing a table, not posing for a catalog.'],
        ['perspective', 'I like hearing what you see in them.', 'invited Mina’s perspective', 'I see a slightly crooked pair having a very serious conversation. It’s more fun than matching cups.'],
      ],
      endings: [
        ['keep', 'The crooked pair gets my vote.', 'appreciated Mina’s crooked pair of cups', 'Mine too. I’ll keep their differences and let the drawing feel like this table.'],
        ['enjoy', 'Let’s enjoy the view for a moment.', 'chose to enjoy the café table', 'I’d like that. The drawing can wait while we take in the real thing.'],
      ],
      finishChoices: [
        { text: 'I liked seeing your take on the table.', reply: 'I liked hearing yours too. See you around.' },
        { text: 'Good luck with those crooked cups.', reply: 'They’ll keep me busy. See you!' },
      ],
    },
  ],
}

const option = (id, text, value, reply, effects = {}, approach = 'open') => ({ id, text, value, reply, effects, approach, agreement: '' })

export const activityStoryCount = (character) => scenes[character.id]?.length ?? 0

export function createActivityStory(character, bond, index, closer, customScene = null) {
  const scene = customScene ?? scenes[character.id]?.[index - 1]
  if (!scene) return null
  const romantic = character.romance && bond.romantic && scene.romantic
  const opening = romantic || scene.opening
  const reactions = scene.reactions.map(([id, text, value, reply], index) => option(id, text, value, reply, index ? { comfort: 1 } : { trust: 1 }))
  const branches = Object.fromEntries(scene.choices.map(([id, , , intro]) => [id, {
    subject: scene.title,
    intro: closer ? `${intro.split(/(?<=[.!?])\s/u)[0]} ${scene.closer}` : intro,
    reactions,
    endings: () => scene.endings.map(([endId, text, value, reply], index) => option(endId, text, value, reply, index ? { comfort: 1 } : { trust: 1, comfort: 1 }, index ? 'light' : 'open')),
  }]))
  return {
    id: `activity-${character.id}-${scene.id}`, title: scene.title,
    steps: [{ label: 'Notice the moment' }, { label: 'Share a perspective' }, { label: 'Finish the moment' }],
    opening, returning: { open: opening, light: opening, strained: opening },
    choices: scene.choices.map(([id, text, value]) => option(id, text, value)), branches,
    finishChoices: () => scene.finishChoices,
    date: character.id === 'jane' ? 'I’d like that. Let’s call our next meal here a date.' : 'I’d like that. Let’s call our next reading break a date.',
  }
}
