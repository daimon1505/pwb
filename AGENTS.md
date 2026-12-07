# PWB project guidance

## State A snapshot

The user named the local pre-autonomy project snapshot **State A**. Its archive is `.snapshots/state-a.tar.gz` (SHA-256 `9383725808ec851a1506dcc97e78104ac8f50f9f02ca3f5fa2d2b1a511017826`). It contains the working files, including uncommitted work, as they were before this autonomy update; it excludes `.git`, `.snapshots`, dependencies, build outputs, and OS metadata. It may contain local environment configuration, so keep it private and ignored by Git. If the user later asks to “go back to State A”, verify the archive first and restore the project files from it, accounting for files added since the snapshot while preserving `.git` and the snapshot itself. Restoring will replace later work; preserve that work first as appropriate. Re-add `.snapshots/` to `.gitignore` and reinstate this State A guidance after restoration so the archive stays private and discoverable. Do not restore unless requested.

## Preview and testing scope

This project does not require phone or mobile layout checks. Verify interface changes on desktop; only run phone checks if the user explicitly requests them. This project preference takes precedence over broader responsive-testing guidance in skills.

## Character conversations

Before writing, generating, reviewing, or changing neighborhood dialogue, objectives, response options, conversation prompts, or encounter progression:

1. Read [the conversation skill](skills/pwb-neighborhood-dialogue/SKILL.md).
2. Follow [the conversation guidelines](my-app/docs/CONVERSATION_GUIDELINES.md).

These instructions also apply to conversation drafts and design examples produced in chat. They do not apply the game's dialogue length limits to ordinary assistant explanations.

The skill can be invoked as `$pwb-neighborhood-dialogue` when installed. The repository copy and guidelines remain usable without a personal skill installation.

Keep the written guidelines, runtime prompt, goal definitions, and enforced limits aligned when an authorized change affects them. A request for an explanation, review, or diagram alone is read-only; follow the user's requested scope.
