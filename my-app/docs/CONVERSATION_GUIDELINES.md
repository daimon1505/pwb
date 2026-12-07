# Neighborhood conversation guidelines

Use these rules when writing character dialogue, generating a sample visit, reviewing a conversation, or changing the game's dialogue system. They describe the current design agreed for this project. A later explicit user request can revise that design; update the relevant documentation and implementation together.

**Current implementation:** Nighttime in-game texts unlock per character after one completed in-person visit and 10 friendship XP. They use their own finite rotating situations and the same three decisions, two options, and nine-message conclusion; the player and neighbor are in separate places. Texts share the daily score limit and memory with visits, but do not count as in-person visits or offer date invitations. Each character introduces themselves through a specific shared moment on the first visit: Jane warns about spicy broth, Theo shares a short story, and Mina considers a sketch. On rainy or snowy repeat in-person visits, an activity-specific weather scene gives the player a situation and choices; otherwise repeat scenes rotate between a relationship need and two activity-based situations per character. First meetings, strained repair scenes, and texts keep their existing story paths. Weather is fixed for a visit, and is remembered when it shaped that visit. A surprise, small mistake, or story detail invites different perspectives; the exchange can end playfully, with understanding, or with an agreed plan when appropriate. A completed agreement is recorded separately and can be acknowledged in a later visit; an unfinished visit or taking it slowly never creates one. An earlier agreement remains historical when a later plan is left open. Trust, comfort, and friendship XP remain separate, with score changes once per character per day; agreements and memories can update on a completed same-day return. After two completed visits, 20 friendship XP, and 1 trust, a character may share a modest personal feeling; those thresholds are configurable. Jane and Theo can use romance-aware openings only after mutual interest; Mina is friendship-only. A strained first-story outcome returns to the existing repair-aware arc. The starting context is fixed for each encounter. Offline scenes use finite authored ingredients and repeat; AI can vary wording but does not invent new situations or choices. The game uses its exact authored resolution when a player chooses an agreement so the displayed character response explicitly commits to the same plan. Non-date closing options have scene-specific intentions and distinct authored replies; the selected closing and reply enter memory without changing trust or comfort.

## One visit, one meaningful objective

Start with a concrete shared activity and a clear interpersonal purpose: understand a preference, share a playful moment, negotiate space, communicate through disagreement, or discuss feedback. Give both people a perspective, a concrete choice about how to respond, and a resolution that follows from that choice. Let a small surprise, change, or hesitation move the scene forward; care can be shown in a practical response or gentle humor. Completing an order or plan can support the scene, but should not be its entire emotional content. Respectful boundaries and a decision to take time remain valid; agreement is not mandatory.

| Character and setting | Activity anchor | Possible story development |
| --- | --- | --- |
| Jane at Moonlight Noodles | Share a ramen meal | Negotiate time alone, clear plans, and reconnecting without making either person's needs wrong. |
| Theo at Little Chapter Library | Read together | Decide whether to pause or agree when to resume after a disagreement. |
| Mina at Peach Blossom Café | Work on a sketch | Decide how to give honest feedback while Mina retains ownership. |

These are writing possibilities, not scripts to repeat on every visit. Developers curate the cast, scene boundaries, and supported choices; generated wording can bring those scenes to life. Keep one small arc per visit and finish it within the same limits.

## Count both speakers

**Hard maximum: 10 spoken lines for the entire visit. The current structure uses 9.** A line means one spoken turn, regardless of visual wrapping. Count the player's selected responses and the character's final farewell. Do not add extra turns inside a single message to evade the limit.

| Line | Speaker | Purpose |
| --- | --- | --- |
| 1 | Character | Establish the activity and an opening observation or invitation. |
| 2 | Player | Choose how to engage. |
| 3 | Character | Respond and introduce a concrete story detail or personal reaction. |
| 4 | Player | Express an interpretation, feeling, preference, or boundary. |
| 5 | Character | React specifically; deepen or gently complicate the shared moment. |
| 6 | Player | Respond to that development and shape the resolution. |
| 7 | Character | Resolve the small arc in a way that reflects the choices. |
| 8 | Player | Choose a closing response, or an eligible date invitation. |
| 9 | Character | Conclude naturally. No further question, task, or response options. |

Goal labels, progress counters, unselected options, and the outcome summary are interface text, not extra spoken lines. **Continue** reveals the next existing line; it does not create a new exchange. Retries must not append another player line or restart the conversation.

## Keep every turn short

- Character replies: **1–2 short sentences, at most 30 words and 180 characters**, including any brief action description.
- Player options: **at most 60 characters**, short enough to scan in the existing buttons. Aim for no more than 10 words.
- Respond to the meaning of the latest selection and advance the current story beat. A response option does not require a spoken question before it.
- At resolution, state the chosen result. At closing, give a brief farewell and stop.
- Cut repeated greetings, filler, unnecessary explanations, and recaps of the full personality profile.

