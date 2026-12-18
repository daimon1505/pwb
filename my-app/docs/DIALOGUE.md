# Generated conversations

For writing and review rules, read [the conversation guidelines](CONVERSATION_GUIDELINES.md). For future Codex work, use [the conversation skill](../../skills/pwb-neighborhood-dialogue/SKILL.md).

**Current implementation:** Visits now follow small story arcs with branch-specific reactions and endings. Choices shape trust and comfort as well as the memory of the visit. The runtime prompt follows the guide's direction; the guide itself is not automatically loaded by the game.

The game keeps **two clickable response options**, followed by **Continue**. There is no typing box. Without a key, a labeled **Offline demo** assembles repeat visits from a finite set of developer-written situations and choices; they cycle and can repeat. With a key, OpenAI generates each neighbor’s dialogue from their personality, venue, relationship, selected situation, conversation, and remembered details. The game supplies the situation and two options so every decision advances that goal; the model does not generate new situations or options.

On a first visit, the character introduces themselves. At night in the player’s room, an in-game phone offers messages to each neighbor after one completed visit with them. Messages are separate nine-line exchanges; their two scene variants per character rotate, and they share the daily reward limit with visits. Texts do not count as in-person visits or offer a date invitation. Rain or snow can select a weather-focused repeat in-person visit; other repeat visits rotate through relationship needs and activity-based moments with small surprises, three choices, and a conclusion. A strained first-story outcome retains its repair scene. Weather is captured at the start and cannot change mid-conversation. Endings can be playful or reflective, and some scenes let players agree to a concrete plan or leave it open; only a completed, explicitly agreed plan is recorded for later. The game supplies exact weather-scene and Theo story-selection openings, agreement resolutions, and non-date closing replies even in AI mode, keeping choices and commitments grounded. After two completed visits, 20 friendship XP, and 1 trust, a scene can share a modest personal feeling. Every completed visit records the character's first and second replies, the chosen closing, and the final response in memory. These thresholds and facts are developer-owned; AI receives the relationship stage and reference beat, but live wording remains untested without a key.

Each neighbor can have one new text conversation per night, including the hours after midnight. Closing an unfinished text saves its current thread for resuming that night; a completed conversation cannot be restarted until the next night. The phone displays previous message threads during the current play session. Like relationship progress, that history resets when the page reloads; it is not a saved game.

## Play now or connect OpenAI

You can play now with `OPENAI_API_KEY` left blank. To enable AI conversations later:

1. In `my-app/`, copy `.env.example` to `.env.local` if you do not already have one. A local file may already have been prepared.
2. Set `OPENAI_API_KEY` in `.env.local` to your own API key. Keep it unquoted or wrap it in quotes; do not paste it into the game or commit it. API usage is billed to that key.
3. Keep `OPENAI_MODEL=gpt-5.4-mini`, or choose a compatible model that supports the Responses API and strict structured outputs.
4. Run `npm run dev` and open the local address. Restart the server after changing environment values.
5. Create your player, visit a neighbor, choose a response, and select **Continue**. Make three decisions toward the displayed objective, then choose a closing response. The character’s final reply concludes the visit and shows your chosen result.

`npm run build` followed by `npm run preview` runs the same static version as a public website. Visits and texts use the authored scenes in the browser, even if a local OpenAI key exists. Guest play needs no environment file. Add your own Firebase web configuration only if you want to enable accounts.

Firebase Hosting serves `dist/` using the project's `firebase.json`. For a separate, portable copy, run `npm run build:offline` in `my-app` and open `offline/Your-Pixel-World.html` in a desktop browser with WebGL. This file embeds the game, disables external connections, and does not load local account settings.

**Never use `VITE_OPENAI_API_KEY`.** The key is read only by the Node middleware in `vite.config.js`, not included in React or the built browser assets. `.env.local` is ignored by Git.

## How it works

