# Developer guide: characters and encounters

The first character system uses authored dialogue and deterministic relationship rules. It does not call an AI service or require a model API key. Players can choose their own name and appearance, but cannot create, delete, or edit the cast. Roster changes are source-code changes shipped by a developer; there is no public character editor or write endpoint.

## Where to edit

- `src/characters/roster.js`: cast, descriptions, pronouns, ages, colors, venue IDs, available times, activities, and dialogue.
- `src/characters/venues.js`: shared place names, building coordinates, meeting labels, interior types, and settings.
- `src/characters/relationships.js`: player validation, dialogue transitions, daily completion limits, friendship, and opt-in romantic interest.
- `src/characters/model.js`: shared cube-built figures, hairstyles, clothing, props, and walking animation.
- `src/characters/appearance.js`: supported player appearance choices.
- `src/characters/scene.js`: building meeting markers, player avatar, schedule indicators, and cleanup.
- `src/CharacterPortrait.jsx`: live 3D previews using the same models as the world, with full-body and transparent bust framing.
- `src/streetView.js`: player movement and third-person follow camera after character creation.
- `src/RoleplayPanel.jsx` and `src/RoleplayPanel.css`: player setup, encounter cards, and relationship display.
- `src/StoryFrame.jsx` and `src/StoryFrame.css`: dialogue frames, speaker turns, choices, transcript, and return controls inside the main game frame.
- `src/EncounterCanvas.jsx` and `src/characters/activityScene.js`: three indoor settings, a seated neighbor, table props, and subtle speaking/steam animation.
- `tests/relationships.test.js`: all dialogue branches, invalid actions, daily limits, independent relationships, and romance rules.

Paths in this guide are relative to `my-app/`.

## Curating the cast

Add or edit entries in the exported `characters` array. Keep IDs unique and stable. Each character has:

| Field | Meaning |
| --- | --- |
| `id`, `name`, `description` | Stable identifier and player-facing identity |
| `age`, `pronouns`, `color`, `skinColor`, `hairColor`, `pantsColor` | Cast metadata and colors; the starter cast are adults |
| `hairStyle`, `jacket` | Hair: `short`, `bob`, or `long`; optional jacket lapels. Props are placed on activity tables, not attached to the cast. |
| `venueId` | Key in `venues.js`: `noodles`, `library`, or `cafe`. The exported roster derives `location`, `activity.scene`, and `activity.setting` from that venue. |
| `available` | Any of `Dawn`, `Day`, `Dusk`, `Night`; controls meeting-marker brightness and encounter eligibility |
| `romance` | Whether this character offers the optional date invitation after a previous completed visit |
| `activity` | One repeatable activity per character in this first version; its venue supplies the interior scene and setting |

Activities include a stable `id`, title, invitation, memory, first greeting, returning greeting, dialogue nodes, friendship goodbye, and a romantic reply when enabled. `{name}` is replaced with the player's name and rendered as plain text.

The entry node is `start`. Its greeting comes from `greeting` or `returning`. Other nodes supply `text`. A choice has a unique `id` within its node, `text`, and `next`, which must name an existing node. A final node has `ending: true`; the relationship system supplies the friendship and eligible romance choices. Every branch must reach an ending. Run `npm test` after editing the cast; it traverses every branch and rejects missing destinations or loops.

Assign each starter character a distinct venue. The neighborhood uses the same venue coordinates and name to build its storefront, rooftop meeting marker, and click target. A building click resolves its venue to the character and uses the same encounter rules as their card. Check markers and building clicks in overview and street view. The character card in the right-side **Characters & story** tab is the keyboard-accessible alternative. Schedules indicate availability at a fixed venue; the cast does not walk around outside. Adding a venue requires a corresponding interior scene and neighborhood details.

## Rules and boundaries

- The player appears in the neighborhood and bedroom, with a portrait and appearance controls. Street view follows their visible avatar; WASD/arrows and on-screen controls move it within the road boundaries. Camera clearance lifts the view over nearby roofs. Position survives view changes during the visit.
- A trimmed, nonempty player name (up to 32 characters) is required. The profile contains only name and appearance; legacy gender input is ignored. Appearance does not restrict friendship or romance.
- An activity can start from the neighborhood view, while its character is available, and while no other encounter is open. It then replaces the preview with the corresponding indoor scene.
- Both right-side tabs stay mounted when hidden, preserving edits and expanded controls. Only the world controls become inert during a conversation, so the player can still switch tabs and review relationships. The world calendar pauses while the story frame is open, including the closing line. World controls are inactive until the player returns. Weather keeps its independent clocks. Dialogue alternates between a chosen player line and the next NPC line using Continue; history never reveals unread lines.
- Finishing adds 10 friendship points, capped at 100: acquaintance at 10, friend at 20, close friend at 40.
- Each character rewards one completed activity per absolute simulated day, including across season changes. A player may still meet other characters that day. Use the existing day-skip controls to revisit sooner.
- Leaving early adds no points and permits trying again. Duplicate or invalid choices cannot award additional progress.
- The optional date invitation appears for romance-enabled characters after at least one previous completed activity. Choosing it receives an authored affirmative response and marks mutual interest. Friendship-only choices never enable romance, regardless of score or appearance. This is not yet a full dating or relationship simulation.
- Activities use composed interiors in the main preview: a ramen booth, library reading table, or café window table. They are not freely walkable rooms. The neighbor sits opposite the player, and props rest on the table; the player's portrait overlaps the left side of the bottom dialogue box. Both use the shared character model, including the player’s chosen appearance. The neighbor gently moves while speaking, and ramen has rising steam; reduced-motion preferences disable these motions.
- An encounter records a short transcript and each relationship keeps its most recent activity memory. All social state belongs to the current page session, survives switching views, and resets on reload. It is not saved to Firebase or shared between browsers.

Future curation can add multiple activities, relationship-dependent dialogue, and more detailed schedules behind the same developer-owned roster. If a server-backed editor is added later, enforce developer authorization on the server; hiding a player-facing button is not access control.