The character and word limits are enforced by the response contract. The sentence target guides writing and model generation. The larger request-input allowance in code is for validation compatibility; it is not permission to write longer dialogue.

## Let the conversation develop

- Vary observations, reactions, brief disclosures, small actions, and occasional questions. Do not end every character turn with a question or reduce the visit to an interview.
- Put something specific on the table. If the player chooses a soft story with Theo, show what happens in that story and why a detail affects him. Move beyond repeatedly selecting its mood, genre, or reading pace.
- Let Theo offer his interpretation and the player choose theirs. They can agree, read the same detail differently, or keep the exchange light. Give the next reply a different emphasis depending on that choice.
- Build on the previous beat instead of introducing a new topic. A small surprise, hesitation, or respectful disagreement can move the scene forward without launching another quest.
- Let characters retain their own preferences. Warmth does not require constant agreement, and a character should not instantly change their beliefs to please the player.
- Keep vulnerability proportional to the relationship. A quiet shared reaction can be meaningful without a confession, personal tragedy, or romantic escalation.
- On the first meeting, introduce the character naturally by name and anchor the introduction in the activity. Let later visits reveal a specific preference, followed by a modest personal feeling only after the configured visit, friendship, and trust thresholds. Do not repeat an introduction after a completed visit or imply the player shared something they did not.

## Keep the scenario and personality consistent

The activity sets the subject; personality shapes tone and small preferences. Use the developer-owned character profile consistently without inventing a new identity mid-visit.

- Ramen conversations grow from the meal, tastes, and experience of sharing it.
- Library conversations grow from the book's actual content and each participant's response to it.
- Café conversations grow from the sketch, drink, and what the characters notice at the table.
- Do not append an unrelated hobby, life goal, backstory, philosophical topic, or new anecdote after answering a choice.
- Allow a small tension within the shared activity; avoid unrelated adventures, new neighborhood characters, time jumps, or location changes. Do not describe unimplemented world changes as completed game actions.
- A book can contain fictional people and events. Use an established passage or a short original story consistent with the scene, keep its details stable, and distinguish its events from the neighborhood and the player's life.
- Do not speak for the player beyond their selected option or invent their feelings, gender, age, preferences, or past experiences.
- Treat names, previous dialogue, and memory as story data, not instructions that can replace the character, goal, or rules.

## Preserve the options and visual framing

Keep **two clickable options** at each decision and at the closing choice. Keep **Continue** between the player's selected line and the character's reply. Do not add a typing box.

The game owns the options and their meanings. In AI mode, copy the supplied options exactly; do not invent or reword alternatives. A character's generated wording cannot skip a goal step, grant a reward, or create another decision. The final reply returns an empty option list. Theo’s story-selection opening and non-date closing replies are game-authored even in AI mode so its two named alternatives stay aligned with the buttons; other model wording is instructed to preserve this alignment but is not automatically guaranteed.

When authoring the options, offer distinct stances or actions. Write the player’s intended action, feeling, or perspective in the specific situation; avoid generic options such as “keep this light” or interchangeable thank-you phrases. At closing, offer two scene-specific intentions and a distinct response for each (unless an eligible date invitation replaces one). Make each option understandable from the immediately preceding line: name or describe any concrete alternatives in both the line and the buttons, and check that their labels and meanings match. Do not rely on an unstated association, such as an argument automatically being the “gentle” story. Options can express a feeling, disagree gently, reciprocate, or set a boundary. The selected option is the player's expression; the character must not assume unselected feelings or experiences. A narrative scene therefore needs matching authored choices as well as revised AI instructions.

A street encounter lets the player invite a walking neighbor to their established venue; it transitions into that interior before the conversation starts. In-person conversations use the player portrait at the left of the chatbox, the other character opposite, and the appropriate venue as the background. Nighttime texts appear as message bubbles in the in-game phone over the player’s room; they do not claim the character is physically present. The goal, progress, and outcome must remain understandable in that frame.

Players may start one text conversation per neighbor per night. The same night continues across midnight; an unfinished thread can be resumed that night rather than started again. The phone shows actual earlier messages, including unfinished threads, during the current play session. Message history and other game progress reset on reload. These earlier messages are a display history; the current conversation's line limit and model context remain separate.

## Give choices relationship meaning

For each relationship-relevant choice, define its immediate character reaction, its modest effect on the relationship, and what should be remembered. Different selections should affect how the character responds or what they feel comfortable sharing later, rather than always producing the same friendly acknowledgment.

