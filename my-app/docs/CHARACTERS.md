# Developer guide: characters and encounters

Players choose their own name and appearance. Developers own the cast, personalities, venues, and schedules; there is no public cast editor or write endpoint.

Follow [the conversation guidelines](CONVERSATION_GUIDELINES.md) when writing dialogue or changing an activity's goals, choices, or ending.

## Curate a personality

Edit `src/characters/roster.js`. Stable IDs connect the character to their avatar, venue, memory, and relationships. Starter characters are adults. Each entry has appearance fields, `venueId`, `available` times, `romance`, an activity title/invitation, and `personaOverrides`.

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
| `src/StoryFrame.jsx` | Options-only dialogue, Continue, history, retry, and return controls |
| `src/EncounterCanvas.jsx`, `src/characters/activityScene.js` | Seated characters, indoor settings, and table props |
| `tests/relationships.test.js`, `tests/dialogue.test.js` | Persona, conversation, provider, and relationship checks |

Paths are relative to `my-app/`.

## Places and game rules

- Each character has a distinct venue. Shared definitions connect the storefront, meeting marker, click target, card, and interior. New venues need matching neighborhood and interior geometry.
- A nonempty name (up to 32 characters) and available neighbor are required. Player appearance does not restrict friendship or romance. Gender input is not used.
- Activities open from the neighborhood and replace the preview with a seated indoor scene. The player portrait overlaps the bottom-left dialogue frame; props stay on the table. These are composed scenes, not walkable interiors.
- Both right-side tabs preserve their state. World controls and calendar pause while a conversation is open; weather keeps its independent clock.
- Select an option, then Continue to the reply. Each visit has three decisions and a closing exchange: one opening plus four player–character pairs, nine spoken lines total. A hard ten-line limit applies in the reducer and server. Closing leaves no further options, shows the chosen outcome, and records the visit. Leaving early retains only the previous completed visit’s memory and awards no visit or relationship effects.
- A completed visit adds 10 friendship points once per simulated day, capped at 100: acquaintance at 10, friend at 20, close friend at 40. Choices also change trust (−100…100) and comfort (0…100), both starting at zero. Respectful disagreement can grow trust, a light ending grows comfort, and dismissal can leave distance. Scores apply once per day at a valid closing; further visits update memories and impressions without extra points.
- Eligible characters offer an optional date invitation after at least one completed activity. The invitation appears as an eligible closing option, so acceptance or refusal concludes the visit within the same line limit. Mutual interest requires both explicit player choice and acceptance. Mina is friendship-only.
- The recent transcript, compact memory, and a separate tentative impression keep context bounded. The last approach informs the next opening; it is not a permanent label for the player. Social state resets on reload and is not saved to Firebase. The roster seed keeps character personalities stable.

Run `npm test` after changing these rules, then review live conversations after connecting a key. A future server-backed cast editor must enforce developer authorization; hiding an editing button is not access control.
