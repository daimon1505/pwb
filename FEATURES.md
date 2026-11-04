# The season you call home

**Start here: [World Rules — illustrated guide](my-app/WORLD_RULES.md)** · Places, controls, seasons, and simulation behavior.

A light, pastel, shoujo-inspired worldbuilding prototype built with React, Vite, and Three.js. Explore a voxel neighborhood, walk its streets, customize your house, enter your bedroom, and watch seasons, weather, plants, and the time of day reshape the world.

## Features

- A neighborhood with a school, mall, café, noodle restaurant, bakery, library, florist, boutique, houses, and apartments.
- Permanent school and home signs, plus hover names for other buildings.
- An enterable bedroom with seasonal lighting, bedding, and decorations.
- Neighborhood overview and ground-level street view.
- Spring, summer, autumn, and winter shared across views, with an optional automatic 90-day seasonal cycle.
- A continuous five-minute day/night cycle with season-aware solar lighting and a circular in-game progress display.
- Time controls for 1×–120× playback and instant half-day, one-day, and seven-day skips.
- House architecture controls for stories, roof shape, porch style, chimney, and roof dormer.
- Automatic nighttime streetlights with selectable behavior, light tone, and brightness up to 250%.
- Independent rain, snow, wind, plant-growth, and fog/humidity simulations with play/pause and reset.
- Voxel-density and render-resolution sliders.
- Distance-driven and ambient-occlusion shader options.
- Collapsible control sections.
- Firebase email/password authentication and basic user profiles.
- Player name and appearance, developer-curated neighbors, shared activities, brief branching conversations, friendship, and optional romantic interest.

The neighborhood is constructed procedurally from a fixed layout. This is an exploration and simulation prototype; extended NPC stories, quests, shopping, and free movement inside shops are not implemented. Three indoor encounters with generated dialogue are available through their neighborhood buildings.

## Characters and relationships

Use the right-side tabs to switch between **World building** and **Characters & story**. In the story tab, choose your name, hairstyle, skin tone, hair color, and outfit with a live voxel preview. The same tab shows shared moments, friendship levels, visit counts, and recent memories. Tab switches preserve your setup and progress; on a phone, the tabbed panel sits below the game. You can edit your name and appearance later. Your avatar appears in the neighborhood and bedroom; street view follows you as you walk with WASD/arrows or the on-screen controls. Appearance and walking position remain consistent when you switch views during the visit.

- The neighbors now have matching 3D portraits and distinct cube-built models: Jane with long hair, Theo with a blue jacket, and Mina with a bob. Activity props belong to the indoor tables.
- **Jane:** eat ramen in a booth inside Moonlight Noodles during day, dusk, or night.
- **Theo:** read at Little Chapter Library at dawn or during the day.
- **Mina:** take a break at the window table inside Peach Blossom Café during day or dusk.

Click a meeting building or its rooftop marker, or use the character’s activity card in the story tab. The main game frame opens a visual-novel-style scene: the neighbor sits across a table from you inside the location, and your voxel portrait sits at the left of a translucent dialogue box along the bottom. Read dialogue, choose a response, and use **Continue** to move from your spoken reply to theirs. **Conversation history** opens the transcript inside the same frame. Completing an activity adds friendship once per character per simulated day; leaving early does not. The calendar pauses until you leave the story scene, including its closing dialogue. You can switch sidebar tabs during a conversation; world controls stay paused until you return. After one previous shared activity, Jane and Theo can accept an optional date invitation. Mina's route is friendship-only. Romance always requires your explicit choice.

