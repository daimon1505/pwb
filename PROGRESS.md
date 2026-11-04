# Development progress

Last updated: November 4, 2026

## Small story arcs and relationship choices

- **Problem:** Three activity questions gave visits an ending, but made them feel like checklists. Choosing a gentle story never reached the story itself or what it meant to either reader.
- **Revision:** Theo now discusses a gentle lamp story or a funny crow story; Jane makes room for different tastes and can react to dismissal or an apology; Mina considers an unexpected line in a sketch. Each scene has eight choice paths, two options at each beat, and a nine-line conclusion.
- Character turns include observations, feelings, and differing interpretations instead of requiring another question. The AI receives authoritative scene facts and a reference beat, with freedom to phrase the reaction in character. The no-key demo uses finite authored lines and will repeat.
- Choices affect trust and comfort separately from visit-based friendship and optional romance. Respectful disagreement can build trust; a light ending earns comfort; dismissal can leave distance. Effects apply only at a valid closing, once per character per day. Retries and early exits do not award effects.
- Outcomes record the selected perspectives. A separate tentative impression and latest approach influence later openings; they do not establish facts about the player's unspoken feelings or history. All social state still resets on reload.
- **Verification:** All 25 tests pass, including every choice path, disagreement, light endings, repair, branch validation, retries, and daily limits. Build and changed-code lint pass. Desktop/mobile checks cover all three scenes, nine-line histories, later openings, saved impressions, and return controls. Increased the phone chatbox's available height after finding a partly clipped second choice. Live AI wording remains unverified without a key.

## Short visits with meaningful objectives

- **Problem:** Scene-focused dialogue could still continue indefinitely without achieving anything or reaching an ending.
- **Revision:** Each visit now resolves three concrete decisions: a ramen bowl with Jane, a reading plan with Theo, or a café sketch plan with Mina. Selected values determine the result shown on the closing screen and recorded in memory.
- An opening, three decision pairs, and one closing pair use nine spoken lines in total. The game and server enforce a ten-line ceiling, validate each decision, and remove all response options after the goodbye. Optional date invitations use the closing exchange rather than extending the visit.
- Added the visible goal, current decision, line count, and final outcome. Leaving early remains possible without awarding a completed visit. Failed closings can retry without extra lines or duplicate rewards.
- **Checked:** Twenty-two tests pass, including all eight decision outcomes per character, both personality tones, both closing choices, strict server boundaries, retries, and daily rewards. Build and changed-code lint pass. Desktop/mobile checks cover all three goals, nine-line histories, outcome memories, closing retries, and optional date endings. Live OpenAI wording still awaits a key.

## Shorter, scene-focused conversations

- **Problem:** Replies appended a new personality topic each turn, making simple activities feel unfocused and wordy.
- **Revision:** Replies now answer the chosen option and stop. Dialogue is limited to 180 characters and options to 60; AI instructions target 1–2 sentences and at most 30 words.
- Offline options stay with ramen, the library book, or the café drink and sketchbook. Personality shapes tone instead of introducing unrelated goals or backstories. AI instructions also forbid new plotlines, location changes, and sudden intimacy.
- **Checked:** Twenty-one automated tests, production build, and changed-code lint pass. Tests cover all offline options, both personality tones, scene boundaries, and compatibility with older dialogue in ongoing conversations. Desktop/mobile preview checks pass for all three venues, multiple short exchanges, completion, and revisits. Live AI output remains unverified without a key.

## No-key demo follow-up

- **Problem:** The OpenAI dialogue connection could not be used yet because no API key was available.
- **Revision:** Blank-key previews now use a clearly labeled **Offline demo**. Shared finite patterns draw on each character's interests, background, quirks, goals, and traits. Selected options receive matching replies, and visits still record memories and friendship progress.
- Kept the two clickable options, Continue, player portrait, and indoor settings. OpenAI remains available when a key is added; failures from a configured provider do not silently switch modes.
- **Checked:** Nineteen automated tests, build, and changed-code lint pass. Real no-key browser checks cover all three venues, four exchanges per character, completed visits, same-day revisits, and a visible offline label on desktop and mobile.
- **Tradeoff:** This is a playable temporary demo, not a local AI model. Topics are limited and eventually repeat. Live persona consistency still needs review once a key is available.

