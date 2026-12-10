# __TITLE__

- Slug: `__SLUG__`
- Status: draft

## Fantasy

One sentence. What the player is doing with one hand, in this game's own words.

## Rules

How a play starts, what ends it, and what retry does. Target length in seconds. The first moment is easy. Say how the next one gets harder.

## Controls

One pointer on a 9:16 stage. Say what a hold, tap, or drag does. Space may mirror the pointer on desktop.

## Scoring

| Board | Kind  | Direction | Min | Max  | Per second | Replayable |
| ----- | ----- | --------- | --- | ---- | ---------- | ---------- |
| score | score | higher    | 0   | 1000 | 1000       | no         |

The game's `game.json` matches this table. On upload, the hub checks that each score stays inside the range and the per-second rate.

## Tuning

Numbers that change the feel. The same names live in the game's `src/tuning.ts`.

| Name | Value | Effect |
| ---- | ----- | ------ |
| goal | 3     | Taps that end the starter play |

## Acceptance

- The title states the rule in one sentence.
- A round lasts the time the rules name.
- Retry returns to a new play without a reload.
- A logic test locks the scoring rule.
- The playtest exits 0, with shots of the title, the play, and the result.
- On the same seeds, the skilled policy beats random, or the rules say this is not a score chase.

## Art

What the screen must show and how it should feel: the hero, the threats, the mood, what must read at a glance. The art method, the palette, and the picture list are chosen in the blueprint and live in `DESIGN.md`. Name a method here only when the person already chose one.

## Decisions

Answers to the questions in the skill's `reference/decisions.md` that fit this game. One line each: the question, the answer, why, and the source. A later pass reads this before changing anything it covers. Update the answer and its reason when the person changes their mind.

| Question | Answer | Why | Source |
| -------- | ------ | --- | ------ |
| <question from decisions.md, or an open Rules or Scoring question> | <answer> | <why, a few words> | asked / assumed / assumed (ask) |

## Juice

Defaults. Where a Decision above sets a different limit, rewrite the line to that limit and name the Decision.

- [ ] The accepted input shows on the same step.
- [ ] Squash or ease is short.
- [ ] Shake, if any, is 100–300 ms and decays.
- [ ] Hit-stop, if any, is 30–80 ms and only on a big moment.
- [ ] Sparks stay off the play and come from a pool.
- [ ] A blip, if any, stays within 5% of its pitch and does not use the score RNG.
- [ ] Reduced motion turns decorative motion off.

## Share card

What the result image shows besides the score, or "none" when the shell has no share button.

## Analytics

The shell sends lifecycle events only: `game_start`, `game_end`, `retry`, and `result_card` when there is a share image. Set `mode` on `game_start` only when the game has more than one way to play.

## Originality

Which familiar rule the fun borrows. Names, characters, art, music, and the screen layout are original. List any third-party asset and its license, or write "none".

## Out of scope
