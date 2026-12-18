# Your Pixel World

**Kim Cuong Tran Dang · Health Tech · Cornell Tech**

Procedural World Building · Fall 2026

![Spring in Your Pixel World, with the school, homes and shops on either side of the crossing](my-app/docs/images/final/Dang_Kim-Cuong-Tran_Health-Tech_01_Spring.png)

[Play on Firebase](https://procedural-world.web.app/) · [48-second reel · MOV, 87 MB](https://procedural-world.web.app/media/Dang_Kim-Cuong-Tran_Health-Tech_Reel.mov) · [Illustrated guide · PDF](https://procedural-world.web.app/media/Dang_Kim-Cuong-Tran_Health-Tech_Your-Pixel-World.pdf) · [Nine PNGs](my-app/docs/images/final)

The first time you sit down with Theo at Little Chapter Library, he brings two stories. Come back on a rainy day and he has trouble concentrating near the window. He wants to move, but he worries about interrupting your reading.

**What makes a place feel familiar when you return to it?** In *Your Pixel World*, the library stays on the same corner. The light changes, neighbors choose where to walk, and the last conversation affects which one can happen next. I kept the world small so a player could notice those changes on the walk from home to the library.

## Table of contents

| In this README | What to look for |
| --- | --- |
| [Try a visit](#try-a-visit) | Meet Theo twice and see how rain changes the second visit. |
| [How the neighborhood works](#how-the-neighborhood-works) | Follow the diagram from the [physical world](#visual-design-rules-and-procedures) to [Jane’s route](#one-change-two-walks) and [a neighbor’s memory](#what-a-neighbor-remembers). |
| [Debugging layers](#debugging-layers) | Compare two versions of a conversation without changing the game. |
| [Learning journey](#learning-journey) | Trace four design decisions through early screenshots, code, and tests. |
| [Final views](#final-views) | Compare the same streets across seasons and see how the reel was made. |
| [AI-assisted development](#ai-assisted-development) | See where I used Codex and which decisions the game controls. |
| [Run locally](#run-locally) | Start the app, make an offline copy, or [publish a build](#publish-to-firebase-hosting). |
| [Credits and references](#credits-and-references) | Find the software, games, and research that informed the project. |
| [Assets and AI disclosure](ASSETS.md) | Review downloaded material, its sources, and the role of AI assistance. |

<details>
<summary><strong>Repository guides and process notes</strong></summary>

| Guide | What it documents |
| --- | --- |
| [Studio notes](STUDIO_NOTES.md) | Illustrated development journal, visual references, and design tradeoffs. |
| [Progress log](PROGRESS.md) | Earlier implementations, problems encountered, and checks at each stage. |
| [Features and controls](FEATURES.md) | Keyboard controls, settings, optional accounts, and source locations. |
| [World rules](my-app/WORLD_RULES.md) | Street boundaries, seasons, simulation equations, and rendering controls. |
| [Characters](my-app/docs/CHARACTERS.md) | How schedules, personas, venues, and relationship rules fit together. |
| [Conversation guidelines](my-app/docs/CONVERSATION_GUIDELINES.md) | The nine-turn structure, writing constraints, and a worked library scene. |
| [Dialogue implementation](my-app/docs/DIALOGUE.md) | How authored replies and optional local model calls are validated. |
| [Coding assistant guide](skills/pwb-neighborhood-dialogue/SKILL.md) | The instructions I use to keep dialogue revisions consistent. |
| [Style guide](STYLE-GUIDE.md) | The original palette and modular interface experiments. |
| [Noise equations](noise_equations.md) | The interpolation and octaves behind my early terrain studies. |

</details>

## Try a visit

1. Open **Characters & story**, give your avatar a name and a look, and choose **Begin your story**. You can play as a guest.
2. Drag to orbit and scroll to zoom. In **Street view**, walk with WASD or the arrow keys. Press Escape to return to the overview. You can also invite someone directly from their character card.
3. During the day, select **Invite Theo to Little Chapter Library**. Pick a story, share your interpretation and choose an ending. Use **Continue** after each selection, then choose a farewell. Open Theo’s circle above the game to see what he remembers.
4. Try the same library in the rain. With automatic weather on, the first two days of spring are clear and **Day 3** brings rain. After the first visit, open **World building → Day & night**, choose **Next daytime** to reach noon, then use **Time speed & skip days → Skip 1 day** until the clock shows Day 3. Visit Theo again during daylight. Open **How generated** on the weather card to see the draw behind the forecast.
5. Choose **Next nighttime**, go to **My room**, and open your phone. Completing a first visit unlocks messages with that neighbor. You can also adjust your lamp, change outfits, or sleep until morning.

At noon all three neighbors are available. Jane shares ramen at Moonlight Noodles, Theo reads at Little Chapter Library, and Mina sketches at Peach Blossom Café. **Next daytime** jumps forward to noon. Reloading starts a fresh world, including your character, friendships, and message history.

## How the neighborhood works

The street plan and the three meeting places are fixed. Four systems answer different questions about what can happen there.

```mermaid
flowchart TD
    A["Game day and season"] --> B["Sun angle and daily forecast"]
    B --> C["Who is outside and where they walk"]
    B --> D["Conditions at the start of a visit"]
    C --> E["Meet a neighbor"]
    E --> F["Select a scene"]
    D --> F
    G["Earlier visits, trust and agreements"] --> F
    F --> H["Three decisions and a farewell"]
    H --> I["Record the completed exchange"]
    I --> G
    I -->|"A strained visit can affect the next walk"| C
```

### Visual design rules and procedures

**Where am I?** I kept the streets recognizable and made each building a recipe. A house combines a body, rows of windows, a roof, and optional details. A flat roof excludes a dormer. The [neighborhood renderer](my-app/src/NeighborhoodCanvas.jsx) divides each volume into blocks using a target size of `0.5 / voxelDensity`. It groups blocks by color, house membership, and place, then draws each group with a Three.js instanced mesh. This lets the same boxes form both a broad roof and a tiny porch post. A [shared character model](my-app/src/characters/model.js) carries the player’s appearance from the street to the bedroom and the conversation portrait.

**What time is it?** A day lasts five minutes at normal speed. The season advances every 90 game days when automatic seasons are enabled. The [solar model](my-app/src/solarCycle.js) uses latitude, seasonal declination, and time of day to calculate solar altitude. Around the horizon, light fades gradually and streetlights come on. The same altitude determines dawn, day, dusk, or night, which sets each [neighbor’s availability](my-app/src/characters/roster.js).

**What changes outdoors?** The [forecast generator](my-app/src/weatherSimulation.js) hashes the day index and season into a 32-bit seed. A linear congruential generator produces repeatable draws. A draw below 0.42 brings rain, or snow in winter. A separate draw below 0.38 turns on wind. Spring Day 3 uses the key `2:spring` and draws 0.1348 for precipitation. Separate clocks accumulate puddles, snow, plant growth, and mist. Integrating wind velocity over time lets falling particles change direction without jumping across the sky.

**Where will someone go next?** At a stop, a neighbor scores every other destination on a [six-node street graph](my-app/src/characters/neighborLife.js). Familiar places, shelter, personality, and a strained encounter can each add points. A repeatable hash adds zero to four points of variation. Breadth-first search finds a route with the fewest street segments to the winner. The neighbor walks that route and pauses before choosing again. Open **Characters & story → See how neighbors decide** to inspect the three highest scores.

### One change, two walks

I ran Jane’s first planning step twice from the east street with the same spring morning, personality, and empty visit history. Only the weather input changed. The numbers below rank destinations. They never change friendship points.

| Weather input | West street | Ramen shop | Library and café | Chosen route |
| --- | ---: | ---: | ---: | --- |
| Clear | 5 | 3 | 1 | Crossroads → west street |
| Rain | 5 | 7 | 5 | Crossroads → north crossroads → ramen shop |

Rain gives both sheltered destinations four extra points. Jane already favors the ramen shop, so it wins. She walks to the street outside the shop. Going inside together requires an invitation.

![Jane’s two possible walks from East Street, with the route and scores for each forecast](my-app/docs/images/final/Dang_Kim-Cuong-Tran_Health-Tech_09_Routes.png)

<details>
<summary>Reproduce this comparison from the repository root</summary>

```sh
node --input-type=module <<'JS'
import { createNeighborLife, advanceNeighborLife } from './my-app/src/characters/neighborLife.js'
for (const weather of ['clear', 'rain']) {
  const start = createNeighborLife(0.34, 'spring')
  const { jane } = advanceNeighborLife(start, 0.341, 'spring', weather).agents
  console.log(weather, jane.path)
  console.table(jane.candidates.map(({ place, score }) => ({ place, score })))
}
JS
```

</details>

### What a neighbor remembers

The [scene selector](my-app/src/characters/conversationGoals.js) takes a snapshot of the relationship and weather at the start of an encounter. Nighttime texts have their own rotation. First meetings and unresolved tension take precedence over weather. On other return visits, rain or snow can change the shared problem. In clear conditions, the game rotates through activities and relationship needs.

Each decision presents two options. Three decisions and a closing exchange take nine spoken turns in all. In Theo’s story about a lamp left on after an argument, reading the lamp as a welcome and questioning whether it creates pressure to forgive both earn trust. I wanted room for two people to see the same thing differently.

The [relationship rules](my-app/src/characters/relationships.js) save choices, reactions, and any explicit agreement after a valid farewell. The first completed exchange with each person per day adds up to 10 friendship XP and applies that path’s trust and comfort effects. Returning later can change the memory without awarding more points. **Dialogue tree → Starting relationship → What-if preview** lets you compare branches without changing your own history.

## Debugging layers

Open **Dialogue tree** and select a character. The game clock pauses. The [viewer](my-app/src/DialogueTree.jsx) expands three decisions into eight paths before the farewell. During a visit it uses the relationship at the start of that visit and marks matching choices as **Played**. Its examples come from the authored scenes. Exploring the tree makes no model calls and leaves your game untouched.

| Toggle under **Show on the tree** | What I use it to check |
| --- | --- |
| **Character replies** | Read both responses side by side. Does the neighbor react to what the player actually chose? |
| **Relationship effects** | Compare each choice’s trust and comfort values with the totals after a valid goodbye. Daily limits and score caps can change the result. |
| **Memories & opening states** | Read the outcome and tentative impression at each ending. Expand **Other opening states** to check how a later greeting can change. |

**Try one controlled comparison.** Outside a visit, choose Theo and open **Starting relationship → What-if preview**. Set completed visits to 1, friendship to 10 XP, and previous impression to **Open**. With Theo’s original traits, switch weather from **Clear** to **Rain**. The objective changes from *Find the humor in a story* to *Find a quiet place to read*. Select a complete path, then check **Already earned points today**. The path still has an outcome, but the projected XP, trust, and comfort changes all drop to zero.

Use the **Personality sandbox** to try a preset or change one trait. Traits can change the [repeat scene rotation](my-app/src/characters/proceduralStories.js) and offline date responses. The speaking style field describes the character’s voice. The preview keeps the written lines intact. Outside the tree, **How generated** shows the forecast draws, and **See how neighbors decide** shows which destinations scored highest.

## Learning journey

**September to October · What should stay the same?** I started by changing frequency and octaves in a [terrain experiment](noise_equations.md#octaves). Those controls gave me finer or broader features, but I wanted a player to remember how to get back to a particular place. I fixed the street plan and let the houses, foliage, and light vary. In the [early spring](my-app/docs/images/neighborhood-spring.png) and [winter](my-app/docs/images/neighborhood-winter.png) views, you can follow the same road through two different palettes.

**October · What does a lighting mistake reveal?** At night, light leaked between blocks. I replaced point lights with downward spotlights, shortened their reach, tuned shadows, and slightly overlapped the cubes. The [October work log](PROGRESS.md#completed) records those changes. The [night view at 250% brightness](my-app/docs/images/2026-11-04/night-neighborhood.png) shows the result. I learned to check the seams in the geometry as well as the light settings. I did not record a matched before-and-after measurement.

**November · What counts as a conversation?** The [early ramen scene](my-app/docs/images/2026-11-04/ramen-objective.png) could remember a bowl assembled from three choices. At the library, the limits of that structure became clear. A player could choose a gentle story and [never get to read it](PROGRESS.md#small-story-arcs-and-relationship-choices). I kept the short format and rewrote the choices around what the readers saw in the story. In the [lamp scene](my-app/src/characters/conversationStories.js), two opposing interpretations each earn one trust point. That was my way of giving a thoughtful disagreement as much weight as agreement.

**December · How could I tell whether the world mattered?** When the neighbors walked fixed loops, a rainy street looked different but gave them no reason to turn. I added destination scores, then held Jane’s starting position and history constant. In the [two walks above](#one-change-two-walks), rain raised the ramen shop’s score from 3 to 7 and changed her route. The [movement test](my-app/tests/neighborLife.test.js) also checks 500 steps for jumps or departures from the street. I learned to test where a character decided to go and how they got there separately.

| October · Establishing the block | November · Moving a visit indoors |
| --- | --- |
| ![Early spring street plan with pink trees and rows of houses](my-app/docs/images/neighborhood-spring.png) | ![Early ramen shop prototype with Jane at the table and the player's portrait below](my-app/docs/images/2026-11-04/ramen-conversation.png) |

One question remains open for me. Would someone notice a neighbor’s change of plan without opening the score panel? I would show players the same morning with the weather influence switched on and off, then ask what they thought caused Jane to turn. The route test can establish that she turned. It cannot tell me what a player inferred.

### Final views

| At the crossroads | Winter on the same block |
| --- | --- |
| ![Jane and Mina on the cross street](my-app/docs/images/final/Dang_Kim-Cuong-Tran_Health-Tech_02_Crossroads.png) | ![The neighborhood with snow on its roofs](my-app/docs/images/final/Dang_Kim-Cuong-Tran_Health-Tech_07_Winter.png) |

| Moonlight Noodles | Peach Blossom Café | Little Chapter Library |
| --- | --- | --- |
| ![Jane and two bowls of ramen](my-app/docs/images/final/Dang_Kim-Cuong-Tran_Health-Tech_03_Moonlight-Noodles.png) | ![Mina with a sketchbook at the window](my-app/docs/images/final/Dang_Kim-Cuong-Tran_Health-Tech_04_Peach-Blossom-Cafe.png) | ![Theo at the reading table](my-app/docs/images/final/Dang_Kim-Cuong-Tran_Health-Tech_05_Little-Chapter-Library.png) |

The 48-second reel follows a walk, three meeting places, and two visits to Theo. The eight scene images and the reel use the project’s geometry, palettes and character models rendered offline with custom cameras, lighting and shadows. The reel condenses time and presents game dialogue with larger captions and a simulated selection. The ninth image maps the destination scores. The studio notes show the actual interface during development.

### AI-assisted development

I used Codex to help translate design decisions into code, inspect the behavior of the simulation, and prepare documentation. One recurring problem was keeping the character’s reply consistent with both choices underneath it. I wrote the constraints into a [project guide for the coding assistant](skills/pwb-neighborhood-dialogue/SKILL.md) and [conversation guidelines](my-app/docs/CONVERSATION_GUIDELINES.md). The game checks the legal options, turn count, and reward rules separately. The [tests](my-app/tests) can catch an extra turn or a duplicate reward. Reading each branch is still necessary to judge whether a reaction makes sense.

For the final documentation, Codex also helped adapt the Three.js geometry for a software renderer, draw the route comparison, and assemble the reel. The reel uses an original synthesized score created for this edit. The playable game has its own short sound cues.

The browser build uses a finite collection of authored scenes and replies. They eventually repeat. The optional [local OpenAI integration](my-app/docs/DIALOGUE.md) can vary the wording of some lines. It cannot add a destination, choose a player response, or award points. The authored version and automated fixtures establish how the game behaves without a live model. They do not establish the quality of live generated dialogue.

## Run locally

Use Node.js 24 or newer, npm, and a desktop browser with WebGL enabled. From a fresh checkout, run these commands.

```sh
cd my-app
npm ci
npm run dev
```

Open the local URL printed by Vite. Guest play needs no account or API key. For optional local AI dialogue, follow [the configuration guide](my-app/docs/DIALOGUE.md) and keep the key server-side. Restart the development server after changing your configuration.

From `my-app`, run `npm test` to check the simulation and story rules. Run `npm run build` to create `dist/`, then `npm run preview` to serve that build locally. The production build runs the authored dialogue in the browser.

For a standalone copy, run `npm run build:offline` and open `my-app/offline/Your-Pixel-World.html` in a desktop browser. You can play that file without a network connection.

### Publish to Firebase Hosting

The [hosting configuration](my-app/firebase.json) serves `dist/`. Building the game clears that folder. The two large presentation files linked above are hosted separately from the source. For a full redeployment, save copies in `Submission/` at the repository root before building. A maintainer with Firebase project access can then run these commands from `my-app`.

```sh
npm run build
mkdir -p dist/media
cp ../Submission/Dang_Kim-Cuong-Tran_Health-Tech_Reel.mov dist/media/
cp ../Submission/Dang_Kim-Cuong-Tran_Health-Tech_Your-Pixel-World.pdf dist/media/
npx firebase-tools deploy --only hosting --project procedural-world
```

## Credits and references

- **Design and development** by Kim Cuong Tran Dang. The [voxel scenes](my-app/src/NeighborhoodCanvas.jsx), [character models](my-app/src/characters/model.js), and [synthesized Web Audio cues](my-app/src/sounds.js) are built in code.
- **Software** includes React and React DOM for the interface, Three.js and OrbitControls for the world, Vite for building and serving it, Node’s test runner, ESLint, and optional Firebase authentication and profiles. [Package manifest](my-app/package.json) · [Locked versions](my-app/package-lock.json).
- **Creative references** include HoYoverse’s [*Tears of Themis*](https://tot.hoyoverse.com/en-us/) and sakevisual’s [*RE: Alistair++*](https://sakevisual.itch.io/re-alistair) for portrait framing, and Nintendo’s [*Tomodachi Life*](https://www.nintendo.com/eu/media/downloads/games_8/quick_start_guide/QuickStartGuide_3DS_TomodachiLife_EN.pdf) for personalities and everyday activity. Their reference images are identified in the studio notes.
- **Research** by Joon Sung Park and colleagues, [*Generative Agents: Interactive Simulacra of Human Behavior*](https://doi.org/10.1145/3586183.3606763), UIST 2023, informed the separation of observation, memory, and planning. This project uses explicit scores and short event records. The [research comparison](STUDIO_NOTES.md#research-to-implementation-generative-agents) explains the differences.