## Local generated conversation revision

- **Trial:** Fixed dialogue branches repeated on every visit and required developers to write every exchange.
- **Revision:** Seeded random personality profiles now provide traits, voice, flaws, interests, background, quirks, and goals. Developers can override individual fields in the roster.
- Added a server-only OpenAI Responses API connection. Each turn uses the character profile, indoor setting, relationship, recent dialogue, and a compact shared memory.
- Kept the two-option layout and Continue between speakers; there is no typing box. Conversations can continue beyond a fixed branch count, and same-day revisits add memories without extra friendship points.
- Finish visit generates a goodbye. Date invitations remain opt-in and can be accepted or declined. Loading, failure, retry, and leaving are handled without substituting scripted NPC dialogue.
- **Checked:** Sixteen automated tests, production build, and changed-code lint pass. Desktop/mobile checks cover the real missing-key state, options-only interactions, five-plus exchanges, unread history, memory, revisits, romance, and all three venues. Provider and successful browser responses were simulated; live generation has not been verified because no API key is configured.
- **Limits / next:** Add the local key and review actual persona consistency and novelty. Memory is a bounded summary and resets on reload. Public deployment still needs an authenticated backend; the new endpoint is restricted to local previews. Existing large-bundle advisory and legacy GeoCanvas lint issues remain.

## Local meeting places and sidebar revision

- Moved player setup, character cards, friendship levels, visit counts, and recent memories into a **Characters & story** tab beside **World building** on the right.
- Tab switching keeps edits and progress; the tabs remain usable during a conversation while world controls pause.
- Replaced the street/storefront encounters with seated interiors: Jane at a ramen booth, Theo at a library reading table, and Mina at a café window table. Food, books, and sketchbooks sit on shared tables.
- Converted Little Chapter Bookshop into Little Chapter Library. Shared venue definitions connect the neighborhood buildings, rooftop meeting markers, character cards, and interior scenes.
- Removed outdoor cast figures carrying props. Clicking a meeting building now opens its indoor encounter, subject to the existing profile, schedule, and daily-visit rules.
- Twelve automated tests cover the existing relationship rules, venue links, seated models, table props, reduced motion, and scene cleanup. Desktop/mobile checks cover tabs, all three entrances, dialogue, progress, profile edits, schedules, and return navigation. Build and changed-code lint pass.

## Local dialogue composition revision

- Removed gender selection from setup and editing; a name and appearance define the player profile.
- Reworked the earlier two-character stage using the visual-novel reference: a large neighbor faces the viewer, the location fills the background, and a translucent framed dialogue box runs along the bottom.
- The player's matching voxel portrait overlaps the left side of the dialogue box and remains visible during both speakers' turns.
- Desktop/mobile browser checks pass for all three locations, name-only setup, dialogue turns, history, completion, leaving, and frame bounds. All ten automated tests, build, and changed-code lint pass.

## Local visual storytelling iteration

- Conversations now run inside the main game frame, with one speaker at a time and framed response buttons.
- Each activity has a voxel vignette: ramen, book browsing, or a café sketchbook break, showing both player and neighbor.
- Player replies appear before the next NPC line; Continue advances the exchange.
- Conversation history stays inside the frame and shows only lines already read.
- Story scenes pause the calendar and retain world/player progress when returning to the neighborhood.
- Desktop/mobile browser checks pass for all three scenes, turn-by-turn dialogue, history, rewards, cancellation, and returning to the world. Build and changed-code lint pass.

## Local voxel avatar iteration

