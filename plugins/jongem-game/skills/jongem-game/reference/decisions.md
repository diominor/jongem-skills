# Decisions

These are questions, not rules. Each game answers them differently. A game that skips one has not broken anything.

Use them in two places:

- **Spec.** Pick the questions that fit the game. Ask the person the ones only they can answer. Answer the rest yourself. Write them all in the spec's **Decisions** section with the reason and a source: `asked` (the person answered), `assumed` (your call, low stakes), or `assumed (ask)` (the person should decide, but could not be asked yet).
- **Any later phase.** Before you change something a decision covers, read the spec's Decisions first. A recorded answer wins over this file, over [cases/](cases/), and over the defaults in [../phases/juice.md](../phases/juice.md). When the person changes their mind, update the decision and its reason. Do not quietly undo it.

Hard requirements are not here. Those are in [platform.md](platform.md) and [originality.md](originality.md).

Tags are hints, not filters. Keep a question when any one of its tags fits, or when its "why" applies to this game even though no tag does. **all** fits every game. **action** fits timing, hitting, and dodging. **puzzle** fits boards, tiles, and thinking. **timed** fits any game with a clock or a rising pace. **score** fits a score chase. **stages** fits a game with stages, eras, or bosses. **art** fits a game that ships pictures. **story** fits a game that is read: dialogue, chapters, statements, notes. **generated** fits a game whose levels, cases, or casts are built from a seed.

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

**Does the easy way out cost something the player can see?** *all*
Why: a shortcut that costs nothing becomes the strategy. A cost the player never sees (a hidden value, a darker ending later) teaches nothing and feels unfair when it lands.
Changes: what the shortcut costs, where the cost is printed (under the button, on the result), and when it is explained.

**Can the answer be read from anything but the clues?** *generated* *story*
Why: in a hidden-culprit or find-the-odd-one game, the generator leaves tells: only the culprit smiles, only the culprit speaks a special kind of line, a seat's usual line changes, one statement can be broken in two places. Players learn the tell and stop reading the clues.
Changes: everyone draws lines, faces, and impressions from the same pool. A test over thousands of seeds checks that no shown trait sorts the answer from the rest.

## Input

**How does a phone play it?** *all*
Why: a long press on a phone can open the browser's own menus, such as image select or text select. Desktop has a mouse and keys a phone lacks.
Changes: tap, hold, drag, or on-screen buttons. Whether Space and other keys mirror them. The size of the buttons on each device.

**Is a fast run of taps part of the play?** *action* *timed*
Why: some effects swallow or delay a tap that comes too soon, such as a hit-stop, a cooldown with no buffer, a slide animation, or a full-screen pulse. Whether that matters depends on whether quick input is part of the play.
Changes: whether hit-stop is used, and how long it is. Whether input during a cooldown or an animation is buffered, applied at once, or dropped. How often the whole screen may move.

**What happens to taps when the screen changes?** *all*
Why: a tap meant for the last screen can land on the next one. A mashing phase runs straight through a result or a report. A screen drawn over another can leave the old buttons answering.
Changes: whether the next screen waits for a release or a pause, where its first button sits, whether the old screen's objects and hit areas are destroyed, and a playtest that compares live tap targets with what is drawn.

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
Why: names from the player's own life (school, work, the year's slang) make the game relatable. The same names date fast and need a check against originality. A villain with a common human name can land on a real person with that name.
Changes: theme words, special move names, and the result titles. For characters: human names, or animals or objects with names from their kind.

**What repeats when the same player plays again?** *generated*
Why: a generator with many parts can still open every play the same way, deal the same name twice, or put the same culprit back to back. Players notice the repeat by the second play, long before they notice the variety.
Changes: which parts are drawn (opening, trigger, clue shape, names), what is remembered between plays (names met, the last culprit), and a test that two plays in a row differ where it counts.

## Text

**How long may one line of text be?** *story*
Why: a phone shows little. Long lines turn into reading and memorizing, and the play stalls. Short lines cut at sentence ends can be tapped through.
Changes: a length per kind of text (line, button, inner voice), where long text is cut, and a test that checks every line.

**What must the player remember?** *story* *puzzle*
Why: a clue the player has to keep in their head, or find again on a notes screen, turns a deduction into a memory test.
Changes: whether clues become cards that stay on screen, and whether any part of the game needs a separate notes screen.

