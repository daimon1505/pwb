# The season you call home

A pastel, shoujo-inspired worldbuilding prototype built with React, Vite, and Three.js. Explore a voxel neighborhood, walk its streets, customize your house, and return to a bedroom as seasons, weather, and daylight change around you.

This README records how the project developed, including approaches that were set aside, problems that prompted revisions, and questions the current prototype cannot yet answer.

**Project layout:** [`my-app`](my-app) contains the latest implementation, including day/night, house customization, and streetlights. The accidentally nested `pwb/` copy has been consolidated into this repository root. Earlier stages remain in Git history. See the [feature guide](FEATURES.md) for controls and setup details.

## Project question and design position

**How can a small digital neighborhood feel like home through changes in atmosphere, time, and personal space?**

The project has moved from procedural terrain experiments toward a specific setting: a school, everyday shops, streets, houses, and a bedroom. Looking back at that shift, the central question is less about generating more terrain and more about what makes a place recognizable as conditions change. The same neighborhood can be seen from above, walked through at street level, and experienced from inside a room.

Pastel colors, simplified voxel architecture, and seasonal furnishings establish an inviting mood. House customization introduces personal choice within a shared visual language. These are design intentions, not evidence that visitors already feel attachment to the world. There are no documented user studies yet, and a convincing atmosphere does not by itself establish a sense of home.

## Development record

This is a retrospective assembled from commits, retained source files, and project notes. Commit dates identify recorded milestones, not the exact date of every experiment. Where the archive lacks a failed version, screenshot, or measurement, that gap remains visible here.

| Recorded milestone | Experiment or change | Contribution |
| --- | --- | --- |
| September 2, 2026 · `fe20dc9` | React setup, learning resources, and the initial visual style guide. | Establishes the technical starting point and an interest in soft colors and modular creative-tool controls. |
| September 9 · `411b49c` | Added [noise equations](noise_equations.md) describing shared 2D/3D terrain generation. | Makes parameter changes explainable: frequency, octaves, shaping, amplitude, and resolution affect the same field. |
| October 6 · `a08ec0d` | Added Firebase setup notes. | Documents work toward accounts and data storage; this milestone alone does not establish saved worlds. |
| October 7 · `108afa1`, `4fc36e2` | Recorded the neighborhood, bedroom, street navigation, seasonal weather, and illustrated rules; moved the README to the root. | Shifts the focus from abstract fields to recognizable places. Earlier terrain and erosion components remain in the source but are outside the world interface. |
| October 21 · `f503669` | Added the nested snapshot with a light interface, configurable house, day/night cycle, automatic seasons, and streetlights. | Adds change over time and architectural choice. The [progress notes](PROGRESS.md) also record a lighting problem and its revisions. |

## Trials, errors, and revisions

### 1. From procedural fields to a recognizable place

**Trial.** The [noise study](noise_equations.md) connects a 2D color map to a 3D displaced surface. The retained [erosion experiment](my-app/src/SimulationCanvas.jsx) adds rainfall, downhill water transfer, erosion, deposition, and evaporation.

**Limit.** Those components explore how a surface changes, but do not provide the streets, destinations, or domestic interior found in the later project. The archive does not contain a comparative user test or a written decision log explaining the pivot.

**Revision and lesson.** The later interface uses a fixed neighborhood assembled procedurally from voxels. The terrain experiments were set aside rather than incorporated into the town. This narrows the project to a place whose identity can remain stable while its atmosphere changes. Procedural construction here does not mean that every visit generates a different town.

### 2. From seasonal presets to passing time

**Trial and limit.** The October 7 version lets the visitor choose a season and run separate weather simulations. Its view is labeled as an afternoon. Choosing a preset changes the scene, but does not create the daily rhythm of daylight fading or a room becoming illuminated after dark.

**Revision.** The October 21 [time controls](my-app/src/App.jsx) and [solar model](my-app/src/solarCycle.js) add five-minute days, season-dependent daylight, and automatic advancement after 90 simulated days. The bedroom lamp and streetlights respond to darkness.

**Tradeoff.** A season takes 7.5 real hours at normal speed, much longer than a short presentation. Faster playback and day skips make transitions accessible. Whether these timings feel calm or simply too slow remains an open design question. The calendar and weather also use separate clocks: skipping a day does not simulate a full day's rainfall or plant growth.

### 3. Streetlight leakage and voxel seams