- Shared cube-built character models match the concept sheet: Jane carries ramen, Theo a book, and Mina a sketchbook.
- Live 3D portraits for neighbors and the player.
- Player hairstyle, skin tone, hair color, and outfit choices independent of gender.
- Visible player in the neighborhood and bedroom; third-person street walking with leg/arm motion.
- Follow-camera roof clearance and retained walking position between views.
- Avatar model, appearance validation, and movement tests added; browser checks cover desktop/mobile appearance editing, walking, room transitions, and conversations.

## Local character-system iteration

- Initially included player name and gender selection, self-description, and later edits; gender selection was removed in the dialogue composition revision above.
- Three developer-curated characters with voxel figures, clickable labels, and activity cards.
- Time-of-day availability and brief branching conversations at neighborhood locations.
- Independent friendship progress, once-per-day activity rewards, and optional romantic interest.
- A developer roster guide; no player-facing cast editor.
- Character state remains local to the page session and resets on reload.
- Ten automated relationship and dialogue-branch tests pass; production build passes with the existing large-bundle advisory.
- Desktop/mobile browser checks pass for setup, scene clicking, conversations, daily limits, romance, cancellation, room navigation, profile edits, schedules, paused time controls, and reload.
- Changed-code lint passes. Full-project lint still reports five existing errors in the unused `GeoCanvas.jsx` component.

The entries below record the October 21 work; their verification status is historical.

## Completed

- [x] Replaced the dark interface shell with a light pastel theme.
- [x] Added architectural customization for the user's house.
  - One, two, or three stories
  - Gable, flat, or stepped roof
  - No porch, stoop, or covered porch
  - Optional chimney and roof dormer
- [x] Kept house colors fixed to the established neighborhood palette.
- [x] Added a continuous day/night simulation.
  - Five real minutes per simulated day at 1× speed
  - Season-aware daylight duration and solar height
  - Dawn, daylight, dusk, and night lighting transitions
  - Automatic bedroom lamp response after dark
- [x] Added an automatic seasonal calendar.
  - 90 simulated days per season
  - Manual season selection pauses automatic advancement
  - Fast-forwarded days contribute to seasonal progress
- [x] Added an in-game HUD.
  - Circular day/night progress dial without a numeric clock
  - Current season
  - Current day out of 90
  - Seasonal progress bar
- [x] Added time controls.
  - 1×, 5×, 30×, and 120× speeds
  - Half-day skip
  - One-day and seven-day skips
- [x] Added configurable neighborhood streetlights.
  - Automatic dusk-to-dawn, always-on, and always-off modes
  - Warm, rose, and cool light tones
  - Brightness range from 25% to 250%
- [x] Reduced streetlight leakage.
  - Replaced point lights with downward spotlights
  - Enabled and tuned spotlight shadows
  - Tightened light distance and falloff
  - Closed visible voxel shadow seams with slight cube overlap
- [x] Kept seasonal, weather, time, house, and streetlight state synchronized between supported views during the current session.

## Verification

- [x] Production build succeeds with Vite.
- [x] Patch whitespace validation succeeds.
- [ ] Dedicated automated gameplay tests have not been added.
- [ ] Full visual regression coverage has not been added.

The production build currently emits Vite's existing large-bundle advisory because the main JavaScript chunk exceeds 500 kB. This is a performance advisory, not a build failure.

## Remaining limitations

- World state and simulated time reset after a page reload.
- Authentication does not yet save or restore customized worlds.
- Weather remains a visual approximation rather than a full climate simulation.
- Only the bedroom is enterable; other building interiors are not implemented.
- Shadow-casting streetlights increase GPU work at high voxel density or render resolution.
- There is no dedicated automated test suite in `my-app/package.json`.

## Suggested next steps

1. Save house, time, season, weather, and streetlight settings to the signed-in user's profile.
2. Add visual regression snapshots for day, night, each season, and maximum streetlight brightness.
3. Add quality presets that reduce shadow resolution on lower-powered devices.
4. Split the main JavaScript bundle with lazy-loaded scene modules.
