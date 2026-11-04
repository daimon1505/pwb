---
name: pwb-neighborhood-dialogue
description: Write, review, or implement short character conversations with meaningful objectives in the PWB voxel neighborhood game. Use for its dialogue, activity goals, response options, model prompts, or encounter progression; not for ordinary chat responses or unrelated games.
---

# PWB neighborhood dialogue

Use this skill in the active PWB checkout. Before writing a visit or changing the dialogue system, read [the conversation guidelines](../../my-app/docs/CONVERSATION_GUIDELINES.md). That document is the maintained writing specification, with exact limits, the turn sequence, boundaries, and a complete example. Keep those detailed rules there rather than duplicating them in this skill.

## Working approach

1. Establish the character, venue, relationship, active objective, completed decisions, and remaining turns. Read the relevant roster entry and goal definition when working from the repository. Do not invent missing player history.
2. Give the visit a small story arc and interpersonal purpose grounded in the shared activity. Preserve three player decision beats and one closing exchange, nine spoken lines total with a hard maximum of ten counting both speakers. Vary observations, personal reactions, and occasional questions rather than making every beat another question.
3. Give characters their own perspectives and let player choices express different feelings, interpretations, or boundaries. Define a believable reaction, modest intended relationship consequence, and memory for relevant choices; do not treat agreement as the only way to connect. Preserve two clickable options and Continue, and conclude with no further options.
4. Check the complete visit: length limits, a concrete story development, distinct choices, scene focus, accurate outcomes, respectful differences, eligible optional romance, and a real ending. The game now has authored story branches and choice-dependent trust and comfort effects. Follow the guidelines' current rules, label any additional proposed behavior until implemented, and use the worked example as inspiration, not a repeated script.

## Route by task

- **Draft or review:** Provide the requested conversation or findings in chat. Count every spoken turn, identify the objective and result, and verify the closing. Do not change project files for an explanation, review, or diagram request alone.
- **Implement or revise:** Inspect the code relevant to the requested change using the source map in the guidelines. For gameplay changes, align game-owned choices, runtime prompts, offline scenes, relationship effects, memory, and documentation. Preserve the reducer and server limits; do not rely on a prompt alone or truncate history to hide extra turns. A guide-only request updates the writing specification and clearly identifies runtime gaps without silently changing gameplay.
- **Verify changes:** Use existing tests for goal branches, outcomes, closing, retries, and daily rewards. For behavior changes, run `npm test` in `my-app`; build when application code changes, and check desktop/mobile flows when the chat layout changes. Documentation-only edits need link and skill validation, not a full game test run.

The skill guides Codex. It is not automatically passed to the in-game OpenAI model; [the connection guide](../../my-app/docs/DIALOGUE.md) explains that separate runtime path. Do not present offline patterns or mocked provider responses as live AI validation.

A later explicit user request can revise these design rules. Carry out the requested scope and update the affected specification and enforcement together; do not silently expand the encounter or add unrelated features.