**Problem recorded.** The [October 21 progress notes](PROGRESS.md) describe unwanted streetlight leakage and a revision from point lights to downward spotlights.

**Revision.** The notes record shadow tuning, tighter light distance and falloff, and slight overlap between neighboring cubes. The [neighborhood source](my-app/src/NeighborhoodCanvas.jsx) implements shadow-casting spotlights; comparing the snapshots also shows the shared cube size changing from `0.98` to `1.001` to close gaps that shadow rays could pass through.

**Lesson and remaining cost.** The lighting problem involved both the light and the geometry receiving it. The repair makes those systems work together, but shadow-casting lights add rendering cost. The archive records reduced leakage, not a measured guarantee that it is eliminated at every density or brightness. There are no saved before/after night images or frame-rate measurements to establish that yet.

### 4. A softer interface and bounded customization

**Starting point.** The [initial style guide](STYLE-GUIDE.md) combines pastel accents with a dark canvas and borrows modular control-panel ideas from TouchDesigner and Max/MSP.

**Revision.** The October 21 version changes the interface shell to light pastel colors and adds choices for house height, roof, porch, chimney, and dormer. House colors remain within the established palette; the flat roof disables the dormer option.

**Reflection.** These changes bring the interface and architectural choices closer to the world's visual direction. They also expose a tension: a curated palette keeps the neighborhood coherent while limiting personal expression. Pastels, cottages, and seasonal decoration can still read as familiar cozy-world conventions. More customization alone will not establish what is particular about this home or its inhabitants.

### 5. Accounts are not yet continuity

**Trial.** Firebase authentication and basic profile creation are implemented.

**Unresolved result.** The [profile code](my-app/src/profile.js) stores account information, not the customized house, weather, or world clock. Reloading resets the world even after signing in.

**Lesson.** Identity and persistence are separate pieces of work. For a project about returning home, this is a conceptual limitation as well as a technical one: the place cannot yet retain the visitor's changes between visits. Save/load remains future work.

## Visual record

These archived images belong to the October 7 stage. They document the neighborhood and domestic scale before the light interface, house controls, and day/night additions; they are not screenshots of the latest build or evidence of the streetlight repair.

| Neighborhood in spring | Bedroom in winter |
| --- | --- |
| ![October 7 spring neighborhood overview, with fixed streets, school, shops, and houses.](my-app/docs/images/neighborhood-spring.png) | ![October 7 winter bedroom, with seasonal bedding and snow visible outside the window.](my-app/docs/images/room-winter.png) |

The [illustrated world guide](my-app/WORLD_RULES.md) includes more views and the earlier interaction rules. That guide is dated October 7; use the [October 21 feature guide](FEATURES.md) and source for the later time and house controls.

## References and what has been transformed

The repository documents technical learning and broad visual influences more clearly than specific design precedents. These should not be treated as equivalent kinds of research.

| Reference already in the project | Connection to the work | Remaining gap |
| --- | --- | --- |
| TouchDesigner and Max/MSP, named in the [style guide](STYLE-GUIDE.md) | Modular control groups translate into collapsible panels for world settings. | The interface is not a patching system; the movable nodes proposed in the guide are not implemented. |
| Shoujo-inspired visual direction, named in the project description | Pastel palettes, furnishings, and seasonal decoration carry this direction into the world. | No particular work, creator, scene, or formal analysis is documented. This is an aesthetic description, not yet a developed precedent study. |
| [Three.js/React learning resources](Tutorials/ThreeJS-React-Resources.md) and [noise equations](noise_equations.md) | Support the rendering experiments and make the procedural operations inspectable. | Technical resources explain how the prototype is built; they do not establish why its spatial and visual decisions are distinctive. |

A next research step is to choose specific precedents and record the work and creator, a cited image or passage, the spatial or temporal idea being studied, and the decision it changes in this project. That research is still to be done; adding names retrospectively would not demonstrate a process that was never recorded.

## Methodology and next experiments

The existing record shows parameter experiments and implementation revisions, but lacks consistent before/after captures and observation logs. To make the next iteration assessable, use the same sequence each time: **question → starting settings → one change → observation → decision → remaining issue**. Record the build or commit and retain unsuccessful results alongside successful ones.

The following are proposed experiments, not completed tests:

