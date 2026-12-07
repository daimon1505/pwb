# Your Pixel World

![World gameplay: the pastel voxel neighborhood with the player, meeting-place markers, and the season and time display.](my-app/docs/images/2026-11-04/neighborhood.png)

A pastel voxel neighborhood for creating a character, shaping your surroundings, and building friendships through ramen dates, reading, and café breaks.

## 1. Basis and foundation

My ideas came from dating simulation games such as **Tears of Themis**. I wanted to bring their character-focused conversations into a neighborhood that players can explore and customize.

**How can a digital neighborhood feel personal through both its places and its relationships?**

### Reference: Tears of Themis

<img src="my-app/docs/images/references/tears-of-themis-dialogue.png" width="260" alt="Tears of Themis reference showing a large conversation partner, a smaller player portrait, and a translucent dialogue box.">

*Supplied reference: [Tears of Themis — HoYoverse / miHoYo](https://tot.hoyoverse.com/en-us/).*

**Debrief:** The large character, smaller player portrait, and visible setting make the exchange feel personal. My prototype borrows that composition so both participants remain present during dialogue.

### Reference: Tomodachi Life

In [Tomodachi Life](https://www.nintendo.com/eu/media/downloads/games_8/quick_start_guide/QuickStartGuide_3DS_TomodachiLife_EN.pdf), players create characters and adjust personality settings; the characters then act with personalities of their own. That balance inspired my interest in giving players choices that guide a relationship without controlling every response. In this prototype, players choose activities and replies while characters have authored reactions; personality fine-tuning is currently a debugging preview, not a gameplay control. Neighbors can also choose destinations independently.

### Research: Generative Agents

Park, O’Brien, Cai, Morris, Liang, and Bernstein’s [*Generative Agents: Interactive Simulacra of Human Behavior* (2023)](https://arxiv.org/html/2304.03442) informed the neighborhood’s approach to characters that notice events, remember encounters, and make plans. My prototype translates those ideas into small, inspectable rules; see [research and implementation](#research-to-implementation-generative-agents) for the comparison and limitations.

### Reference: RE: Alistair++

<img src="my-app/docs/images/references/re-alistair-dialogue.png" width="480" alt="RE: Alistair++ reference showing Merui's portrait overlapping a bottom dialogue frame against a school hallway.">

*Supplied reference: [RE: Alistair++ — sakevisual](https://sakevisual.itch.io/re-alistair).*

**Debrief:** The overlapping portrait, speaker label, and bottom chatbox keep the conversation readable without hiding its location. I adapted this layout into voxel characters and pastel interiors.

### My interpretation

![Jane seated across a ramen-shop table, with the player portrait at the lower left of the dialogue box.](my-app/docs/images/2026-11-04/ramen-conversation.png)

*November 4 prototype: Jane at Moonlight Noodles. This capture shows the earlier scripted build; generated dialogue keeps this layout.*

The bowls, table, lanterns, and kitchen counter give the conversation a place and an activity. Earlier versions showed characters holding props on the street; moving them indoors made the action more believable. The [style guide](STYLE-GUIDE.md) also informed the pastel palette and grouped worldbuilding controls.

### Visual design rules and procedures

The visual goal is a small, inviting world where people and everyday places feel connected. Pastel surfaces, simplified voxel forms, and a close conversation frame support that goal. Some details are designed by hand; others are built or updated by rules in response to game settings.

| Design element | Rule or procedure | Where to edit |
| --- | --- | --- |
| Interface palette | Use warm white `#fff7fc` for the background, `#fffafd` for panels, and dark plum `#493c4e` for primary text. Pink `#ffb6c1`, peach `#ffd8a8`, blue `#cde7ff`, and lavender `#d8c7ff` are accent tokens. | [`index.css`](my-app/src/index.css) |
| World palette | Spring starts with sage grass `#a9bf8a`, pink leaves `#eeaec5`, muted mauve roofs `#ae859d`, and warm wood and cream inside the room. Individual buildings also have authored colors. | [`NeighborhoodCanvas.jsx`](my-app/src/NeighborhoodCanvas.jsx), [`RoomCanvas.jsx`](my-app/src/RoomCanvas.jsx) |
| Voxel geometry | Buildings are assembled from repeated box-shaped blocks. The geometry control sets the base unit to `0.5 / voxel density`; blocks are subdivided and grouped by material for instanced rendering. | [`NeighborhoodCanvas.jsx`](my-app/src/NeighborhoodCanvas.jsx) |
| Housing | Player-selected story count, roof, porch, chimney, and dormer options determine which house components are built. A flat roof does not support a dormer. | [`App.jsx`](my-app/src/App.jsx), [`NeighborhoodCanvas.jsx`](my-app/src/NeighborhoodCanvas.jsx) |
| Characters | The player and neighbors share a cube-built character model. Appearance choices select from curated skin, hair, and outfit colors; the same appearance is used in the world, room, and portraits. | [`model.js`](my-app/src/characters/model.js), [`appearance.js`](my-app/src/characters/appearance.js) |
| Typography | Avenir-style sans-serif text is used across headings, dialogue, and controls. System fallbacks avoid requiring a font download. | [`index.css`](my-app/src/index.css), [`StoryFrame.css`](my-app/src/StoryFrame.css) |
| Framing | The world uses a main canvas with a side panel for controls. The room camera focuses on the player; in a visit, the player's portrait sits at the left of a bottom dialogue frame with the other character and venue behind it. | [`RoomCanvas.jsx`](my-app/src/RoomCanvas.jsx), [`StoryFrame.jsx`](my-app/src/StoryFrame.jsx) |

**Season and light:** Each season supplies a coordinated sky, ground, foliage, room quilt, and light color. For example, spring uses pink leaves and a lilac quilt; autumn uses copper leaves and a rust quilt; winter uses snowy ground and a blue quilt. The simulated sun changes light as the day advances, and streetlights can respond to darkness. Rain and snow add their own visual effects. These are curated presets combined with time and weather rules, not an automatically invented palette. See [`seasons.js`](my-app/src/seasons.js) and [`solarCycle.js`](my-app/src/solarCycle.js).

**What is procedural?** The code assembles and renders repeated geometry, applies selected house and character options, and updates visual conditions from season, time, and weather. The neighborhood layout, venues, color choices, and furniture arrangements are authored; the game does not generate a new town layout each session. The [style guide](STYLE-GUIDE.md) records an earlier design direction, while the rules above describe the current implementation.

## 2. How to play

### Create your character

Open **Characters & story**, enter a name, choose your look, and select **Begin your story**. Your avatar appears in the world and in conversations. The right-side panel moves below the game on phones.

<img src="my-app/docs/images/2026-11-04/character-setup.png" width="280" alt="Character setup with River's voxel preview, hairstyle selector, and skin, hair, and outfit color swatches.">

*Choose a name and appearance; edit them later from the story tab.*

### Explore and build

| Control | Action |
| --- | --- |
| Drag / scroll | Look around / zoom |
| Street view | Walk with WASD, arrows, or the on-screen buttons; Escape exits |
| Click your house / My room | Visit your bedroom |
| World building tab | Change the house, seasons, time, weather, and rendering |
| Characters & story tab | Meet neighbors and review relationships |

Neighbors walk along different streets during their available hours. Click a neighbor, or approach one in street view and select **Say hello**, then invite them to their activity venue. You can also invite them directly from **Characters & story** or the venue building. Their card shows their current area. Conversations still take place inside the matching ramen shop, library, or café. In your room, try on an outfit color and wear it immediately, or adjust the bedside lamp. At night, open your in-game phone to message a neighbor after completing an in-person visit with them. Messages use the same two-choice format, and visits and texts share one daily relationship reward. At dusk or night, **Sleep** advances to 8 AM. Progress and outfit choices reset with the session.

The phone keeps your message history during the session. You can start one conversation per neighbor each night and resume it if you leave early; the next new conversation opens the following night, including across midnight. Message history resets on reload with the rest of your progress.

In **Characters & story**, the **Around the neighborhood** card shows recent activity. Neighbors choose where to walk and pause near destinations. In street view, a familiar neighbor with nonnegative trust may invite you to their venue when you are nearby; accept or decline without changing points. Expand **See how neighbors decide** to inspect their current plans, scores, and recent memories.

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

Choose one of two responses, then use **Continue** to hear the reply. Characters introduce themselves through a shared moment on a first visit: Jane offers ramen, Theo shares a story, and Mina works on a sketch. Later conversations explore different perspectives and needs that shape the relationship. Three decisions and a scene-specific closing exchange conclude the visit in **nine spoken lines**, within a ten-line maximum. There is no typing box. **Conversation history** shows previously read lines; **Leave for now** exits an unfinished activity without a reward.

| Review the conversation | Complete a shared moment |
| --- | --- |
| ![Conversation history showing the dialogue exchanged with Jane.](my-app/docs/images/2026-11-04/conversation-history.png) | ![Jane's closing dialogue and the Acquaintance friendship milestone after completing an activity.](my-app/docs/images/2026-11-04/friendship-milestone.png) |

The **Your connections** circles above the game show each neighbor’s friendship level, progress toward the next level, conversation stage, and a brief trust or romance status. Select a circle to open that neighbor’s detailed milestones and memories in **Characters & story**.

**Getting to know each other** in those details explains how in-person visits, friendship XP, and trust influence the conversation stage. It shows an actual exchange from the most recent completed moment and the remaining requirements for closer conversations. Some later in-person scenes can include a modest personal disclosure; the game does not invent facts just because a level was reached.

Choices also affect **trust and comfort**. Respectful disagreement can deepen understanding, keeping things light builds comfort, and dismissing a concern can leave distance. The first three decisions determine those effects; the closing choice changes the final reply and memory without adding points. Later openings reflect relationship progress. Relationship scores change once per character each day; memories and impressions can still change on revisits.

The first completed visit or text adds **10 friendship points**, once per character per simulated day: acquaintance at 10, friend at 20, close friend at 40, capped at 100. Jane and Theo offer an optional date invitation after a previous visit. Repeat visits can select different situations; use **Day & night → Time speed & skip days → Skip 1 day** to reach the next daily reward.

![Conversation in the main game frame beside the Characters & story tab, showing character cards and shared-moment progress.](my-app/docs/images/2026-11-04/game-and-story-tab.png)

*Tabs preserve your edits during the visit. World controls and the calendar pause during conversations.*

**Current limits:** No key is needed for the labeled offline demo, which cycles through a finite set of written situations. AI wording needs a local OpenAI key ([setup](my-app/docs/DIALOGUE.md)); it does not yet create new situations or player options. Progress resets on reload, even when signed in. Interiors are seated conversation scenes; free indoor walking, quests, and longer story routes are future work.

## 3. Technical breakdown — how it was built

The app lives in [`my-app`](my-app). **React** manages the interface and state; **Three.js** renders the world; **Vite** runs development and builds; **Firebase** handles accounts.

| System | How it works | Source |
| --- | --- | --- |
| Neighborhood | Fixed coordinates and repeated box geometry form the town. Instanced meshes share geometry and materials; voxel density changes block size. | [NeighborhoodCanvas.jsx](my-app/src/NeighborhoodCanvas.jsx) |
| Player and cast | A shared cube-built model supports hairstyles, colors, walking, seated poses, and live portraits. Neighbors choose destinations and walk between connected street nodes while available. | [model.js](my-app/src/characters/model.js), [neighborLife.js](my-app/src/characters/neighborLife.js) |
| Places and dialogue | Venue definitions link buildings to interiors. Seeded personas guide AI dialogue; the game defines objectives, choices, and rewards. Compact memory carries between visits in the same session. | [venues.js](my-app/src/characters/venues.js), [roster.js](my-app/src/characters/roster.js), [relationships.js](my-app/src/characters/relationships.js) |
| Conversation view | React dialogue controls overlay a Three.js interior. Activity props sit on shared tables. | [StoryFrame.jsx](my-app/src/StoryFrame.jsx), [activityScene.js](my-app/src/characters/activityScene.js) |
| Time and weather | Five-minute days, 90-day seasons, seasonal sunlight, and a reproducible daily weather forecast. Weather effects use separate simulation clocks. | [App.jsx](my-app/src/App.jsx), [solarCycle.js](my-app/src/solarCycle.js), [weatherSimulation.js](my-app/src/weatherSimulation.js) |
| Accounts and progress | Firebase stores basic account profiles. World and relationship progress currently stay in page state. | [profile.js](my-app/src/profile.js) |

The interaction loop is **choose a venue → check availability → play the conversation → update friendship and memory → return outside**. AI dialogue uses stable personalities through a server-only OpenAI connection; without a key, a labeled offline demo keeps visits playable. Developers curate the cast; players customize their own avatar. See the [character guide](my-app/docs/CHARACTERS.md) for editing details.

### Neighborhood system diagram

```mermaid
flowchart TD
  Player[Player and voxel avatar] -->|Explores or selects a neighbor| Neighbors[Neighbors: Jane, Theo, Mina]
  Player -->|Edits house and appearance| Home[House and bedroom]
  Clock[Day and night clock] -->|Controls availability and movement| Neighbors
  Neighbors -->|Choose destinations| World
  Clock -->|Enables nighttime texting| Home
  Neighbors -->|Invitation opens matching interior| Places[Ramen shop, library, café]
  Player -->|Chooses an activity and responses| Conversation[Short branching conversation]
  Places -->|Provides setting and activity| Conversation
  Personas[Developer-curated personas] -->|Character traits and voice| Conversation
  Bond[Relationship state: friendship, trust, comfort, memory] -->|Shapes later scenes and stages| Conversation
  Conversation -->|Completed visit or text updates| Bond
  Bond -->|Level and status| UI[Relationship circles and details]
  Home -->|Phone after an in-person visit, at night| Conversation
  Scenes[Authored scenes and procedural rules] -->|Select situation and choices| Conversation
  Offline[Offline authored replies or optional AI wording] -->|Character responses| Conversation
  Weather[Weather and seasons] -->|Changes visual atmosphere| World[Neighborhood world]
  Weather -->|Rain or snow can select a repeat scene| Conversation
  Clock -->|Changes light and time of day| World
```

Characters choose their own destinations on a connected street network. They do not initiate conversations with one another. Rain and snow can select a weather-focused repeat visit; the player's choices, rather than weather itself, affect trust and comfort. Scenes use a finite set of written ingredients, and the optional AI connection varies some wording rather than creating unlimited stories. Relationship progress and memory reset on reload.

### How neighbors make plans

1. **Observe:** At each game-clock step, the neighborhood tracks each neighbor's position and availability. At a stop, a neighbor considers possible street destinations.
2. **Recall and weigh:** The decision scores a familiar activity place, weather, an adventurous trait, whether the last player visit was strained, and a repeatable variation.
3. **Choose and move:** The highest-scoring destination becomes the next plan. The neighbor follows connected streets, pauses at a stop, and later chooses again. They remain outside; a destination near a venue is not an autonomous indoor visit.
4. **Interact:** In street view, a neighbor who has met the player and has nonnegative trust can offer one venue invitation per day when nearby; the player can accept or decline without automatically changing relationship scores.
5. **Inspect:** **Characters & story → Around the neighborhood → See how neighbors decide** shows the current plan, reason, candidate scores, and latest remembered event. Large time skips do not simulate skipped movement. State is session-only and the rules do not call an AI model.

The displayed **Options** are candidate destinations, not player commands or percentages. At each decision, the game excludes the current stop, adds the applicable values below, and chooses the highest total; ties are settled by place ID. The panel shows the three highest candidates. These weights are in [`neighborLife.js`](my-app/src/characters/neighborLife.js).

| Factor | Points | When it applies |
| --- | ---: | --- |
| Usual activity place | +3 | The destination matches the neighbor’s preferred location. |
| Rain or snow | +4 | The destination is near the library/café or ramen shop. |
| Adventurous trait | +2 | The candidate is the east or west street. |
| Strained player visit | +3 | The last visit was strained and the candidate is the west street. |
| Variation | 0–4 | A repeatable hash of the character, game day, plan number, and destination. |

For example, if Jane is elsewhere on a rainy day, the ramen-shop area receives +3 for her usual place and +4 for rain, plus its 0–4 variation. Other candidates are also scored, so this does not guarantee she chooses ramen. The scores rank destinations; they are not probabilities or relationship points.

### Research to implementation: Generative Agents

**Source:** Joon Sung Park et al., [*Generative Agents: Interactive Simulacra of Human Behavior*](https://arxiv.org/html/2304.03442), UIST 2023, [DOI: 10.1145/3586183.3606763](https://doi.org/10.1145/3586183.3606763). The paper describes language-model-driven agents in a town whose observations, memories, reflections, and plans inform their behavior. It motivated my experiment with neighbors who respond to their surroundings and past interactions.

| Research idea | How this prototype interprets it | Current boundary |
| --- | --- | --- |
| Observe the world | The game tracks location, availability, weather, and proximity. | These are structured game values, not open-ended perception. |
| Remember events | A neighbor records its invitations to the player and their responses. The last completed player visit can influence a future destination. | Each neighbor keeps up to 12 recent activity events, and they reset on reload. The paper retrieves memories using recency, relevance, and importance; this game does not implement that retrieval system. |
| Reflect on experience | A completed player visit records a tentative, rule-written impression. | It is a template, not an AI-generated synthesis of experiences; a strained visit can influence the next outdoor destination. |
| Plan and react | The game scores destination candidates, finds a route through the street graph, and chooses again at a stop. | This is a fixed scoring system, not the paper’s language-model-generated daily plans; neighbors remain outdoors. |
| Social interaction | A familiar neighbor can invite the player to their venue. | Neighbors do not initiate conversations with one another or spread information. |

**What section 6.2 contributed:** The paper compares a full architecture with conditions that remove access to observation, planning, or reflection, plus a human-authored comparison. Its evaluators ranked the full architecture most believable among those conditions ([sections 6.2 and 6.5](https://arxiv.org/html/2304.03442)). That suggests a useful future test for this project: compare the same neighborhood with individual factors turned off and ask playtesters whether they notice more coherent behavior. This is a proposed experiment, not a test already conducted or evidence that this prototype reproduces the paper’s results.

The paper also reports memory retrieval failures and embellishments. That informed the choice to keep actual invitation records and player choices inspectable, and to limit what a character can claim about a visit. The game’s optional AI can vary some dialogue wording, but the **Around the neighborhood** decisions themselves do not call an AI model. See the [character guide](my-app/docs/CHARACTERS.md) and [conversation guidelines](my-app/docs/CONVERSATION_GUIDELINES.md) for the implemented boundaries.

Each day and season produces a reproducible forecast for rain, snow, wind, temperature, and humidity. The HUD shows the current condition. Adjust a weather control to switch to manual mode, or re-enable **Generate daily weather** in **Weather & nature**. A visit snapshots the weather at its start; rain and snow can change the objective and choices on repeat in-person visits, while first meetings, strained repair, and texts keep their established stories. The dialogue tree's **Starting relationship → What-if preview → Weather** lets you compare conditions without changing the game. Forecasts and the weather scenes are generated from rules and finite authored material, not real-world weather or unlimited AI stories.

The weather card beside the game clock shows the active condition, temperature, precipitation intensity, and wind. Select **How generated** to see the current parameters and the day's actual random draws beside their thresholds. An inactive effect shows its stored intensity setting separately from its off state. In manual mode, the card identifies the values as manual instead of presenting generated draws.

### Weather generation: procedure and guidelines

1. **Seed the day.** [weatherSimulation.js](my-app/src/weatherSimulation.js) combines the simulated day number and selected season into a reproducible seed. The same day and season produce the same forecast; skipping days or changing seasons selects a new one.
2. **Choose the conditions.** A seeded draw below 0.42 selects precipitation: rain in spring, summer, or autumn, and snow in winter. A separate draw below 0.38 enables wind. In winter, when it is not snowing, another draw below 0.30 can enable fog. These are selection thresholds, not a real weather forecast or a guarantee of the distribution over a short run.
3. **Set the parameters.** The same generator selects rain and snow intensity (30–90%), wind strength (20–85%), direction (0–360°), and humidity (40–90%), rounded to the controls' increments. It selects a temperature within roughly 3°C of the seasonal base: spring 14°C, summer 25°C, autumn 10°C, winter −3°C. Visual accumulation runs on the existing separate simulation clocks.
4. **Connect weather to a visit.** The game records the visible condition when an encounter starts. Rain or snow selects a weather-specific situation on eligible repeat in-person visits; a first meeting, a strained repair, or a text keeps its own scene. Clear, wind, and fog currently affect the atmosphere but do not select a separate plot. The captured condition stays fixed until the conversation ends.
5. **Keep the story grounded.** [weatherStories.js](my-app/src/characters/weatherStories.js) gives each venue an interpersonal objective and two choices at each step. Weather creates the situation; the player's choices determine any trust and comfort effects. The game retains the nine-line structure and remembers the weather when it shaped a completed visit. The dialogue tree can preview rain or snow with hypothetical relationship values.

To tune the generator, edit its thresholds and seasonal values in `generateDailyWeather`. To add or revise a weather story, edit the corresponding character entry in `weatherStories.js`, follow the [conversation guidelines](my-app/docs/CONVERSATION_GUIDELINES.md), and check every branch and ending. The current implementation uses one rain/snow situation per character and will repeat; it does not generate unlimited plots.

### How repeat visits are generated

1. **Choose a situation.** The first visit introduces the character. On later visits, rain or snow can select a weather-related situation; otherwise the character and completed visit count select a relationship-need scene or an activity-based situation with a small surprise. A previously strained first-story encounter returns to the repair-aware authored story.
2. **Adapt to the relationship.** After two completed visits, 20 friendship XP, and 1 trust, a character can share a more personal feeling. Mutual interest enables romance-aware openings with Jane or Theo; Mina remains friendship-only.
3. **Develop the moment.** Two choices at each decision let the player express a specific perspective or action and shape a playful, reflective, or practical ending. Closing choices also express distinct intentions and receive different final replies. In a relationship-need scene, they can try a plan or leave it open. The relationship context is fixed for the visit so the story and choices stay consistent.
4. **Apply and remember.** A completed visit records the actual conversation and any explicitly chosen agreement. The first completed visit or text per character per day also applies friendship, trust, and comfort changes. A later scene can acknowledge an earlier agreement. The **Dialogue tree** previews branches and effects; its **Starting relationship → What-if preview** lets you inspect other stages without changing progress.

For example, a surprise topping at Jane’s ramen shop can lead to a light exchange about different tastes. In a separate visit, Jane and the player can discuss space and plans; only an explicitly selected agreement is recorded.

```mermaid
flowchart LR
  A[First meeting] --> B[Return to a shared activity]
  B --> C[Small change or relationship need]
  C --> D[Player choices and character reactions]
  D --> E[Playful, reflective, or practical ending]
  E --> F[Remember the visit and apply eligible scores]
  F --> G[Later scenes reflect relationship progress]
```

This is **rule-based assembly from written ingredients**, not unlimited AI-generated plots. Each character currently has one relationship-need scene and two activity-based situations; Jane and Theo also have romance-aware openings. They eventually repeat. When configured, AI can vary wording within the scene, but Theo’s story-selection opening, agreed-plan resolutions, and non-date closing replies remain game-authored so the options and commitments stay clear. Live AI quality has not yet been tested with a key, and memories and agreements last only for the current session.

### How developers can edit it

In [proceduralStories.js](my-app/src/characters/proceduralStories.js), change `storyCalibration` to tune which ingredients are used:

```js
export const storyCalibration = Object.freeze({
  repeatWindow: null,           // Rotate through every authored situation.
  allowRomanticFraming: true,   // Allow romantic openings after mutual interest.
  closerVisits: 2,              // Completed visits needed for a closer disclosure.
  closerFriendship: 20,         // Friendship XP needed.
  closerTrust: 1,               // Trust needed.
})
```

With `repeatWindow: null`, the rotation includes every authored repeat situation. Set it to a positive integer to limit the rotation; a smaller number means less variety. Setting `allowRomanticFraming` to `false` uses friendship openings even after mutual interest; it does not remove existing date invitations or change relationship status.

Adjust the three `closer` thresholds to tune when characters share more personal feelings. Edit each scene's `closer` line to change what they reveal; keep it consistent with their personality and the setting.

To edit an activity scene, update its entry in [activityStories.js](my-app/src/characters/activityStories.js): the opening, first-choice reactions, two responses, two endings, and two `finishChoices` with distinct final replies. To edit a relationship-need scene, update the character's entry in `situations` in `proceduralStories.js`, including its matching endings. The `agreements` entry uses the same IDs for the saved summary and later follow-up; update both together. To add a situation, append another complete entry to the character’s list in `activityStories.js` with a unique ID; the rotation automatically includes it when `repeatWindow` is `null`. Check each line against both following choices, review every path in the dialogue tree, and add tests for the new scene’s specific facts and consequences. Follow the [conversation guidelines](my-app/docs/CONVERSATION_GUIDELINES.md), keep options within 60 characters and replies within 180 characters and 30 words, and run `npm test`. The debugger helps inspect each generated path.

Developers can also change the cast seed or override a personality in [personas.js](my-app/src/characters/personas.js) and [roster.js](my-app/src/characters/roster.js). Players currently customize their own avatar and house, choose activities and responses, and control time; they cannot edit the cast or generation settings.

**Try personality settings without changing the game:** Open **Dialogue tree → Personality sandbox**, choose a preset or toggle traits, and use **Starting relationship → What-if preview** to compare situations and projected effects. The sandbox uses temporary copies. Traits affect repeat-scene rotation and offline date acceptance; voice is displayed for AI context, but the authored tree examples do not change their wording and no AI call is made. Switching characters or resetting restores the original profile. These debugging controls are visible in the prototype and do not alter gameplay.

**Adding characters in the future:** The current cast is developer-curated. A new neighbor needs a unique roster ID and persona, a route and availability, a venue and matching interior, and authored visit and text scenes with relationship rules. An editor could eventually assemble and validate those pieces from reusable templates, or developers could keep adding complete characters in code. Either approach needs scene-specific testing, and saving would be needed to keep additions between sessions. A general-purpose character creator is not implemented yet.

**Possible player-facing additions:** Optional preferences for conversation pace or topics, a choice of available activities, and a friendship-only setting could help players shape their experience while developers retain control of the cast. These are ideas for future work, not current controls.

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

#### Follow-up — Weather becomes part of the story

**Trial:** The earlier weather controls changed the scene visually but needed manual adjustments and did not affect character interactions. **Revision:** Added a reproducible forecast for each game day and season, with manual controls retained for debugging. Rain and snow now select a specific repeat-visit situation for each neighbor, with choices and relationship effects; the forecast is fixed during the visit and the shared weather can enter memory. **Checked:** Reviewed a rainy library visit in the desktop game and added branch tests for rain and snow. **Limit:** The situations are authored and repeat, and live AI wording still needs testing with a key.

#### Follow-up — Independent neighbor plans

**Trial:** The earlier neighbors walked fixed loops. **Revision:** Added scored destination choices influenced by weather and the player’s latest interaction. Brief neighbor greetings and walk suggestions were tried and later removed. **Checked:** Tests cover street continuity, invitations, and time skips. **Limit:** Agents use local rules, stay outside, and keep their plans and invitation records only for the session.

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
