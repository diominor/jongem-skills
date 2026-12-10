# Decisions

These are questions, not rules. Each game answers them differently. A game that skips one has not broken anything.

Use them in two places:

- **Spec.** Pick the questions that fit the game. Ask the person the ones only they can answer. Answer the rest yourself. Write them all in the spec's **Decisions** section with the reason and a source: `asked` (the person answered), `assumed` (your call, low stakes), or `assumed (ask)` (the person should decide, but could not be asked yet).
- **Any later phase.** Before you change something a decision covers, read the spec's Decisions first. A recorded answer wins over this file, over [cases/](cases/), and over the defaults in [../phases/juice.md](../phases/juice.md). When the person changes their mind, update the decision and its reason. Do not quietly undo it.

Hard requirements are not here. Those are in [platform.md](platform.md) and [originality.md](originality.md).

Tags are hints, not filters. Keep a question when any one of its tags fits, or when its "why" applies to this game even though no tag does. **all** fits every game. **action** fits timing, hitting, and dodging. **puzzle** fits boards, tiles, and thinking. **timed** fits any game with a clock or a rising pace. **score** fits a score chase. **stages** fits a game with stages, eras, or bosses. **art** fits a game that ships pictures.

Each question says what it asks, why it matters, and what the answer changes. Answers from earlier games are in [cases/](cases/). They are examples, not defaults.

## Core loop

Start here. These shape the rules and the score, so they matter more than anything below.

**Does the main tool remove the challenge?** *all*
Why: a tool that is too strong leaves nothing to do. An umbrella that blocks every drop leaves nothing to dodge. A guard that holds forever makes attacking pointless.
Changes: what the tool costs (time, a meter, a cooldown), what it cannot do, and what the player still has to manage while using it.

**What is the pressure, and does it fit the mood?** *all*
Why: a clock, a rising speed, a filling board, and lives each feel different. A ticking clock fights a calm, cozy theme. A game with no pressure has no ending.
Changes: the pressure mechanic, how fast it ramps, and how loudly the screen shows it.

**What ends a play?** *all*
Why: when the clock is the only ending, a stuck or lost position just waits out the time. A full board, a last life, or a missed target can end a play sooner.
Changes: the end conditions and the result screen's wording.

**Can random input do well?** *score*
Why: in some games, fast random swipes or taps score close to careful play. The leaderboard then rewards mashing.
Changes: penalties for wasted moves, rules that reward planning, and a random policy in the sim that must lose clearly.

## Input

**How does a phone play it?** *all*
Why: a long press on a phone can open the browser's own menus, such as image select or text select. Desktop has a mouse and keys a phone lacks.
Changes: tap, hold, drag, or on-screen buttons. Whether Space and other keys mirror them. The size of the buttons on each device.

**Is a fast run of taps part of the play?** *action* *timed*
Why: some effects swallow or delay a tap that comes too soon, such as a hit-stop, a cooldown with no buffer, a slide animation, or a full-screen pulse. Whether that matters depends on whether quick input is part of the play.
Changes: whether hit-stop is used, and how long it is. Whether input during a cooldown or an animation is buffered, applied at once, or dropped. How often the whole screen may move.

**Can a move be taken back?** *puzzle*
Why: undo makes a thinking game kinder. It also changes the score, and on a clock it can be spammed.
Changes: whether undo exists, how many steps it keeps, and what it costs.

**Can one action cancel another?** *action*
Why: an attack that cannot be cancelled into a guard plays slower and safer. A cancel window adds skill, and it can add exploits.
Changes: the cancel rule, and any reward for a tight cancel (a parry, a dodge bonus).

## Feel

**Where is the ceiling for effects?** *action*
Why: when every effect grows with what caused it, the biggest one can drown the moment that matters most, such as getting hit.
Changes: the largest shake, flash, and sound, and which event owns the strongest one.