Revisit anytime for a new conversation; use **+1 day** for another friendship reward. Resolve three choices toward the visible goal, then choose a closing response. Every completed visit ends in nine spoken lines, counting both speakers, with no further options. Relationships and player identity survive switching between room and neighborhood, but reset on reload. Dialogue uses stable random personalities and compact shared memories. Two game-controlled options at each beat shape a small story: different tastes with Jane, interpretations of a passage with Theo, or an imperfect sketch with Mina. Choices affect trust and comfort; respectful disagreement and boundaries are valid responses. The closing screen records the perspectives and ending. Scores apply once per day, while later visits still update memories and tentative impressions. There is no typing box. Connect a local OpenAI key using the [dialogue setup](my-app/docs/DIALOGUE.md); without it, scenes use a clearly labeled offline demo with finite authored story scenes. Configured-provider failures show a retry control. Players cannot edit the cast; developers curate it in [the roster](my-app/src/characters/roster.js), following the [character guide](my-app/docs/CHARACTERS.md).

## Run locally

### Requirements

- Node.js 20.19+ within the 20.x series, or Node.js 22.12+ (as required by the installed Vite version).
- npm.
- A browser with WebGL support.
- Firebase web-app configuration for the current startup code, which initializes Firebase unconditionally.

From the repository root:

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

Use the values supplied by your Firebase project. `.env.local` is ignored by Git. `VITE_` values are included in the browser bundle; do not put service-account credentials or other server secrets in them.

For account features, enable Email/Password sign-in, authorize your local development hostname in Firebase Authentication, and configure Firestore access for the user profile documents. The app also initializes a Storage client, although file uploads are not part of the current world interface.

Start the development server:

```sh
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`. Restart Vite after changing environment variables. Exploring the world does not require signing in, but the current app still needs valid Firebase configuration to initialize.

## Controls

| Mode / control | Action |
| --- | --- |
| Overview or room: drag | Orbit the camera |
| Overview or room: scroll | Zoom |
| Click your house or its sign | Enter your room |
| Enter your room / Neighborhood | Switch between inside and outside |
| Hover over another building | Show its name |
| Enter street view | Switch to ground level |
| Street view: drag | Look around |
| Street view: W/S or Up/Down | Walk forward/backward |
| Street view: A/D | Step sideways |
| Street view: Left/Right | Turn |
| Street view: on-screen buttons | Move or turn without a keyboard |
| Escape with preview focused / Exit street view | Restore the overview |
| Section heading or +/− | Open or minimize controls |
| Day/night dial | View progress through the current five-minute day |
| Cycle speed | Run time at 1×, 5×, 30×, or 120× |
| Next day/night | Advance half a simulated day |
| +1 day / +7 days | Advance the seasonal calendar |

Click the preview to focus keyboard movement after using another control. Street movement stays within connected road corridors.

## Seasons and simulations

| Simulation | Available seasons |
| --- | --- |
| Rain | Spring, summer, autumn |
| Snow | Winter |
| Wind | All seasons |
| Plant growth | Spring, summer |
| Fog & humidity | Winter |

Each simulation starts paused. Play advances its own clock; pause holds its current result. Reset clears and pauses only that simulation while retaining its slider settings. Unsupported seasons disable controls and hold progress until a supported season returns.

- **Rain:** slowly fills visible street puddles. Set intensity to zero while playing to dry them.
- **Snow:** adds snow layers; temperatures above freezing introduce melting. Winter’s preset snow remains after reset.
- **Wind:** steers playing rain and snow, carries leaves, and sways plants.
- **Plant growth:** adds up to 24 neighborhood plants. At the default 50% speed, one plant appears about every 42 seconds in spring or 52 seconds in summer. There are no simulated room plants.
- **Fog/humidity:** gradually builds or clears winter mist. The room shows mist beyond its window.

Seasons, time, rendering settings, house architecture, streetlights, and simulation progress carry between views during the page session. Reloading resets the world; authentication does not provide world save/load.

## Seasons and day/night

- One simulated day lasts five real minutes at normal speed.
- A season lasts 90 simulated days. At uninterrupted 1× speed, that is 7.5 real hours.
- Automatic seasons are enabled by default. Manually choosing a season pauses automatic seasonal advancement until it is enabled again.
- The in-game HUD shows the current phase as a circular day/night dial plus the current season and day number.
- Daylight follows a latitude-based solar model. Summer receives a higher, longer daylight arc; winter receives a lower, shorter one. The sun itself is not rendered.
- Dawn and dusk adjust sky color, directional light, ambient light, shadows, and bedroom lamp intensity.
- Fast-forwarded days count toward the 90-day season and can trigger the next season.

