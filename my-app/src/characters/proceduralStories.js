import { activityStoryCount, createActivityStory } from './activityStories.js'

// Developer-tunable pacing. Scenes are assembled from finite, written parts.
export const storyCalibration = Object.freeze({ repeatWindow: null, allowRomanticFraming: true, closerVisits: 2, closerFriendship: 20, closerTrust: 1 })

// By default all authored activities enter the rotation; a positive limit can
// intentionally restrict it without changing the scene definitions.
export function repeatPoolSize(activityCount, limit = storyCalibration.repeatWindow) {
  const available = 1 + Math.max(0, Math.floor(activityCount))
  return Number.isFinite(limit) && limit > 0 ? Math.min(available, Math.max(1, Math.floor(limit))) : available
}

export function relationshipStage(bond = {}) {
  if (!(bond.visits > 0)) return 'introduction'
  return bond.visits >= storyCalibration.closerVisits && bond.friendship >= storyCalibration.closerFriendship && bond.trust >= storyCalibration.closerTrust ? 'closer' : 'getting-to-know'
}

// An agreement is written only when the player chooses to try it. IDs are
// bounded per character so returning dialogue cannot invent a shared promise.
const agreements = {
  jane: {
    checkin: { confirm: 'Let’s check in before reconnecting.', summary: 'Give space and check in before reconnecting.', followUp: 'Earlier, we agreed to check in after taking space.' },
    plans: { confirm: 'Let’s make room for both our plans.', summary: 'Leave room for both people’s plans.', followUp: 'Earlier, we agreed to leave room for both our plans.' },
  },
  theo: {
    pause: { confirm: 'Let’s pause when we need time.', summary: 'Allow a pause when a disagreement needs time.', followUp: 'Earlier, we agreed to allow a pause during disagreements.' },
    return: { confirm: 'Let’s say when we can come back to it.', summary: 'Say when to return to a difficult conversation.', followUp: 'Earlier, we agreed to say when to resume a disagreement.' },
  },
  mina: {
    ask: { confirm: 'I’ll ask before suggesting a change.', summary: 'Ask before offering changes to the sketch.', followUp: 'Earlier, we agreed to ask before suggesting changes.' },
    signal: { confirm: 'I’ll wait until you ask for ideas.', summary: 'Let Mina say when feedback is welcome.', followUp: 'Earlier, we agreed I could say when I wanted feedback.' },
  },
}
export function agreementFor(character, id) {
  const options = agreements[character.id]
  return options && Object.hasOwn(options, id) ? options[id] : null
}