**When does a hidden idea get its name?** *story*
Why: a name given before play teaches the answer. A word the player must act on and does not know (a meter, a currency, a button's effect) leaves them guessing what they paid.
Changes: which names wait for the result screen, and which words are explained where they first appear, in one line.

**Does every line say who says it?** *story*
Why: a thought under someone's speech reads as theirs. An answer with no question above it reads as the speaker talking to themself.
Changes: a different panel for the hero's thoughts with a name on it, speech bubbles with tails, and the question shown before the answer.

**Where is the script written before the code?** *story*
Why: lines written straight into code lose context and read as machine-written or translated. Clues placed without a script come in the wrong order and the story stops making sense.
Changes: personas and a script per scene in the repo's docs, a pass for spoken tone, and clue order and placement taken from the script.

## Screen

**What look does the HUD borrow, and from which genre?** *all*
Why: a genre's conventions (bars on top, a round call, big outlined type) read instantly. A specific game's layout or logo is off limits.
Changes: fonts, outlines, bar shapes, and button shapes.

**Is the screen balanced?** *all*
Why: tilted shapes, off-center labels, and one-sided layouts read as wrong even when each piece looks good alone. A tall phone also leaves a gap when everything is drawn from the top down and the buttons sit at the bottom. Only a screenshot shows this.
Changes: symmetry, centering, how many tilted elements there are, and whether content is moved toward the middle of the free space. Look at the playtest screenshots for it.

**Is every label readable on a small phone?** *all*
Why: canvas text is drawn at stage size and then scaled down. On a 360×640 phone, small labels shrink below what anyone can read. A bar sized to the text's exact height cuts the bottoms of letters, and one with no margin looks cramped.
Changes: a minimum size per kind of text, kept in one table and checked by a test. Bar heights with room above and below the text. The playtest's small-phone run, and a run at the hub frame's size (see [platform.md](platform.md)).

**How does a new player learn the second action?** *all*
Why: the title can explain one rule. A second action (guard, parry, special) is often found by accident or never found at all. A tutorial on a screen that differs from the real one teaches the wrong layout. A highlight in the same color as what it surrounds disappears.
Changes: whether a one-time tip points at the button at the moment it is useful, and where the "seen" flag is saved. Whether the tutorial runs on the real screen with the rest shaded, the highlight color, and whether the tip box points at its target with a tail or an arrow.

**What does the player read for the next step?** *all*
Why: a screen full of buttons does not say which one matters now. Players who do not know why they are pressing something quit.
Changes: a goal line that names the next step and where it is, every choice carrying its reason or cost in one line, and counts on the ways that still have something left.

**How big is the threat on screen?** *action*
Why: a falling or charging thing that looks small does not feel dangerous.
Changes: the size of enemies and obstacles against the hero, in play as well as on the title.

## Art

**Does the stage keep whole-number pixels?** *art*
Why: pixel art scaled by a fraction blurs or wobbles. A whole-number zoom can drop to 1× in a frame just short of 2×, and the game sits small in the middle.
Changes: the logical stage size, the zoom rule, the fallback for narrow frames, and which sizes the playtest runs.

**Where can a part stand in a scene?** *art*
Why: when scenes are assembled from parts, a part placed by eye floats, rides up a wall, crosses the ceiling, or hides behind furniture it should stand in front of.
Changes: a spec per part (floor, wall, or ceiling; how far it reaches into the floor; real height; the face that must stay visible) and per scene (floor line, ceiling), and the draw order.

## Care

**What could read as hurtful to the hub's players?** *all*
Why: some words and pictures hurt whatever the intent. Clinical labels mock real conditions. Real names, companies, and events point at real people. Rays spreading from a center recall the Rising Sun flag to Korean players. Realistic violence turns a joke cruel.
Changes: a banned-word list checked by a test, which effects are never used, and how far punishment or failure goes on screen.

## Shipping

**Does the game share, or does the hub?** *all*
Why: the hub frame can share a result itself, and a second share button in the game competes with it.
Changes: whether the result screen has a share button and a share card.

**When are the upload files rebuilt?** *all*
Why: rebuilding the zip, cover, and video after every change costs time and makes it unclear which files are current.
Changes: whether upload files are built only on request or at the end of every pass.
