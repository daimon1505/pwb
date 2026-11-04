# The season you call home

![World gameplay: the pastel voxel neighborhood with the player, meeting-place markers, and the season and time display.](my-app/docs/images/2026-11-04/neighborhood.png)

A pastel voxel neighborhood for creating a character, shaping your surroundings, and building friendships through ramen dates, reading, and café breaks.

## 1. Basis and foundation

My ideas came from dating simulation games such as **Tears of Themis**. I wanted to bring their character-focused conversations into a neighborhood that players can explore and customize.

**How can a digital neighborhood feel personal through both its places and its relationships?**

### Reference: Tears of Themis

<img src="my-app/docs/images/references/tears-of-themis-dialogue.png" width="260" alt="Tears of Themis reference showing a large conversation partner, a smaller player portrait, and a translucent dialogue box.">

*Supplied reference: [Tears of Themis — HoYoverse / miHoYo](https://tot.hoyoverse.com/en-us/).*

**Debrief:** The large character, smaller player portrait, and visible setting make the exchange feel personal. My prototype borrows that composition so both participants remain present during dialogue.

### Reference: RE: Alistair++

<img src="my-app/docs/images/references/re-alistair-dialogue.png" width="480" alt="RE: Alistair++ reference showing Merui's portrait overlapping a bottom dialogue frame against a school hallway.">

*Supplied reference: [RE: Alistair++ — sakevisual](https://sakevisual.itch.io/re-alistair).*

**Debrief:** The overlapping portrait, speaker label, and bottom chatbox keep the conversation readable without hiding its location. I adapted this layout into voxel characters and pastel interiors.

### My interpretation

![Jane seated across a ramen-shop table, with the player portrait at the lower left of the dialogue box.](my-app/docs/images/2026-11-04/ramen-conversation.png)

*November 4 prototype: Jane at Moonlight Noodles. This capture shows the earlier scripted build; generated dialogue keeps this layout.*

The bowls, table, lanterns, and kitchen counter give the conversation a place and an activity. Earlier versions showed characters holding props on the street; moving them indoors made the action more believable. The [style guide](STYLE-GUIDE.md) also informed the pastel palette and grouped worldbuilding controls.

## 2. How to play

### Create your character

Open **Characters & story**, enter a name, choose your look, and select **Begin your story**. Your avatar appears in the world and in conversations. The right-side panel moves below the game on phones.

<img src="my-app/docs/images/2026-11-04/character-setup.png" width="280" alt="Character setup with River's voxel preview, hairstyle selector, and skin, hair, and outfit color swatches.">

*Choose a name and appearance; edit them later from the story tab.*

### Explore and build

| Control | Action |
| --- | --- |
| Drag / scroll | Look around / zoom |
| Enter street view | Walk with WASD, arrows, or the on-screen buttons; Escape exits |
| Click your house / Enter your room | Visit your bedroom |
| World building tab | Change the house, seasons, time, weather, and rendering |
| Characters & story tab | Meet neighbors and review relationships |

Click a meeting building or its marker to visit the character inside.

| Walk through the neighborhood | Return to your room |
| --- | --- |
| ![The player's voxel avatar walking along the street with on-screen movement controls.](my-app/docs/images/2026-11-04/street-walk.png) | ![The player inside a pastel bedroom with a bed, desk, window, and seasonal furnishings.](my-app/docs/images/2026-11-04/bedroom-with-player.png) |
| The camera follows your character. | Your chosen appearance carries between views. |

### Meet the neighbors

| Character | Activity and place | Available | Relationships |
| --- | --- | --- | --- |
| Jane | Ramen at Moonlight Noodles | Day, dusk, night | Friendship; optional romance |
| Theo | Reading at Little Chapter Library | Dawn, day | Friendship; optional romance |
| Mina | A break at Peach Blossom Café | Day, dusk | Friendship |

| Reading with Theo | A café break with Mina |
| --- | --- |
| ![Theo at a library table with an open book, shelves, and a reading lamp.](my-app/docs/images/2026-11-04/library-conversation.png) | ![Mina at a café window table with coffee, a sketchbook, and a pastry.](my-app/docs/images/2026-11-04/cafe-conversation.png) |

Choose one of two responses, then use **Continue** to hear the reply. Each visit tells a small story: make room for different tastes with Jane, discuss a gentle or funny passage with Theo, or respond to an imperfect sketch with Mina. Three decisions and a closing exchange conclude the visit in **nine spoken lines**, within a ten-line maximum. There is no typing box. **Conversation history** shows previously read lines; **Leave for now** exits an unfinished activity without a reward.

| Review the conversation | Complete a shared moment |
| --- | --- |
| ![Conversation history showing the dialogue exchanged with Jane.](my-app/docs/images/2026-11-04/conversation-history.png) | ![Jane's closing dialogue and the Acquaintance friendship milestone after completing an activity.](my-app/docs/images/2026-11-04/friendship-milestone.png) |

Choices also affect **trust and comfort**. Respectful disagreement can deepen understanding, keeping things light builds comfort, and dismissing a concern can leave distance. The ending and later openings reflect those choices. Relationship scores change once per character each day; memories and impressions can still change on revisits.

A completed visit adds **10 friendship points**, once per character per simulated day: acquaintance at 10, friend at 20, close friend at 40, capped at 100. Jane and Theo offer an optional date invitation after a previous visit. Revisit anytime for new conversations; **+1 day** makes another friendship reward available.

![Conversation in the main game frame beside the Characters & story tab, showing character cards and shared-moment progress.](my-app/docs/images/2026-11-04/game-and-story-tab.png)

*Tabs preserve your edits during the visit. World controls and the calendar pause during conversations.*

**Current limits:** No key is needed for the labeled offline demo, which uses limited dialogue patterns. AI conversations need a local OpenAI key ([setup](my-app/docs/DIALOGUE.md)). Progress resets on reload, even when signed in. Interiors are seated conversation scenes; free indoor walking, quests, and longer story routes are future work.

## 3. Technical breakdown — how it was built

The app lives in [`my-app`](my-app). **React** manages the interface and state; **Three.js** renders the world; **Vite** runs development and builds; **Firebase** handles accounts.

| System | How it works | Source |
| --- | --- | --- |
| Neighborhood | Fixed coordinates and repeated box geometry form the town. Instanced meshes share geometry and materials; voxel density changes block size. | [NeighborhoodCanvas.jsx](my-app/src/NeighborhoodCanvas.jsx) |
| Player and cast | A shared cube-built model supports hairstyles, colors, walking, seated poses, and live portraits. | [model.js](my-app/src/characters/model.js), [CharacterPortrait.jsx](my-app/src/CharacterPortrait.jsx) |
| Places and dialogue | Venue definitions link buildings to interiors. Seeded personas guide AI dialogue; the game defines objectives, choices, and rewards. Compact memory carries between visits in the same session. | [venues.js](my-app/src/characters/venues.js), [roster.js](my-app/src/characters/roster.js), [relationships.js](my-app/src/characters/relationships.js) |
| Conversation view | React dialogue controls overlay a Three.js interior. Activity props sit on shared tables. | [StoryFrame.jsx](my-app/src/StoryFrame.jsx), [activityScene.js](my-app/src/characters/activityScene.js) |
| Time and weather | Five-minute days, 90-day seasons, seasonal sunlight, and separate play/pause/reset clocks for weather. Day skips do not advance weather. | [App.jsx](my-app/src/App.jsx), [solarCycle.js](my-app/src/solarCycle.js), [weatherSimulation.js](my-app/src/weatherSimulation.js) |
| Accounts and progress | Firebase stores basic account profiles. World and relationship progress currently stay in page state. | [profile.js](my-app/src/profile.js) |

The interaction loop is **choose a venue → check availability → play the conversation → update friendship and memory → return outside**. AI dialogue uses stable personalities through a server-only OpenAI connection; without a key, a labeled offline demo keeps visits playable. Developers curate the cast; players customize their own avatar. See the [character guide](my-app/docs/CHARACTERS.md) for editing details.

## 4. Progress updates by class

Dates follow recorded commits and [project notes](PROGRESS.md), rather than an exact attendance log. Undocumented sessions are left out; October 6 Firebase preparation is grouped with October 7.

### September 2, 2026 — Foundation

**Trial:** Set up React, learning resources, and a pastel style guide with a dark canvas (`fe20dc9`). **Next:** Learn how rendering controls can shape a world; the neighborhood and relationships came later.

### September 9, 2026 — Noise and simulation

**Trial:** Studied frequency, octaves, shaping, and amplitude in [noise equations](noise_equations.md) (`411b49c`). Retained components also explore terrain and erosion.

**Lesson:** Changing terrain did not provide recognizable destinations. The later design shifted to a fixed voxel neighborhood; the exact pivot date was not recorded.

### October 7, 2026 — A recognizable neighborhood

| Archived neighborhood | Archived bedroom |
| --- | --- |
| ![Archived October 7 spring neighborhood before the story interface and current meeting markers.](my-app/docs/images/neighborhood-spring.png) | ![Archived October 7 winter bedroom with seasonal furnishings.](my-app/docs/images/room-winter.png) |

*Historical October 7 screenshots.*

**Built:** Neighborhood, bedroom, street navigation, and seasonal weather (`108afa1`, `4fc36e2`), following Firebase setup notes (`a08ec0d`). **Limit:** Seasonal presets changed the mood, but daily rhythms and world saving were still missing.

### October 21, 2026 — Customization, time, and lighting

**Built:** House controls, a lighter interface, automatic seasons, day/night, and streetlights (`f503669`). **Problem:** Light leaked through voxel buildings. **Revision:** Downward spotlights, tuned shadows, and overlapping cubes reduced gaps; controlled before/after measurements were not recorded.

| Winter atmosphere | Night lighting |
| --- | --- |
| ![Current winter neighborhood with snow-covered buildings and the seasonal HUD.](my-app/docs/images/2026-11-04/winter-neighborhood.png) | ![Current neighborhood at night, with streetlight brightness set to 250 percent.](my-app/docs/images/2026-11-04/night-neighborhood.png) |

*November 4 captures illustrating systems developed earlier; these are not October 21 screenshots. Night view uses 250% streetlight brightness.*

**Tradeoff:** A season takes 7.5 real hours at normal speed, so faster playback and day skips help demonstrations. The pacing still needs player testing.

### November 4, 2026 — Characters and visual storytelling

Repository cleanup (`c5444b6`) was followed by the character and story update (`5a12aec`). The pictures above document this iteration.

| Trial or problem | Revision |
| --- | --- |
| Places had no shared social activities. | Added three characters, branching conversations, friendship, and optional romance. |
| The player’s identity was mostly text. | Added a visible avatar and appearance choices; removed gender selection. |
| Social controls sat below the world. | Moved conversations into the main frame and progress into a right-side tab. |
| Holding ramen outside felt disconnected from the activity. | Created indoor tables and linked them to clickable neighborhood venues. |

#### Follow-up — Making conversations purposeful

I began moving from fixed scripts toward AI dialogue that responds in character while preserving the two-option layout. Activities and options remain developer-authored; AI supplies the character's wording.

| Trial or difficulty | Revision and lesson |
| --- | --- |
| Fixed branches repeated on each visit. | Added stable randomized personas, a server-only OpenAI connection, and compact shared memory to support variation and continuity. |
| No API key was available to test generation. | Added a labeled offline demo with finite patterns. It makes the interaction playable, but cannot demonstrate live AI quality. |
| Offline replies kept introducing unrelated personality topics. | Kept the subject tied to the venue and activity; personality shapes delivery. Replies now have a 180-character limit. |
| Short exchanges could still continue without achieving anything. | Added three decisions toward one shared outcome, followed by a goodbye: nine spoken lines total, with a hard maximum of ten. |
| Writing expectations needed to remain consistent across revisions. | Documented a reusable [dialogue skill](skills/pwb-neighborhood-dialogue/SKILL.md) and [conversation guidelines](my-app/docs/CONVERSATION_GUIDELINES.md), supported by game and server checks. |

![Offline demo of Jane confirming the player's chosen ramen bowl, with the shared goal, line counter, and two closing options visible.](my-app/docs/images/2026-11-04/ramen-objective.png)

*November 4 offline demo: the bowl reflects all three choices. Line seven resolves the goal; the final player response and farewell conclude the visit at nine lines.*

**The harder problem: human dynamics.** My aim is for characters to feel like people with their own perspectives. A completed activity gives the exchange purpose, but does not establish emotional meaning on its own:

- **Personality and reciprocity:** A list of traits can become repetitive quirks. Characters need to respond to what the player chose while retaining preferences of their own; constant agreement risks making the exchange feel like a checklist.
- **Brevity and emotional pace:** The ten-line limit keeps visits focused, but leaves little room for hesitation, small disagreements, or gradual disclosure. Friendship and optional romance need believable pacing and room for refusal.
- **Memory and trust:** Remembering a choice can support continuity, but the summary can lose context and resets on reload. Friendship points currently measure completed visits, not trust, compatibility, or whether someone felt understood.

**Checked so far:** The latest implementation passed 25 automated tests, desktop/mobile checks, a production build, and changed-code lint. These verify mechanics, not human realism. Live AI dialogue remains untested without a key; the existing bundle advisory and legacy lint errors remain.

**Later revision:** Replaced the question checklist with small story arcs, distinct reactions, and choice-dependent trust and comfort. Characters retain their own views, respect light endings, and remember a tentative impression for the next visit. The offline demo uses finite authored scenes; AI wording follows the same facts and choices.

**Next experiment:** Connect a key and compare repeated visits across characters. Ask playtesters whether responses acknowledge their choices, voices stay distinct, and closeness feels earned. Review those findings before expanding the cast or activities, and add persistent progress.

## 5. Run locally

Use Node.js **22.13+ in the 22.x series, or 24+**, npm, and a WebGL-capable browser.

```sh
cd my-app
npm ci
# Copy .env.example to .env.local; a blank key runs the offline demo.
# Replace demo Firebase values if you want real sign-in.
npm run dev
```

Follow the [dialogue setup](my-app/docs/DIALOGUE.md) and [account configuration](FEATURES.md#run-locally) before running; keep server credentials out of browser-exposed `VITE_` variables. Restart Vite after environment changes.

```sh
npm run build    # Build without deploying
npm run preview  # Preview the build
npm test         # Run automated tests
npm run lint     # Check the project
```

More detail: [features and controls](FEATURES.md), [world rules](my-app/WORLD_RULES.md), [developer character guide](my-app/docs/CHARACTERS.md), [conversation guidelines](my-app/docs/CONVERSATION_GUIDELINES.md).

*Image credits: the two supplied game references belong to their respective creators and are used for analysis, not as playable assets. Prototype captures and labeled historical screenshots are stored in [docs/images](my-app/docs/images).*
