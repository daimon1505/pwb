# Development progress

Last updated: November 4, 2026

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