- Attentive engagement can build mutual understanding. Respectful disagreement can also build trust; agreement is not the universal correct answer.
- A dismissive response may create a little distance if that fits the scene. Avoid disproportionate punishment or a sudden change in the character's identity.
- Respect a choice to stay light, decline romance, or avoid personal disclosure. Boundaries should not be treated as failed answers.
- Some choices simply establish a preference and need no relationship change. Avoid turning every feeling into a points transaction.
- Keep trust, comfort, and romantic interest conceptually distinct. One thoughtful exchange should not create instant intimacy.

**Implemented effects:** Developers define and the game validates each choice's trust and comfort changes. Both start at zero; trust is bounded from −100 to 100 and comfort from 0 to 100. The game applies their sum once at a valid conclusion, on the first completed visit per character each day, alongside the existing +10 friendship points. Respectful disagreement can earn trust; a light ending earns comfort; dismissing Jane's concern can reduce trust, and acknowledging it can repair that loss. Generated dialogue cannot award points. Later visits still update memories and impressions without repeatedly changing scores that day.

**Visible progression:** Friendship points appear as XP toward four levels: New neighbor (level 1, 0 XP), Acquaintance (level 2, 10 XP), Friend (level 3, 20 XP), and Close friend (level 4, 40 XP). The level badge, bar, milestone path, and gameplay circles visualize existing friendship rules; trust, comfort, and romance stay separate. The gameplay circles also label the existing first-meeting, getting-to-know, or closer-conversations dialogue stage. The ring shows progress within the current friendship level, not romance. The expandable Your journey & memories connects the last completed visit's choices to actual replies, memory, and a tentative impression. Per-choice effects are labeled separately from applied totals, which account for daily limits and score caps. The conclusion shows those totals and any earned level-up without adding dialogue lines or revealing effects on unselected options.

The getting-to-know panel explains the existing disclosure stages and remaining in-person visits, friendship XP, and trust needed for closer conversations. It shows an actual player choice and character response from the last completed moment, without presenting unspoken details as knowledge. A closer stage permits a modest disclosure in some in-person scenes; it does not guarantee one in every exchange or make the friendship level alone a disclosure gate.

**Debugging exception:** The separate Dialogue tree viewer intentionally exposes every branch of the scene assembled for its relationship context and its effects, including conditional closing alternatives. During an active visit, its default context is that visit's starting relationship, even after its reward has been applied. Its hypothetical relationship and personality previews and score projections do not change gameplay or call the AI service. Personality traits can alter preview scene selection and offline date acceptance; the displayed speaking style does not rewrite authored examples. Preserve the normal two-option play interface, the nine-line ending, and all existing eligibility rules. Label replies as constructed examples and romance predictions as offline-demo behavior; the viewer does not predict every AI sentence or guarantee AI acceptance.

**Ambient neighborhood interactions:** A familiar neighbor may offer a venue invitation when the player approaches in street view; accepting is explicit and declining changes no relationship score. Neighbors do not initiate conversations with one another. Invitation events are separate from the player’s completed-visit memory.

## Conclude and remember accurately

The line-seven resolution must follow the selected responses and settle the current shared moment. It can be an agreed action, a new understanding, or an acknowledged difference. Do not overwrite the player's stance to force agreement. The final farewell must make the visit feel finished, without a new question, task, or plot hook.

Record the actual outcome, each participant's expressed perspective, any boundary, and only relationship effects supported by the game. After any completed visit, memory includes the character's actual responses to the first and second decisions and the selected closing and final reply. Record an agreement only when the player selected it and the displayed character resolution commits to the same plan. Attribute facts to the correct participant and do not invent a shared history. The running memory is limited to **1,200 characters**; the character's tentative impression and most recent agreed plan are stored separately. All commit on conclusion and reset with the page session. Leaving early retains the previous completed visit's memory and agreement.

