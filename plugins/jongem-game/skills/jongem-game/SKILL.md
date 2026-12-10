---
name: jongem-game
description: Build one original JonGem web game (one hand, 9:16 portrait, canvas, score SDK at /sdk/v1.js) from a one-sentence idea to a tested build and an upload draft. Use when the user gives a game idea for JonGem or jongem.com, says /jongem-game, asks to add or scaffold a JonGem game, or needs a game playtested, balanced, or prepared for the JonGem upload form. Works in any repo, with or without a shared game kit.
argument-hint: "<game idea in one sentence> [slug]"
---

# JonGem game

One idea in, one game out. Do the phases in order. Stop at a failed gate and fix that phase only. Do not refactor other games. This skill builds static files for upload. It never edits the JonGem platform itself.

`<skill-dir>` below is this skill's folder: `${CLAUDE_SKILL_DIR}`. If that still reads as a literal `${...}` token, your agent did not expand it. Use the folder that holds this file.

Read [reference/platform.md](reference/platform.md) before inventing a score call or a bundle layout, [reference/originality.md](reference/originality.md) before naming or drawing anything, [reference/art.md](reference/art.md) before choosing how the art is made (in the blueprint), and [reference/decisions.md](reference/decisions.md) before settling how the game should feel. The decisions are questions, not rules. Each game answers them in its spec, and [reference/cases/](reference/cases/) holds how earlier games answered.

## Input

A fantasy in one sentence, plus anything already decided (slug, scoring). If the slug is missing, pick one: 2–40 characters, lowercase letters, digits, single hyphens.

## Step 0: pick the mode

Look at the repo before you scaffold. Read its `AGENTS.md` or `CLAUDE.md`, the root `package.json`, and any existing game.

- **Kit mode.** The repo already has a shared game shell (a package such as `@jongem/kit` that exports `mountGame`) and its own commands for scaffold, playtest, balance, and publish draft. Use the repo's commands, layout, and test runner. The repo's own agent guide wins over this skill where they disagree. Use the scripts in `<skill-dir>/scripts/` only for a step the repo has no command for.
- **Own-engine repo.** The repo already holds a game built on another engine (Phaser, its own canvas loop) with its own commands. Treat it like kit mode: its commands, layout, and agent guide win. Read the shell contract in [reference/platform.md](reference/platform.md) as the list of duties its own shell must cover, not as code to add.
- **Standalone mode.** Anything else, including an empty folder. The starter in `<skill-dir>/templates/game/` carries its own shell (`src/shell.ts`) and dev SDK stand-in, so one game folder is self-contained. Use the scripts in `<skill-dir>/scripts/`.

Say which mode you chose and why. The commands for both are in [reference/commands.md](reference/commands.md).

## Phases

1. **Spec.** Follow [phases/spec.md](phases/spec.md).
   Gate: the spec is filled in, has no leftover template instructions, and passes [reference/originality.md](reference/originality.md).
2. **Scaffold.** If the game folder does not exist, create it with the repo's scaffold command or `<skill-dir>/scripts/new-game.mjs`, then install dependencies.
   Gate: typecheck passes on the untouched starter.
3. **Blueprint.** Follow [phases/blueprint.md](phases/blueprint.md). Decide how the game looks and how the code is built, in `DESIGN.md` beside the spec.
   Gate: the person picked the art method from stills, the data shapes are written, and no sample code is left in `src/`.
4. **Implement.** Follow [phases/implement.md](phases/implement.md).
   Gate: tests pass. A logic test covers the scoring rule. No new dependency unless the spec says why. The code and the art follow the design.
5. **Playtest.** Follow [phases/playtest.md](phases/playtest.md).
   Gate: the playtest exits 0. Read the screenshots.
6. **Balance.** Follow [phases/balance.md](phases/balance.md).
   Gate: on the same seeds, the skilled policy beats the random one, or the spec says this is not a score chase. Length matches the spec. Aim for about 30–90 seconds after an easy first moment.
7. **Juice.** Follow [phases/juice.md](phases/juice.md).
   Gate: the spec's juice list matches the code. If motion changed, run the playtest again.
8. **Publish draft.** Follow [phases/publish.md](phases/publish.md).
   Gate: the production build succeeds, the source check is clean, the playtest report says the dev hook is absent, and the upload draft is what you hand the person who uploads.
9. **Retro.** Follow [phases/retro.md](phases/retro.md) once the person calls the game done, or after a long round of feedback.
   Gate: the game has a case file in `reference/cases/`, and each new question is in `reference/decisions.md` or the reply says why none was added.

## Definition of done

- Spec, `tuning.ts`, and `game.json` name the same numbers. The design matches the code's files and data shapes.
- The spec's Decisions match the code. Nothing the person turned down has come back.
- Lint (when the repo has one), typecheck, test, playtest, and balance have been run for this slug.
- Title, playing, and result screenshots exist and you have looked at them.
- The reply includes the upload draft.

## Second opinion

When this skill is installed as a Claude Code plugin, the `playtester` and `balance-analyst` agents run the scripts and report. They do not edit. Use them before calling the game done. Without the plugin, run the two scripts yourself and read the output with the same questions.