const situations = {
  jane: {
    title: 'Make room for space and connection',
    openings: [
      'Over ramen, I realized I need an evening alone. I worry changing plans might sound like rejection.',
      'When I need to change plans, I go quiet. I don’t want you to feel left guessing.',
      'I care about our time together, and I’m still learning to ask for space.',
    ],
    romanticOpenings: [
      'Over ramen, I realize I need an evening alone. Being close to you matters, and so does being honest about that.',
      'I care about our time together, and I want to be honest when plans need to change.',
      'Being close matters to me. I’m still learning how to ask for space, too.',
    ],
    closer: 'I’ve waited too long to say that before, and I don’t want to do it again.',
    choices: [
      { id: 'space', text: 'You can tell me when you need space.', value: 'offered room for Jane to ask for space', reply: 'That helps. I want to say it before I go quiet, not leave you wondering.', effects: { trust: 1 } },
      { id: 'clarity', text: 'I value knowing where our plans stand.', value: 'asked for clarity about plans', reply: 'That’s fair. I need space sometimes, and I don’t want to leave you guessing.', effects: { comfort: 1 } },
    ],
    responses: [
      { id: 'checkin', text: 'A brief check-in would help me.', value: 'asked for a check-in before reconnecting', reply: 'I can send a short note and check when we can reconnect. That leaves room for both of us.', effects: { trust: 1 } },
      { id: 'plans', text: 'I need room for my own plans too.', value: 'asked to make room for both people’s plans', reply: 'Yes. I can ask for time alone, and you can make your own plans without waiting for me.', effects: { comfort: 1 } },
    ],
    endings: {
      checkin: 'Then we’ll try a short check-in after a pause. We can adjust if either of us needs something different.',
      plans: 'Then we’ll leave room for both our plans. I’m glad neither of us has to put life on hold.',
    },
    slowChoice: 'I need more time before making a plan.',
    slow: 'We can leave the plan open for now. I’ll give us both time to think about what feels comfortable.',
    finishChoices: [
      { text: 'I’m glad you told me what you need.', reply: 'I’m glad I told you too. See you around.' },
      { text: 'I’ll give you time to think, too.', reply: 'I appreciate that. See you around.' },
    ],
    date: 'I’d like that. Let’s call our next meal here a date.',
  },
  theo: {
    title: 'Find a way through disagreement',
    openings: [
      'That passage made me pause. When we read a story differently, my silence can sound like I don’t care.',
      'I like reading with you, but I need a moment to think when we see a passage differently.',
      'I worry my silence during a disagreement can sound like I’m shutting someone out.',
    ],
    romanticOpenings: [
      'That passage made me pause. I care about us, and I don’t want my silence when we disagree to shut you out.',
      'Being close to you matters to me. Sometimes I need a moment to find the words when we disagree.',
      'I want us to understand each other, even when I need some quiet before I can answer.',
    ],
    closer: 'I’ve hidden behind silence when I was worried about saying the wrong thing.',
    choices: [
      { id: 'pause', text: 'We can pause when you need time.', value: 'offered Theo time to think', reply: 'I’d appreciate that. I also want to come back and tell you what I’m thinking.', effects: { trust: 1 } },
      { id: 'voice', text: 'I’d like to hear what you think.', value: 'asked Theo to share his perspective', reply: 'I want that too. A little time helps me find the words without leaving you out.', effects: { comfort: 1 } },
    ],
    responses: [
      { id: 'pause', text: 'A short pause works for me.', value: 'welcomed a pause during disagreement', reply: 'Thank you. I can take a breath, then share my reading without expecting us to agree.', effects: { comfort: 1 } },
      { id: 'return', text: 'Let’s say when we can return to it.', value: 'asked to agree when to resume the discussion', reply: 'That’s fair. I can say when I’m ready to return instead of leaving the conversation hanging.', effects: { trust: 1 } },
    ],
    endings: {
      pause: 'Then a pause is okay when we need it. We can come back with different readings and still listen.',
      return: 'Then we’ll say when we can return. I like that neither of us has to guess what the silence means.',
    },
    slowChoice: 'Let’s leave the plan open for now.',
    slow: 'We don’t need a rule today. I’ll give us time to think, and we can leave the page here.',
    finishChoices: [
      { text: 'I’m glad you shared your thoughts.', reply: 'I’m glad I did. See you at the library.' },
      { text: 'We can pick up the book another time.', reply: 'I’d like that. See you around.' },
    ],
    date: 'I’d like that. Let’s call our next reading break a date.',
  },
  mina: {
    title: 'Make feedback feel welcome',
    openings: [
      'Looking at this sketch, I want your view, but I get protective when suggestions feel like decisions for me.',
      'I’m still working on this sketch. I like hearing ideas, but I need to choose what stays on the page.',
      'Showing an unfinished drawing feels vulnerable. I want your honest view without giving up ownership.',
    ],
    closer: 'I’ve been nervous to share unfinished work, even when I want someone’s perspective.',
    choices: [
      { id: 'permission', text: 'I can ask before suggesting changes.', value: 'offered to ask before suggesting changes', reply: 'I’d appreciate that. It would help me hear your ideas without feeling pushed.', effects: { trust: 1 } },
      { id: 'honesty', text: 'I’d still like to share what I notice.', value: 'asked to share an honest perspective', reply: 'I want your honest view too. I just need room to decide what I do with it.', effects: { comfort: 1 } },
    ],
    responses: [
      { id: 'ask', text: 'Would asking before suggestions help?', value: 'asked Mina whether to ask before suggesting a change', reply: 'Yes. It helps me hear ideas without feeling pushed to change the sketch.', effects: { trust: 1 } },
      { id: 'signal', text: 'You can tell me when advice is welcome.', value: 'invited Mina to say when feedback is welcome', reply: 'I can do that. I’ll say whether I want suggestions or just want to show you the page.', effects: { comfort: 1 } },
    ],
    endings: {
      ask: 'Then we’ll ask before changing the page. I can hear your perspective and still decide what to draw.',
      signal: 'Then I’ll say when I want ideas. That makes sharing the page feel a little easier.',
    },
    slowChoice: 'Let’s leave the feedback plan open.',
    slow: 'We can leave the sketch as it is. I’m happy to take our time figuring out feedback.',
    finishChoices: [
      { text: 'I’m glad you showed me your sketch.', reply: 'I’m glad I did. See you at the café.' },
      { text: 'I’ll leave you to your drawing.', reply: 'Thanks. See you around.' },
    ],
  },
}

const option = (id, text, value, reply, effects = {}, approach = 'open', agreement = '') => ({ id, text, value, reply, effects, approach, agreement })

export function createProceduralStory(character, bond = {}) {
  const scene = situations[character.id]
  if (!scene) return null
  const count = Math.max(1, Math.floor(bond.visits || 1))
  const window = repeatPoolSize(activityStoryCount(character))
  const offset = [...character.persona.traits.join('')].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % window
  const index = (count - 1 + offset) % window
  const previousAgreement = agreementFor(character, bond.lastAgreement)
  const closer = relationshipStage(bond) === 'closer'
  if (index > 0) return createActivityStory(character, { ...bond, romantic: storyCalibration.allowRomanticFraming && bond.romantic }, index, closer)
  const romantic = storyCalibration.allowRomanticFraming && character.romance && bond.romantic
  const opening = previousAgreement ? `${previousAgreement.followUp} ${scene.openings[0]}` : romantic ? scene.romanticOpenings[0] : scene.openings[0]
  const branches = Object.fromEntries(scene.choices.map((first) => [first.id, {
    subject: scene.title,
    intro: closer ? `${first.reply.split(/(?<=[.!?])\s/u)[0]} ${scene.closer}` : first.reply,
    reactions: scene.responses.map(({ id, text, value, reply, effects }) => option(id, text, value, reply, effects)),
    endings: (reaction) => [
      option('agree', agreementFor(character, reaction.id).confirm, `agreed to ${agreementFor(character, reaction.id).summary.replace(/^./, (letter) => letter.toLowerCase()).replace(/\.$/, '')}`, scene.endings[reaction.id], { trust: 1, comfort: 1 }, 'open', reaction.id),
      option('slow', scene.slowChoice, 'preferred to leave the plan open for now', scene.slow, { comfort: 1 }, 'light'),
    ],
  }]))
  return {
    id: `relationship-${character.id}-${index}`, title: scene.title,
    steps: [{ label: 'Recognize a need' }, { label: 'Share your needs' }, { label: 'Find a way forward' }],
    opening, returning: { open: opening, light: opening, strained: opening },
    choices: scene.choices.map(({ id, text, value, effects }) => option(id, text, value, undefined, effects)),
    branches,
    finishChoices: () => scene.finishChoices,
    date: scene.date,
  }
}
