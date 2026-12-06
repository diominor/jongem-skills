# Spec

Write the spec before any play code. The scaffold step copies the template for you. If the spec file does not exist yet, copy `<skill-dir>/templates/spec.md` (or the repo's own spec template in kit mode) and replace `__SLUG__` and `__TITLE__`.

Where it lives: the repo's convention when it has one, otherwise `docs/games/<slug>.md`. A single-game repo may keep it as `SPEC.md` beside `game.json`.

Read [../reference/originality.md](../reference/originality.md) and [../reference/platform.md](../reference/platform.md) first.

Fill every section. Delete instructions that are still in the template voice.

- **Fantasy.** One sentence, this game's own words. One hand, portrait.
- **Rules.** What starts a play, what ends it, what retry does, how long a round is. First moment easy, then a ramp, unless the spec says why not.
- **Controls.** Pointer only. Say what hold, tap, or drag does. Space mirrors the pointer.
- **Scoring.** The table must match the `game.json` you will ship. `perSecond` is the biggest honest jump in one second, not a round number picked to be safe.
- **Tuning.** Every number that changes feel goes in the table and later in `src/tuning.ts`. No other file holds a magic number for pace, score, or spawn rate.
- **Acceptance.** Each line is something a test, the playtest, or the balance script can fail. Include: title states the rule in one sentence, round length, retry, the scoring invariant, and "playtest screenshots of title, playing, and result".
- **Art.** One method from [../reference/art.md](../reference/art.md): `shapes`, `pixel`, `anidoodle`, or another art skill. The person's choice wins. Without one, `shapes`, plus one line on which method would suit the fantasy. List the pictures a file method will make, with their sizes.
- **Juice.** Leave the checklist. Check an item only when the code does it.
- **Analytics.** The shell's lifecycle events. Set `mode` on `game_start` only for a second way to play.
- **Originality.** Which rule is borrowed. Names, characters, art, music, layout are original. Third-party files and licenses, or "none". The art tool and its license when the method ships files. No other game's title in an asset prompt.
- **Out of scope.** What this pass will not build.

Gate: a reader who has not seen the code can score a play from the spec alone.
