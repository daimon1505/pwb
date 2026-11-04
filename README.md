# The season you call home

A pastel voxel neighborhood where you can create a character, shape your surroundings, and get to know the people who live there. The project combines worldbuilding with short, visual conversations about ordinary shared activities: eating ramen, reading, and taking a café break.

## 1. Basis and foundation

My ideas came from dating simulation games, including **Tears of Themis**, and the way they let the player step into a character’s role. A conversation becomes an event through the person on screen, the player’s responses, and the place around them. I want to bring that feeling into a small neighborhood that the player can also explore and customize.

The question guiding the project is: **How can a digital neighborhood feel personal through both the places I shape and the relationships I build?**

### Reference: Tears of Themis

<img src="my-app/docs/images/references/tears-of-themis-dialogue.png" width="300" alt="Supplied Tears of Themis reference: a large character against an outdoor setting, with the player's portrait beside a translucent dialogue box.">

*Reference image supplied for this project. Game: [Tears of Themis — HoYoverse / miHoYo](https://tot.hoyoverse.com/en-us/).*

**Picture debrief.** The other character occupies most of the screen, while the player’s smaller portrait appears beside the dialogue. The name label identifies the speaker, and the setting remains visible behind the exchange. The composition makes a conversation feel directed toward the player while giving the player a visible presence of their own.

**What I take from it.** My game keeps the conversation partner facing the viewer and places the player’s avatar at the left of the chatbox. Response choices let the player participate in the exchange. The surrounding scene explains where the meeting happens.

### Reference: RE: Alistair++

<img src="my-app/docs/images/references/re-alistair-dialogue.png" width="480" alt="Supplied RE: Alistair++ reference: Merui's portrait overlaps the left of a framed dialogue box, with another character in a school hallway behind it.">

*Reference image supplied for this project. Game: [RE: Alistair++ — sakevisual](https://sakevisual.itch.io/re-alistair).*

**Picture debrief.** The hallway, central character, and bottom dialogue frame are readable together. The player portrait overlaps the box, and the speaker’s name sits on its edge. This gives a clear arrangement for showing a place, two participants, and a conversation within one frame.

**What I take from it.** This reference helped shape the bottom dialogue frame, overlapping player portrait, and speaker label. I translated that arrangement into simple voxel figures, pastel colors, and everyday neighborhood interiors. The visual-novel composition connects to an explorable world: selecting a meeting place in the neighborhood leads to a conversation inside it.

### How those references became my prototype

![Current voxel conversation with Jane seated across a ramen-shop table; the player portrait overlaps the lower-left dialogue frame.](my-app/docs/images/2026-11-04/ramen-conversation.png)

*Current local prototype, November 4, 2026: meeting Jane inside Moonlight Noodles.*

The reference images suggested a conversation layout; the voxel prototype gives it a spatial setting. Jane sits across a table, the bowls rest between us, and the shop’s lanterns and kitchen counter establish the activity. The same character model is used for the player’s portrait and their avatar in the world.

This arrangement developed through trial and revision. Earlier versions put the social controls below the game, then showed characters holding props in front of storefronts. That made eating ramen look like standing in the street. Moving the activity indoors, placing objects on tables, and bringing the story controls into a side tab made the setting and action more consistent.

The pastel direction also draws on the project’s [initial style guide](STYLE-GUIDE.md), which names TouchDesigner and Max/MSP as references for modular controls. Those ideas appear in grouped, collapsible world settings. The game’s current focus is on recognizable places, a visible player, and optional friendship or romance. Whether those elements create lasting attachment still needs playtesting.

## 2. How to play

### Start your character and explore

1. Open the game and choose **Characters & story** in the right panel. On a phone, this panel sits below the game.
2. Enter a name, choose your hairstyle and colors, and select **Begin your story**. Your voxel avatar appears in the neighborhood and bedroom. You can edit your character later.
3. Drag the neighborhood to look around and scroll to zoom. Click your house, or select **Enter your room**, to visit the bedroom.
4. Select **Enter street view** to walk with **WASD**, the **arrow keys**, or the on-screen controls. Drag to turn; **Escape** returns to the overview.
5. Switch to **World building** to change your house, season, time, weather, and rendering settings. Switching tabs keeps your edits and progress during the visit.

![Current neighborhood showing the library, café, and ramen-shop meeting markers.](my-app/docs/images/2026-11-04/neighborhood.png)

*The neighborhood is a fixed layout built from voxels. Meeting markers connect its buildings to the activities inside.*

### Meet the neighbors

Click a meeting building or its rooftop marker, or select an activity in **Characters & story**.

| Character | Where you meet | Activity | Available | Relationship options |
| --- | --- | --- | --- | --- |
| Jane | Moonlight Noodles | Eat ramen in a booth | Day, dusk, night | Friendship; optional date invitation |
| Theo | Little Chapter Library | Read at the library table | Dawn, day | Friendship; optional date invitation |
| Mina | Peach Blossom Café | Share a break at the window table | Day, dusk | Friendship |

Choose a response in the dialogue box. Your reply appears first; **Continue** advances to the other character’s answer. **Conversation history** shows the lines you have already read. **Leave for now** returns to the neighborhood without awarding progress for an unfinished activity.

Completing an activity adds **10 friendship points**, once per character per simulated day. At 10 points you are acquaintances, at 20 friends, and at 40 close friends; the score stops at 100. After a previous completed visit, Jane and Theo offer an optional date invitation. Friendship choices keep the relationship on the friendship path.

**Your story so far** shows completed shared moments and friendships. Each character card also shows visit counts and the most recent memory. To revisit after completing an activity, use **World building → Seasons & time → +1 day**, or wait for the next day. The calendar and world controls pause while a conversation is open; you can still switch tabs.

![Current game layout with a ramen conversation in the main frame and character setup, progress, and cards in the right-side story tab.](my-app/docs/images/2026-11-04/game-and-story-tab.png)

*The main frame carries the conversation; the right panel switches between the story and worldbuilding tools.*

### Example places and activities

| Reading with Theo | A café break with Mina |
| --- | --- |
| ![Theo seated at a library table with an open book, shelves, and a reading lamp.](my-app/docs/images/2026-11-04/library-conversation.png) | ![Mina seated at a café window table with coffee, a sketchbook, and a pastry.](my-app/docs/images/2026-11-04/cafe-conversation.png) |
| Bookshelves, a reading lamp, and an open book establish the library. | Windows facing the street connect Mina’s observations to the neighborhood. |

These are composed indoor conversation scenes. Free walking inside the shops, longer story routes, and quests are future work. World settings, character details, and relationships currently **reset when the page reloads**, including when signed in.

## 3. Technical breakdown — how it was built

The app lives in [`my-app`](my-app). It uses **React** for the interface and shared state, **Three.js** for the 3D scenes, **Vite** for development and builds, and **Firebase** for authentication and basic account profiles. The versions used by the project are recorded in [`package.json`](my-app/package.json) and its lockfile.

### Constructing the world and characters

The neighborhood is assembled in code from box geometry. Buildings, roofs, windows, roads, trees, and signs use fixed coordinates. Repeated neighborhood blocks are grouped into Three.js **instanced meshes**, which let many cubes share geometry and material. Voxel density changes the size and number of blocks while retaining the building shapes. Procedural construction produces this designed town layout; it does not generate a new map each visit.

The characters share a cube-built model with interchangeable hairstyles and colors. Portraits render that model in their own small canvases. The street camera follows the visible player, while the conversation scenes use a seated pose and place activity props on the table. React’s dialogue frame sits over the 3D interior, keeping text and response buttons accessible as ordinary interface controls.

### Connecting places to stories

The main interaction follows this sequence:

```text
Click a building / choose an activity
  → resolve its venue and character
  → check player setup, availability, and today's visit
  → open the matching indoor scene
  → choose a reply → show the player's line → Continue → show the reply
  → finish the exchange → update friendship, visit count, and memory
  → return to the neighborhood
```

[`venues.js`](my-app/src/characters/venues.js) connects place names, map coordinates, and interior types. [`roster.js`](my-app/src/characters/roster.js) defines the cast, schedules, activities, and branching dialogue. [`relationships.js`](my-app/src/characters/relationships.js) handles the allowed transitions and rewards, including rejecting invalid choices and repeat rewards on the same day.

The dialogue is authored in advance. Characters do not call an AI model or invent responses. Developers curate the cast in source; players customize their own avatar. Future character curation will remain a developer feature. See the [character guide](my-app/docs/CHARACTERS.md) for the current editing structure.

### Time, atmosphere, and continuity

[`App.jsx`](my-app/src/App.jsx) holds the shared world and story state. One simulated day takes five real minutes at normal speed, and a season lasts 90 simulated days. A latitude-based [solar calculation](my-app/src/solarCycle.js) changes light direction, daylight, and twilight by season. The bedroom and neighborhood share time and settings.

Weather uses separate simulation clocks for rain, snow, wind, plant growth, and fog. Each can play, pause, and reset independently. Skipping a calendar day does not advance a full day of weather. These systems produce simplified visual changes rather than a complete climate or ecosystem simulation.

Firebase currently handles sign-in and a basic profile record. House settings, the world clock, and relationships remain in page state; saving and restoring a visit is still unimplemented.

| Main source | Responsibility |
| --- | --- |
| [App.jsx](my-app/src/App.jsx) | Shared state, calendar, navigation, and right-side tabs |
| [NeighborhoodCanvas.jsx](my-app/src/NeighborhoodCanvas.jsx) / [RoomCanvas.jsx](my-app/src/RoomCanvas.jsx) | Neighborhood geometry, clickable buildings, bedroom, and lighting |
| [streetView.js](my-app/src/streetView.js) | Walking boundaries, movement, and follow camera |
| [model.js](my-app/src/characters/model.js) / [CharacterPortrait.jsx](my-app/src/CharacterPortrait.jsx) | Shared voxel characters and live portraits |
| [StoryFrame.jsx](my-app/src/StoryFrame.jsx) / [activityScene.js](my-app/src/characters/activityScene.js) | Speaker turns, choices, history, and indoor meeting scenes |
| [RoleplayPanel.jsx](my-app/src/RoleplayPanel.jsx) | Player setup, character cards, and progress display |
| [weatherSimulation.js](my-app/src/weatherSimulation.js) / [weatherScene.js](my-app/src/weatherScene.js) | Weather rules, clocks, and visible effects |
| [Tests](my-app/tests) | Dialogue branches, relationships, avatars, venue links, and scene cleanup |

## 4. Progress updates by class

These updates are grouped by the dated work available in Git history and [project notes](PROGRESS.md). The dates identify recorded milestones for class review; exact class numbers and work from undocumented sessions are not reconstructed. The October 6 Firebase preparation is included with the October 7 update.

### September 2, 2026 — Getting the foundation running

**Work recorded:** React setup, learning resources, and an initial visual style guide (`fe20dc9`). I established a browser-based starting point and a palette of pastel accents with modular controls.

**Trial and limitation:** The style guide combined soft colors with a dark canvas. It provided a direction for the interface, but the repository at this point did not demonstrate the later neighborhood or relationship system.

**Next direction:** Use rendering experiments to learn how parameters can change a world. The [React and Three.js resources](Tutorials/ThreeJS-React-Resources.md) record that technical foundation.

### September 9, 2026 — Noise and simulation experiments

**Work recorded:** [Noise equations](noise_equations.md) describing frequency, octaves, shaping, amplitude, and resolution (`411b49c`). The retained terrain and erosion components also show experiments with displaced surfaces, water movement, erosion, and evaporation.

**What the experiment exposed:** A changing surface can demonstrate procedural rules, but it does not supply recognizable destinations or a place for a character to inhabit.

**Revision:** The later world uses a fixed voxel neighborhood. The terrain experiments remain in the source as earlier studies and are no longer part of the active interface. The archive does not contain a precise date or comparative user test for that pivot.

### October 7, 2026 — From terrain to a neighborhood

**Work recorded:** Neighborhood buildings, an enterable bedroom, street navigation, seasonal weather, and illustrated rules (`108afa1`, `4fc36e2`). Firebase setup notes were added the day before (`a08ec0d`).

| Archived neighborhood | Archived bedroom |
| --- | --- |
| ![Archived October 7 spring neighborhood, before the current meeting markers and story interface.](my-app/docs/images/neighborhood-spring.png) | ![Archived October 7 winter bedroom, showing seasonal furnishings.](my-app/docs/images/room-winter.png) |

*These are archived October 7 views, not screenshots of the current interface.*

**Result and limit:** Recognizable buildings and domestic details gave the world a more specific identity. Seasonal presets changed the atmosphere, but selecting a preset did not yet establish the daily rhythm introduced later. Account work also did not amount to saving the world.

**Next direction:** Make time visible and give players more control over their house.

### October 21, 2026 — House customization, passing time, and lighting repairs

**Work recorded:** House height, roof, porch, chimney, and dormer controls; a lighter interface; day/night; automatic seasons; and streetlights (`f503669`).

**Problem and revision:** The progress notes record light leaking through the voxel buildings. The revision uses downward spotlights, tuned shadows and falloff, and slightly overlapping cubes to close seams. This showed that lighting and the geometry receiving it had to be adjusted together. The notes do not include controlled before/after images or measured performance results.

**Another tradeoff:** A 90-day season takes 7.5 real hours at normal speed. Faster playback and day skips make the changes visible in a short demonstration. The appropriate pace still needs testing with players.

**Remaining limit:** Authentication exists, but reloading still loses the customized world. Saving a place is a separate task from identifying its visitor.

### November 4, 2026 — Roleplay, visual conversations, and meaningful locations

**Work recorded:** Repository consolidation (`c5444b6`), followed by the current local character and story iterations. The latest social features are documented in the working files and [progress notes](PROGRESS.md).

| Trial or problem | Revision | What it changes |
| --- | --- | --- |
| The neighborhood had places to explore but no shared character activities. | Added Jane, Theo, and Mina, authored dialogue, friendship, and optional romantic interest. | Gives players a reason to meet someone and return. |
| Player identity was text-based and initially included gender selection. | Added a visible voxel avatar and appearance controls, then removed the gender selector. | The player introduces themselves through a name and look. |
| Social interactions sat below the main world view. | Moved conversations into the game frame and character/progress controls into a right-side tab. | Keeps the scene, dialogue, and story tools together. |
| The conversation composition needed a clearer player presence. | Used the supplied visual-novel references to place the player portrait at the left of the bottom chatbox. | Both participants remain visible while taking turns. |
| Holding ramen in front of a storefront looked like eating in the street. | Added seated interiors and placed props on tables; turned the bookshop into Little Chapter Library. | Eating, reading, and sketching now happen in appropriate places. |
| Meeting places and the story needed to connect. | Linked building clicks, character cards, and interior scenes through shared venue definitions. | A location on the map opens its corresponding activity. |

**Verification recorded:** Twelve automated tests pass. They cover dialogue paths, relationship rules, appearance, movement, venue links, seated models, table props, reduced motion, and scene cleanup. Desktop/mobile checks cover tabs, entrances, conversations, history, completion, cancellation, and layout. The production build and changed-code lint pass. The build still reports a large JavaScript bundle; full-project lint has five existing errors in the unused `GeoCanvas.jsx` component.

**What remains open:** The conversations are short and repeatable. Relationship points measure completed interactions, not nuanced character memory. There are no recorded visitor studies showing whether the current presentation makes the relationships or neighborhood feel personal.

### What to record after each next class

For each class update, add the **date, question, trial, screenshot, observation, revision, and next step**. Keep an unsuccessful result when it explains a decision. Screenshots should identify their date and whether they show an experiment or the current build.

The next useful comparisons are dialogue readability on different screens, whether players understand how to revisit characters, and whether the same character feels familiar across multiple activities. Longer stories, developer cast curation, and saved progress are the next development directions.

## 5. Run the project locally

Use Node.js **22.13+ in the 22.x series, or 24+**, npm, and a browser with WebGL. From the repository root:

```sh
cd my-app
npm ci
```

Create `my-app/.env.local` with your Firebase web-app configuration:

```dotenv
VITE_FIREBASE_API_KEY=your-web-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-web-app-id
```

Firebase initializes at startup. Configure its web app before running; enable Email/Password authentication and the appropriate Firestore profile access if you want accounts. Keep server credentials out of `VITE_` variables, which are included in the browser bundle. Local environment files are ignored by Git.

```sh
npm run dev      # Open the local URL printed by Vite
npm run build    # Build dist/ without deploying
npm run preview  # Preview the production build
npm test         # Run the automated tests
npm run lint     # Check the project with ESLint
```

Restart Vite after changing environment variables. See [FEATURES.md](FEATURES.md) for detailed controls and setup, [WORLD_RULES.md](my-app/WORLD_RULES.md) for world rules, and [CHARACTERS.md](my-app/docs/CHARACTERS.md) for developer curation.

## Image and reference notes

The two dating-simulation screenshots were supplied as design references and are included here for analysis; their artwork belongs to the respective game creators. They are documentation images, not assets used in the playable game. The November 4 example pictures are captures of this local prototype. The October 7 pictures are retained as historical evidence. All images are stored in [`my-app/docs/images`](my-app/docs/images), so the README does not depend on temporary screenshot paths.
