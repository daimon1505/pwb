# Developer guide: characters and encounters

Players choose their own name and appearance. Developers own the cast, personalities, venues, and schedules; there is no public cast editor or write endpoint.

Follow [the conversation guidelines](CONVERSATION_GUIDELINES.md) when writing dialogue or changing an activity's goals, choices, or ending.

## First visit and navigation

**How to play**, below the main panel tabs, opens a six-part tutorial: setting up the player character, relationships, housing, day/night, debugging tools, and optional weather. It appears automatically until dismissed; only that dismissal is remembered in browser storage. Each chapter links to its relevant tab or control section. Weather, graphics controls, and advanced time settings start collapsed to keep the main activities easy to find.

**World building → Day & night** shows a readable clock, current day phase, and available neighbors. Pause/Resume controls the calendar; **Next daytime** jumps forward to noon and **Next nighttime** to 9 PM, advancing the day when necessary. **Time speed & skip days** holds faster speeds and day skipping. Seasons have their own section. The tutorial pauses the calendar without resetting the chosen speed or manual pause; weather still uses its independent controls. These controls do not change the existing once-per-character-per-day relationship rules.

The **Your next step** card guides character creation, finding available neighbors, returning outside, and choosing a time of day. It updates with the simulated day and daily visit status, and acknowledges the actual reward or an early departure after a visit. Suggestions are optional and do not grant rewards, create quests, or change conversation rules. In a scene, the card gives general interaction guidance; the existing dialogue frame presents the actual ending and relationship changes.

**Sound effects**, beneath the game tabs, lets players mute effects, adjust volume, and preview a tone. Short synthesized sounds mark navigation, dialogue choices, and the revealed conclusion; they use no external audio files. The browser starts audio only after an interaction, and the preference is kept on the device. Text and visual cues continue to communicate all gameplay information when sound is off.

## Curate a personality

Edit `src/characters/roster.js`. Stable IDs connect the character to their avatar, venue, memory, and relationships. Starter characters are adults. Each entry has appearance fields, `venueId`, `available` times, `romance`, an activity title/invitation, and `personaOverrides`.

Available neighbors choose destinations and travel along connected street segments driven by the game clock; their character cards show their current area. Each choice uses a bounded score based on a usual destination, weather, personality, the latest strained player interaction, and repeatable variation. The **Around the neighborhood** panel explains current plans and recent events. Players can still invite a neighbor to their established venue; that transition opens the matching interior. The neighbor's independent plans stay on outdoor streets and do not enter buildings. The graph, scoring, and memories are in `src/characters/neighborLife.js`; the model pauses with the game clock. Large time skips do not simulate skipped movement, and all agent state resets on reload.

In street view, entering the proximity of a neighbor you have visited can prompt that neighbor to invite you to their venue if trust is nonnegative. The player explicitly accepts or declines; an offer occurs at most once per neighbor per game day and does not automatically change scores. The offer and response are recorded in the neighbor's session-only activity memories, separate from the completed-visit conversation memory.

Characters introduce themselves during the first visit. On repeat in-person visits, rain or snow selects an activity-specific scene in `src/characters/weatherStories.js`; otherwise visits rotate between a relationship-need scene in `src/characters/proceduralStories.js` and two activity-based scenes in `src/characters/activityStories.js` per character. Strained first-story outcomes use the repair-aware arc, and texts use their own scenes. Small surprises at the ramen shop, library, or café lead to distinct perspectives and playful or reflective endings. Relationship-need scenes can end with a concrete plan or leave it open. A completed agreement is recorded and can be acknowledged in a later relevant scene; taking things slowly creates no new agreement and preserves any earlier one as history. Memory records actual first- and second-decision responses after any completed visit. A modest deeper disclosure requires two completed visits, 20 friendship XP, and 1 trust. The visit count and traits select among the currently authored situations; mutual interest enables romantic openings for Jane or Theo. New activity entries automatically join the rotation by default; in `storyCalibration`, developers can limit that rotation and adjust romantic framing and disclosure thresholds. Scenes remain finite and repeat; AI can vary wording, but the game supplies choices and exact agreed-plan resolutions.