## House and streetlight controls

The **Your house** section changes architecture without changing the established pastel color palette:

| Setting | Options |
| --- | --- |
| Stories | One, two, or three |
| Roof | Classic gable, modern flat, cottage stepped |
| Front porch | None, stoop, covered |
| Chimney | On or off |
| Roof dormer | On or off; unavailable with a flat roof |

The **Street lights** section is available in the neighborhood view. Lights can run automatically from dusk to dawn, remain on, or remain off. Their tone can be warm golden, soft rose, or moonlit white, with brightness from 25% to 250%. Downward spotlights, shadow casting, limited falloff, and slightly overlapping voxel geometry reduce light leakage between buildings.

## Rendering controls

| Setting | Range / options | Default |
| --- | --- | --- |
| Voxel density | 1×–4×; neighborhood geometry only | 2× |
| Render resolution | 25%–150%; both views | 100% |
| Shader | Distance-driven, ambient occlusion | Distance-driven |

Higher density uses more geometry; higher resolution uses more rendering resources. Distance-driven atmospheric fading is available in every season and is separate from the winter-only fog simulation.

## Development commands

Run these from `my-app`:

```sh
npm run dev      # Development server
npm run build    # Production output in dist/
npm run preview  # Serve the production build locally
npm run lint     # ESLint across the project
npm test         # Character dialogue and relationship rules
```

`npm test` runs the character dialogue and relationship tests. The build currently emits a large-bundle advisory. Full-project lint has previously reported unused variables and empty catch blocks in the legacy `my-app/src/GeoCanvas.jsx`; it is not used by the current world interface.

`my-app/firebase.json` configures Firebase Hosting to serve `dist/` with an SPA fallback to `index.html`. Building does not deploy the site.

## Project structure

| Path | Purpose |
| --- | --- |
| `my-app/src/App.jsx` | Shared state, navigation, update loop, control layout |
| `my-app/src/NeighborhoodCanvas.jsx` | Voxel buildings, labels, picking, overview rendering |
| `my-app/src/RoomCanvas.jsx` | Bedroom scene and seasonal furnishings |
| `my-app/src/streetView.js` | Ground-level navigation and movement boundaries |
| `my-app/src/seasons.js` | Seasonal palettes and descriptions |
| `my-app/src/solarCycle.js` | Latitude-based sunlight, twilight, and seasonal solar calculations |
| `my-app/src/weatherSimulation.js` | Availability, clocks, rates, and reset rules |
| `my-app/src/weatherScene.js` | Visual weather, puddles, snow layers, and plants |
| `my-app/src/WeatherControls.jsx` | Simulation controls and readouts |
| `my-app/src/worldShaders.js` | Shared rendering effects |
| `my-app/src/ControlSection.jsx` | Collapsible sections |
| `my-app/src/firebase.js`, `my-app/src/auth.js`, `my-app/src/profile.js` | Firebase setup, authentication, and profiles |
| `my-app/src/App.css`, `my-app/src/index.css` | Interface styling |
| `my-app/WORLD_RULES.md` | Detailed current world rules |
| `STYLE-GUIDE.md` | Repository visual style guide |
| `PROGRESS.md` | Current implementation progress and verification record |

Legacy terrain/noise components remain in the source tree but are not part of the current interface.

## Current limitations

- No saved worlds or offline simulation progress; time resets when the page reloads.
- Weather is a simplified visual model, not a full fluid, climate, or ecosystem simulation.
- Rain and humidity do not currently affect plant growth; humidity does not alter puddle drying.
- Simulated extra snow layers cover selected original buildings, not every expanded-neighborhood roof.
- Streetlight shadows add rendering cost, especially at high voxel density and render resolution.

This guide covers features and setup; see [README.md](README.md) for the development record. Update [WORLD_RULES.md](my-app/WORLD_RULES.md) when behavior changes.