**What drives the size of an effect?** *action* *puzzle*
Why: a fixed shake feels the same for a pebble and a boulder, and a fixed pop feels the same for merging 2s and 1024s. One input such as weight, speed, damage, or tile value, mapped to 0..1, can scale every effect together.
Changes: the input, the map (linear or log), and which effects follow it.

**How real is the motion?** *action*
Why: a fixed speed reads as sliding. Gravity, drag, and a bounce from the impact speed read as weight, but they also change difficulty.
Changes: gravity and drag constants, and whether a bounce comes from a fixed value or from the speed at contact.

**Do the drawn reach and the hit test share one number?** *action*
Why: when the swing art and the hit test use different lengths, a hit that looks clean misses.
Changes: where the hand position and reach live. Draw and logic read the same values.

## Score and balance

**Which actions earn score, combo, or meter?** *score*
Why: anything that earns points can be repeated. A safe action that earns points becomes the strategy, such as guard mashing.
Changes: which events add points, combo, fever, or special meter. Which only keep the player alive.

**What stops an endless loop?** *action* *score*
Why: a bounce or a juggle that returns more than it costs can repeat forever.
Changes: caps on bounce height, invulnerability, or combo gain. A sim policy that tries the loop.

**How many meters are on screen, and does each have its own job?** *score*
Why: two bars that fill from the same thing and unlock the same thing read as a duplicate.
Changes: merge, cut, or give each meter a different source and use.

**Which cheap strategies must lose?** *score*
Why: the skilled policy beating random is not enough. Name the cheap play the game must not reward (mashing one button, never guarding, waiting) and give the sim a policy for each.
Changes: the policy list in `src/sim.ts`, and the balance targets in the spec.

## Structure

**How does the player know a stage has ended?** *stages*
Why: a silent switch after a timer or a count feels arbitrary.
Changes: a boss, a gate, a banner, a count on screen.

**Is the hero one person across stages?** *stages* *art*
Why: when each stage's art is made separately, the hero can drift into a different person. Some games want one person who grows. Others want a new character each stage.
Changes: whether one reference picture fixes the face and body while only clothes and props change, or each stage has its own character on purpose.

**What do the names lean on?** *all*
Why: names from the player's own life (school, work, the year's slang) make the game relatable. The same names date fast and need a check against originality.
Changes: theme words, special move names, and the result titles.

## Screen

**What look does the HUD borrow, and from which genre?** *all*
Why: a genre's conventions (bars on top, a round call, big outlined type) read instantly. A specific game's layout or logo is off limits.
Changes: fonts, outlines, bar shapes, and button shapes.

**Is the screen balanced?** *all*
Why: tilted shapes, off-center labels, and one-sided layouts read as wrong even when each piece looks good alone. Only a screenshot shows this.
Changes: symmetry, centering, and how many tilted elements there are. Look at the playtest screenshots for it.

**Is every label readable on a small phone?** *all*
Why: canvas text is drawn at stage size and then scaled down. On a 360×640 phone, small labels shrink below what anyone can read.
Changes: a minimum size per kind of text, kept in one table and checked by a test. The playtest's small-phone run.

**How does a new player learn the second action?** *all*
Why: the title can explain one rule. A second action (guard, parry, special) is often found by accident or never found at all.
Changes: whether a one-time tip points at the button at the moment it is useful, and where the "seen" flag is saved.

**How big is the threat on screen?** *action*
Why: a falling or charging thing that looks small does not feel dangerous.
Changes: the size of enemies and obstacles against the hero, in play as well as on the title.

## Shipping

**Does the game share, or does the hub?** *all*
Why: the hub frame can share a result itself, and a second share button in the game competes with it.
Changes: whether the result screen has a share button and a share card.

**When are the upload files rebuilt?** *all*
Why: rebuilding the zip, cover, and video after every change costs time and makes it unclear which files are current.
Changes: whether upload files are built only on request or at the end of every pass.