`src/characters/personas.js` generates a reproducible random profile for each ID: traits, speaking style, flaw, interests, background, quirk, and goal. Change `CAST_SEED` to regenerate the cast. To curate a specific character, override any of those fields:

```js
personaOverrides: {
  traits: ['observant', 'reserved', 'quietly playful'],
  voice: 'Short, thoughtful sentences with dry humor; opens up gradually.',
  interests: ['mystery novels', 'balcony gardening'],
  goal: 'Start a small neighborhood book club.',
},
```

Omitted fields keep their generated values. Keep overrides coherent with each other and the character's activity. Edit profiles in code, then restart the local server so its roster matches the browser. AI writes the character’s lines around developer-defined story beats. Edit `src/characters/conversationStories.js` to curate each arc, its two-option branches, reactions, and trust/comfort effects. `src/characters/conversationGoals.js` selects branches and derives outcomes and tentative impressions. `server/conversationScenarios.js` sets the scene boundaries; `server/offlineDialogue.js` supplies finite no-key dialogue. Personality affects delivery; the activity limits the subject. See [generated conversations](DIALOGUE.md) for the OpenAI key setup, architecture, limits, and live review checklist.

## Where to edit

| File | Purpose |
| --- | --- |
| `src/characters/roster.js`, `personas.js` | Identities, seeded characterization, developer overrides |
| `src/characters/venues.js` | Building coordinates, names, meeting labels, and interior settings |
| `server/dialogue.js`, `middleware.js` | Server prompt, provider connection, validation, and request limits |
| `src/characters/dialogueContract.js` | Shared output schema and ten-line visit limit |
| `src/characters/conversationStories.js`, `conversationGoals.js` | Story beats, branch choices, endings, outcomes, and relationship effects |
| `src/characters/relationships.js` | Profile validation, asynchronous turns, memory, rewards, and opt-in romance |
| `src/characters/model.js`, `appearance.js` | Shared cube-built figures and supported player looks |
| `src/characters/scene.js`, `src/streetView.js` | Meeting markers, schedules, visible player, movement, and follow camera |
| `src/CharacterPortrait.jsx` | Full-body previews and transparent bust portraits |
| `src/RoleplayPanel.jsx` | Character setup, cards, generated personality summaries, and relationship display |
| `src/RelationshipJourney.jsx` | Visible relationship process, friendship milestones, current scores, optional romance, and last-visit choice breakdown |
| `src/DialogueTree.jsx`, `src/characters/dialogueTree.js` | Read-only tree of every authored choice, debug layers, hypothetical relationship context, closing gates, and outcome projections |
| `src/StoryFrame.jsx` | Options-only dialogue, Continue, history, retry, and return controls |
| `src/EncounterCanvas.jsx`, `src/characters/activityScene.js` | Seated characters, indoor settings, and table props |
| `tests/relationships.test.js`, `tests/dialogue.test.js` | Persona, conversation, provider, and relationship checks |

Paths are relative to `my-app/`.

## Places and game rules