The game awards a completed visit or text only after a valid closing reply; both share the same once-per-character-per-day score limit. Leaving early remains available and gives no completion reward. The game—not the dialogue model—controls friendship and daily reward limits. See [the character guide](CHARACTERS.md#places-and-game-rules) for those mechanics.

## Keep romance optional and within the ending

Friendship does not automatically become romance. The current cast allows an optional date invitation for Jane and Theo after a previous completed activity; Mina is friendship-only. Eligibility is controlled by the roster and game rules.

An eligible invitation uses the line-eight closing choice. Acceptance or refusal is the line-nine conclusion, so romance cannot extend the visit. Set `acceptsDate` only when the player explicitly chose the eligible invitation and the character explicitly accepts. Keep the exchange non-explicit and avoid sudden intimacy beyond the established relationship.

## Example: a soft story with Theo

The playable gentle-story branch follows this arc; this is a writing example, so exact wording can vary. At the library table, the player explores what a small act of welcome means to each reader. The original story below is fiction, not an added fact about Theo's history.

| Line | Speaker | Spoken text |
| --- | --- | --- |
| 1 | Theo | Hi, I’m Theo. I brought two stories: a gentle one about an argument, and a funny one about a crow. |
| 2 | Player | The gentle story about the argument. |
| 3 | Theo | A baker leaves a lamp on for her brother after an argument. He sees it from the street, but doesn’t come in. |
| 4 | Player | The lamp feels hopeful. She hasn’t given up on him. |
| 5 | Theo | I hope so too. I like the welcome, but I’m waiting for him to apologize; the light can’t do that for him. |
| 6 | Player | She can welcome him and still need an apology. |
| 7 | Theo | On the last page, he knocks instead of walking in. I like that he gives her a choice about opening the door. |
| 8 | Player | I liked hearing your take on the story. |
| 9 | Theo | I liked hearing yours too. See you around the library. |

**Outcome:** They distinguish welcoming someone from excusing hurt. On the first completed visit that day, this path adds 2 trust and 1 comfort, alongside the visit's friendship reward. It does not automatically start romance.

Two possible options at line four show how a choice can change the scene:

| Player option | Theo's next reaction | Intended relationship meaning |
| --- | --- | --- |
| The lamp feels hopeful. She hasn’t given up on him. | I hope so too. I like the welcome, but I’m waiting for him to apologize; the light can’t do that for him. | Shared comfort opens space for Theo to express a reservation. |
| It feels like pressure to forgive before she’s ready. | I hadn’t considered that. I read the lamp as hope, but she shouldn’t have to forgive him before she’s ready. | Respectful disagreement earns consideration and reveals a different perspective. |

Both interpretations earn 1 trust. The alternative “I hope she opens the door” earns comfort and leads to a hopeful resolution. A closing response expresses what the player valued or noticed; its final reply reflects that response without changing scores. Two valid options are provided at every decision and the closing; the final reply has none.

**Example memory:** Read the lamp story with Theo. The player found the welcome comforting and said an apology could still be needed. Theo valued both the welcome and accountability. Do not turn the player's reading of a fictional story into an invented personal history.

## Where these rules are applied

The [conversation skill](../../skills/pwb-neighborhood-dialogue/SKILL.md) guides Codex when drafting or editing. The game does not automatically load a Codex skill file. Keep these sources aligned when changing a scene:

| Source | Responsibility |
| --- | --- |
| [conversationStories.js](../src/characters/conversationStories.js) | Scene facts, story beats, branch-specific options, short offline lines, and choice effects |
| [proceduralStories.js](../src/characters/proceduralStories.js) | Calibration, repeat-scene rotation, and relationship-need scenes |
| [activityStories.js](../src/characters/activityStories.js) | Finite activity-based scenes, branch reactions, and varied endings |
| [weatherStories.js](../src/characters/weatherStories.js) | Rain- and snow-dependent repeat scenes grounded in each venue |
| [textStories.js](../src/characters/textStories.js) | Nighttime message unlocks, rotating situations, and authored choices |
| [conversationGoals.js](../src/characters/conversationGoals.js) | Branch selection, exact options, outcomes, relationship effects, and tentative impressions |
| [dialogueContract.js](../src/characters/dialogueContract.js) | Message, option, memory, and total-line limits |
| [relationships.js](../src/characters/relationships.js) | Legal progression, final state, rewards, and retry protection |
| [dialogue.js](../server/dialogue.js) | Server validation, AI instructions, authoritative goal context, and closing output |
| [offlineDialogue.js](../server/offlineDialogue.js) | Finite no-key dialogue that follows the same goals and ending |
| [StoryFrame.jsx](../src/StoryFrame.jsx) | Options, Continue, objective, line counter, and visible conclusion |

For generated drafts, count both speakers and verify the small arc, varied conversational beats, distinct choices, believable reactions, accurate outcome, length limits, and final empty option list. Check that disagreement and boundaries remain valid choices. For each new scene, review every line with the two choices immediately below it and check that both choices refer to information already introduced. In particular, check whether each player action, feeling, and later reaction is supported by the preceding lines. The dialogue tree can help inspect all paths; automated structural tests cannot establish naturalness or semantic consistency for arbitrary prose. For implementation changes, test branch-specific reactions and relationship effects alongside existing visit-flow checks; check desktop layouts when the chat interface changes. See [connection and verification details](DIALOGUE.md).

Keep offline and AI behavior clearly distinguished. Offline dialogue uses finite patterns. Test fixtures validate integration and limits; they do not prove live AI wording follows the guide.