| Question | Comparison to record | Basis for a decision |
| --- | --- | --- |
| Does the lighting repair hold up? | Capture the same night view at 1× and 4× voxel density, with streetlight brightness at 25% and 250%. Record device and frame rate. | Compare leakage, shadow seams, street visibility, and rendering cost. |
| Is passing time perceptible at a useful pace? | Record the same location through dawn, day, dusk, and night at normal and accelerated speeds. | Check whether transitions are legible without reading the controls and whether a short visit reveals meaningful change. |
| Do weather controls communicate their effects? | Keep season and camera fixed; play, pause, and reset one simulation at a time. | Compare visible change, elapsed time, and whether unrelated simulations retain their state. |
| What makes this place feel personal? | Ask visitors to explore, change their house, enter the bedroom, and describe what they recognize as their own. | Record their words and points of confusion; distinguish attachment from simply liking the colors. |

The next documentation pass should add the missing night comparisons, a specific precedent analysis, and visitor observations. This would make the relationship between research, trial, and design decision visible, rather than relying on a finished feature list.

## Current prototype and limits

The October 21 version supports neighborhood overview, street-level walking, an enterable bedroom, house architecture controls, four seasons, day/night, streetlights, independent weather simulations, rendering controls, and basic accounts. Detailed options are in the [feature guide](FEATURES.md).

- The neighborhood layout is fixed. Only the bedroom is enterable; NPC stories, quests, shopping, and other interiors are not implemented.
- World state and time reset on reload. There is no world save/load or offline progress.
- Weather is a visual approximation. Rain and humidity do not drive plant growth, and humidity does not change puddle drying.
- Additional simulated snow covers selected original buildings, not every expanded-neighborhood roof.
- Higher voxel density, render resolution, and streetlight shadows increase rendering work. Performance across devices has not been documented.
- [Progress notes](PROGRESS.md) report a successful production build and whitespace check for the October 21 work, with a large-bundle advisory. They do not establish visual regression coverage or a dedicated gameplay test suite.

## Run locally

Use Node.js 20.19+ in the 20.x series or 22.12+, npm, and a browser with WebGL support. From this repository root, select the latest snapshot:

```sh
cd my-app
npm ci
```

Create `.env.local` inside `my-app` using your Firebase web-app configuration:

```dotenv
VITE_FIREBASE_API_KEY=your-web-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-web-app-id
```

Firebase initializes at startup, so valid configuration is required even when exploring without signing in. For accounts, enable Email/Password sign-in, authorize the development hostname, and configure Firestore access for user profiles. `VITE_` values are included in the browser bundle; they must not contain service-account credentials. Local environment files, dependencies, and generated builds are ignored by Git.

```sh
npm run dev      # Open the local URL printed by Vite
npm run build    # Create dist/; this does not deploy the site
npm run preview  # Preview a production build
npm run lint     # Run ESLint
```

Restart Vite after changing environment variables. There is no dedicated test script in the current package. Earlier documentation reports lint issues in the unused legacy `GeoCanvas.jsx` component; a successful build is not the same as a clean lint result.

Drag to orbit and scroll to zoom. Click your house to enter the bedroom. In street view, click the preview to focus it, then use WASD/arrows or the on-screen buttons; Escape returns to overview. Weather simulations start paused and have separate play/pause/reset controls. Manual season selection pauses automatic seasonal advancement until it is enabled again.

## Source map

| File | Role |
| --- | --- |
| [App.jsx](my-app/src/App.jsx) | Shared state, navigation, calendar, and controls |
| [NeighborhoodCanvas.jsx](my-app/src/NeighborhoodCanvas.jsx) | Voxel architecture, house options, labels, and streetlights |
| [RoomCanvas.jsx](my-app/src/RoomCanvas.jsx) | Bedroom, seasonal furnishings, and lighting |
| [solarCycle.js](my-app/src/solarCycle.js) | Season-dependent sunlight and twilight |
| [weatherSimulation.js](my-app/src/weatherSimulation.js) / [weatherScene.js](my-app/src/weatherScene.js) | Weather rules, independent clocks, and visible effects |
| [streetView.js](my-app/src/streetView.js) | Ground-level movement and street boundaries |
| [worldShaders.js](my-app/src/worldShaders.js) | Shared rendering effects |
| [PROGRESS.md](PROGRESS.md) | October 21 implementation and verification record |

Keep this README as the project argument and development record. When making a revision, document what prompted it, what changed, and what evidence supports the result, alongside updates to the relevant feature guide.
