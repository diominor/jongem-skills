# Spec

Write the spec before any play code. The scaffold step copies the template for you. If the spec file does not exist yet, copy `<skill-dir>/templates/spec.md` (or the repo's own spec template in kit mode) and replace `__SLUG__` and `__TITLE__`.

Where it lives: the repo's convention when it has one, otherwise `docs/games/<slug>.md`. A single-game repo may keep it as `SPEC.md` beside `game.json`.

Read [../reference/originality.md](../reference/originality.md), [../reference/platform.md](../reference/platform.md), and [../reference/decisions.md](../reference/decisions.md) first. Read a case in [../reference/cases/](../reference/cases/) only when it shares this game's genre. When none does, skip the cases. Their answers leak into a game they do not fit.

Fill every section. Delete instructions and example rows that are still in the template voice. In kit mode, the repo's template may lack a **Decisions** or **Art** section. Add the section anyway. Adding a section does not conflict with the repo's guide.

- **Fantasy.** One sentence, this game's own words. One hand, portrait.
- **Rules.** What starts a play, what ends it, what retry does, how long a round is. First moment easy, then a ramp, unless the spec says why not.
- **Controls.** Pointer only. Say what hold, tap, swipe, or drag does. Say which keys mirror it on desktop: Space for a single action, arrow keys when the input has a direction.
- **Scoring.** The table must match the `game.json` you will ship. `perSecond` is the biggest honest jump in one second, not a round number picked to be safe.
- **Tuning.** Every number that changes feel goes in the table and later in `src/tuning.ts`. No other file holds a magic number for pace, score, or spawn rate.
- **Acceptance.** Each line is something a test, the playtest, or the balance script can fail. Include: title states the rule in one sentence, round length, retry, the scoring invariant, and "playtest screenshots of title, playing, and result".
- **Art.** What the screen must show and how it should feel: the hero, the threats, the mood, what must read at a glance. Name a method from [../reference/art.md](../reference/art.md) only when the person already chose one. The method is picked in the blueprint, from stills ([blueprint.md](blueprint.md)).
- **Decisions.** Go through [../reference/decisions.md](../reference/decisions.md) and keep the questions that fit this game. Open questions about Rules or Scoring come first, even when no entry there covers them. Ask the person the ones that are a matter of taste or that change the game's identity, at most four at a time. Answer the rest yourself. Write one line per question: the answer, the reason, and the source (`asked`, `assumed`, or `assumed (ask)` when the person should decide but is not here). Put `assumed (ask)` questions in your reply too. Leave out questions that do not apply instead of writing "n/a". Answers in [../reference/cases/](../reference/cases/) are examples. Reuse one only when its reason holds for this game too.
- **Juice.** Leave the checklist. Check an item only when the code does it. When a Decision sets a different limit, rewrite that line to the decided limit and name the Decision, for example `- [x] No hit-stop (Decision: fast tapping)`.
- **Analytics.** The shell's lifecycle events. Set `mode` on `game_start` only for a second way to play.
- **Originality.** Which rule is borrowed. Names, characters, art, music, layout are original. Third-party files and licenses, or "none". The art tool and its license when the method ships files. No other game's title in an asset prompt.
- **Out of scope.** What this pass will not build.

Gate: a reader who has not seen the code can score a play from the spec alone.