- `src/characters/personas.js` combines seeded traits, voice, flaws, interests, background, quirks, and goals. The developer-owned seed makes the random profiles reproducible and stable across visits and reloads.
- `src/characters/roster.js` supplies each identity, appearance, schedule, activity, and optional `personaOverrides`. The server loads this roster itself; requests cannot replace a character's persona.
- `src/characters/conversationStories.js` defines each scene's facts, three story beats, branch-specific choices, reactions, endings, and relationship effects. Theo can discuss either a gentle lamp story or a funny crow story; Jane explores different tastes and sharing; Mina works with an unexpected mark in a sketch.
- `src/characters/conversationGoals.js` resolves the selected branch, validates choices, and derives the outcome, trust/comfort effects, and a separate tentative impression. Both browser and server use it.
- `server/conversationScenarios.js` keeps the discussion grounded in the meal, fictional book, or café sketch without requiring another question at every turn.
- `server/offlineDialogue.js` provides the no-key demo: branch-specific reactions, brief endings, bounded memory, and optional romance. It makes no external calls and is exempt from paid-provider quotas. This is reusable scripted material, not an offline language model.
- `server/dialogue.js` sends the profile and scene to the [Responses API](https://developers.openai.com/api/reference/resources/responses/methods/create), using [structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs) for a line, the supplied options, a compact memory, and date acceptance. The server always replaces returned options with the authoritative goal choices and includes the concrete outcome in memory. The default [GPT-5.4 Mini](https://developers.openai.com/api/docs/models/gpt-5.4-mini) supports this format.
- `server/middleware.js` provides `/api/dialogue` during local development. It validates input, bounds request size, reuses identical requests for five minutes, and limits calls to 30 per minute and three concurrent generations.
- `StoryFrame.jsx` displays the player's selected option, waits for the response, then reveals it with **Continue**. History hides that response until it has been read. Loading, retry, and leave controls remain available.
- `relationships.js` applies game rules. The first completed visit per character per day adds 10 friendship points and the selected choices' trust/comfort effects. Trust starts at zero and is bounded to −100…100; comfort starts at zero and is bounded to 0…100. Revisits can update memories and impressions without farming scores. Leaving early or retrying does not award effects. An explicit eligible date invitation plus acceptance enables mutual interest separately.

Replies are limited to **180 characters and 30 words**, with instructions targeting 1–2 sentences. Options are limited to **60 characters**. The AI receives authoritative scene facts, a reference beat, exact options, and selected perspectives. It varies wording in character, mixing reactions and observations with occasional questions. Small tensions and differing interpretations are allowed; unrelated adventures, invented player history, location changes, and sudden intimacy are not. Earlier longer lines remain valid context, but the selected branch must remain coherent.

Each visit uses **nine spoken lines**: an opening, three player–character decision pairs, and one player–character closing pair. The hard maximum is **ten**, including both speakers and the final farewell. The server validates alternating roles, the exact decisions, and the closing phase before generating a reply; the reducer also prevents extra turns. It never truncates the current visit to hide an overrun.

The short transcript, a running memory of at most 1,200 characters, and a separate tentative impression provide context. Closing offers scene-specific intentions with distinct final responses, records the selected closing and reply, shows the relationship meaning, and offers a return to the neighborhood with no further dialogue options. The latest approach (open, light, or strained) informs the next offline opening; AI also receives the previous impression and relationship state. These are limited continuity mechanisms, not an autonomous social simulation. Optional dates occupy the closing exchange. A retry cannot add lines or award progress twice. Memory can lose context; all social state resets on reload.

## Connection and deployment limits

Production builds run the labeled **Offline demo** entirely in the browser. They use the same request validation and authored scene generator as local development without a key. During `npm run dev`, a configured key enables model calls. A provider failure shows an error and **Try again**. Leaving cancels the browser request. A server generation already in progress may finish and be billed, but its result cannot update a closed scene.

This endpoint is intentionally restricted to loopback connections and matching local origins. No CORS access is granted. It is a **local prototype**, not an authenticated public backend. Publishing the static Firebase build does not deploy the dialogue endpoint. Before making generated dialogue public, add a separately hosted backend with server-verified user authentication, per-user spending limits, and corresponding hosting routes. Do not expose the Vite development server publicly.

In OpenAI mode, player names, selected dialogue, relationship context, and memory are sent to OpenAI when a conversation is generated. Offline demo turns stay in the browser in production and on the local server in development. Provider requests use `store: false`. The app does not write conversations to a server database or log them. OpenAI's applicable API data policies still apply.

## Verify

Run `npm test` for every objective branch, distinct outcomes, nine-line conclusions, invalid or extra turns, closing retries, offline no-network behavior, personas, provider errors, deduplication, quotas, daily rewards, and optional romance. Provider tests use controlled responses and incur no model charges.

For a live check after adding a key: compare agreement, respectful disagreement, a light ending, and Jane's dismissal/repair paths. Check that voices differ, story facts stay stable, reactions address the player's stance, later visits reflect actual memories, and the final reply concludes. Persona consistency and novelty are prompted behaviors, not guarantees; inspect actual outputs when curating the cast. Offline scenes are finite and eventually repeat; live OpenAI wording still needs testing with a key.