- Each character has a distinct venue. Shared definitions connect the storefront, meeting marker, click target, card, and interior. New venues need matching neighborhood and interior geometry.
- A nonempty name (up to 32 characters) and available neighbor are required. Player appearance does not restrict friendship or romance. Gender input is not used.
- Activities open from the neighborhood and replace the preview with a seated indoor scene. The player portrait overlaps the bottom-left dialogue frame; props stay on the table. These are composed scenes, not walkable interiors.
- The right-side panels preserve their game state. World controls and calendar pause while a conversation is open or the dialogue tree is being inspected; weather keeps its independent clock.
- Select an option, then Continue to the reply. Each visit has three decisions and a closing exchange: one opening plus four player–character pairs, nine spoken lines total. A hard ten-line limit applies in the reducer and server. Closing leaves no further options, shows the chosen outcome, and records the visit. Leaving early retains only the previous completed visit’s memory and awards no visit or relationship effects.
- The first completed visit or text adds 10 friendship points once per simulated day, capped at 100: acquaintance at 10, friend at 20, close friend at 40. Choices also change trust (−100…100) and comfort (0…100), both starting at zero. Respectful disagreement can grow trust, a light ending grows comfort, and dismissal can leave distance. Scores apply once per day at a valid closing; further visits update memories and impressions without extra points.
- In **Characters & story**, friendship has four visible levels: **1 · New neighbor** (0 XP), **2 · Acquaintance** (10 XP), **3 · Friend** (20 XP), and **4 · Close friend** (40 XP). XP is the existing friendship score, not an extra currency. The level badge, progress bar, and four-step path show progress within the current level; level 4 displays a full bar and highest-level message while friendship can still reach 100 XP. Trust and comfort remain separate, choice-dependent scores. A completed visit shows a level-up banner only when it crosses a threshold.
- Expand **Your journey & memories** for the levels, daily rules, optional romance path, and last completed visit. **Choices that shaped it** pairs each selected response with the actual character reply and its authored effect; the summary shows applied totals after daily limits and score caps. Only the latest completed visit is retained; leaving early preserves that record. **How relationships grow** explains Meet → Choose → Conclude → Remember. Level visuals respect reduced-motion preferences.
- Eligible characters offer an optional date invitation after at least one completed activity. The invitation appears as an eligible closing option, so acceptance or refusal concludes the visit within the same line limit. Mutual interest requires both explicit player choice and acceptance. Mina is friendship-only.
- The recent transcript, compact memory, and a separate tentative impression keep context bounded. The last approach informs the next opening; it is not a permanent label for the player. Social state resets on reload and is not saved to Firebase. The roster seed keeps character personalities stable.

## Inspect dialogue branches

Open **Dialogue tree** in the panel tabs, or the **Game panel** dropdown on small screens. The main frame shows all eight paths for the selected character's current assembled scene. Toggle replies, relationship effects, or memories; click any choice or use the complete-path selector to inspect its consequences. The played route is marked when the selected character has an active encounter. The default preview uses that visit's original relationship context until the encounter is closed.

The inspector separates per-choice effects from totals applied at a valid goodbye. It uses the same score projection as gameplay, including daily rewards, caps, and friendship levels. **Starting relationship → What-if preview** changes only the preview: XP, trust, comfort, today's reward status, mutual interest, and previous impression. The game clock pauses while inspecting; the active conversation stays mounted so returning preserves its visible turn.

**Personality sandbox** lets you select an existing temperament preset and toggle individual traits for the selected neighbor. It rebuilds the preview tree with a temporary copy: traits can affect repeat-scene rotation and the offline date-acceptance rule. The displayed voice describes what would guide optional AI wording; the debugger uses authored examples, makes no AI calls, and does not rewrite those examples to match a style. Reset restores the original profile; switching neighbors also clears the temporary edits. The actual roster, live encounters, and relationship scores are never changed. This is a visible debugging tool, not a protected developer-only editor or a player customization feature.

All closing alternatives are shown with their availability conditions. The current context still permits only two in actual play. Date eligibility uses the relationship before the visit; a newly earned level cannot unlock a date during that same visit. Offline acceptance is evaluated with the same rule as the demo. AI acceptance and exact wording can differ, so the viewer does not claim to enumerate all possible model-generated sentences. No AI calls or game-state edits occur from inspecting the tree. This debugging view is accessible in the prototype, not a protected developer editor.

Run `npm test` after changing these rules, then review live conversations after connecting a key. A future server-backed cast editor must enforce developer authorization; hiding an editing button is not access control.

At home at night, the in-game phone unlocks a character after one completed in-person visit (10 friendship XP). Texts use short authored choices, update shared memory, and share the same once-per-character-per-day reward limit as visits. Two finite message situations per character rotate by completed text count. The player and character are in separate places. Texts do not count as in-person visits or offer a date invitation.
