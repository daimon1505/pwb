# Assets and AI assistance

[Back to the project](README.md) · [Illustrated development notes](STUDIO_NOTES.md)

## What appears in the world

The houses, trees, rooms, people, furniture and weather are built in code. The [neighborhood](my-app/src/NeighborhoodCanvas.jsx) places and groups colored blocks. The [character model](my-app/src/characters/model.js) uses the same appearance data across views. The [sound cues](my-app/src/sounds.js) are synthesized in the browser. The game uses system fonts. The production scene does not load downloaded character models, texture packs, voice recordings or music.

## Downloaded and supplied material

| Material | Where it appears | How it was used |
| --- | --- | --- |
| [*Tears of Themis* reference image](my-app/docs/images/references/tears-of-themis-dialogue.png), [HoYoverse](https://tot.hoyoverse.com/en-us/) | Studio notes | A supplied example of a large character portrait against a location. The image remains outside the game. |
| [*RE: Alistair++* reference image](my-app/docs/images/references/re-alistair-dialogue.png), [sakevisual](https://sakevisual.itch.io/re-alistair) | Studio notes | A supplied example of dialogue framing. The image remains outside the game. |
| Vite and React starter artwork in [src/assets](my-app/src/assets), the [starter icon sheet](my-app/public/icons.svg) and [Firebase starter page](my-app/public/index.html) | Setup files | These came with project scaffolding. The world uses its own [entry page](my-app/index.html) and [house favicon](my-app/public/favicon.svg). |
| React, Three.js, Firebase, Vite and supporting packages | [Manifest](my-app/package.json) and [lockfile](my-app/package-lock.json) | These provide the interface, rendering, optional account services and build tooling. |

The studio notes also cite *Tomodachi Life* and the *Generative Agents* paper as design references. The game uses a small street graph, explicit destination scores and recorded events to choose a neighbor’s next action.

## What AI helped produce

- **Development.** I used OpenAI Codex to work on implementation, debugging, tests and documentation. AI assistance included work on the rules and text used in character encounters. The [writing guide](my-app/docs/CONVERSATION_GUIDELINES.md) describes how to review reactions, choices and continuity. In the code, “authored” or “offline” means the material is stored in the project before play. The label makes no claim that every line was written without assistance.
- **During play.** The Firebase build selects from stored scenes. A different, optional [development mode](my-app/docs/DIALOGUE.md) can ask an OpenAI model to phrase character replies. The simulation still chooses each situation, limits the responses and computes the effects. Tests using scripted replies cannot establish how an unrestricted set of live responses would read.
- **Submission media.** Codex produced the [eight final views and route diagram](my-app/docs/images/final), the presentation PDFs and the reel with its synthesized instrumental score. A separate software renderer drew the scenes from the game geometry, colors and character data. The edit uses custom lighting, camera moves, captions, time compression and a simulated choice. The music belongs to the reel. In-game audio consists of short cues. The scene images are offline renders, and the [earlier interface captures](my-app/docs/images/2026-11-04) document how the prototype actually looked in the browser.

The route comparison can be checked independently by [running the same planning step twice](README.md#one-change-two-walks). The calculated scores and the resulting paths come from the game, while the graphic explains them.
