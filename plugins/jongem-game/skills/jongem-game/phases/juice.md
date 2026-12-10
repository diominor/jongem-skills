# Juice

Feel is not a new rule. Do not change scoring while adding it.

In kit mode the helpers come from the repo's kit. Read its exports before writing a new one. In standalone mode there are none: write only the helper the spec asks for, in the game's `src/`, a few lines each.

The limits below are defaults. The spec's **Decisions** section wins where it says otherwise, for example no hit-stop in a game built on fast tapping, or an effect that scales with weight. When the person reacts to a feel change in play ("too much", "it breaks my rhythm"), record the answer as a Decision before you change the code, so a later pass does not put it back. The defaults:

- **Input feedback** on the same step that accepts the input (a ring, a squash, a label).
- **Squash and ease.** A short 0–0.2 scale. Ease-out cubic for a short move.
- **Shake.** 100–300 ms, and it decays.
- **Hit-stop.** Only on a big moment, 30–80 ms. Never on every hit. It swallows time, so ask first whether fast tapping is part of the play.
- **Ceiling.** The strongest decorative effect stays below the one that marks the most important moment, such as getting hit. When effects scale with one input (weight, speed, damage), map it to 0..1 once and drive them all from that value.
- **Sparks.** A couple of dozen, off the play area, recycled from a pool. Seed them from their own generator, never from the session's `random()`.
- **Sound.** A Web Audio blip, pitch within ±5%. No sample file. The session's `random()` must not feed audio. For more than a blip (effect presets, a music loop), use the `jongem-sound` library and its skill from the same marketplace. It synthesizes everything in code.
- **Reduced motion.** When the player prefers reduced motion (`matchMedia('(prefers-reduced-motion: reduce)')`), decorative motion is off: sparks, squash, and shake.

The session's `random()` is for the rules only. Decoration that draws from it shifts the numbers the rules get next, so the same inputs stop producing the same play.

Skip an item the spec does not ask for. Check the spec's juice list to match the code, then run the playtest again.

A generated image or clip needs a license line in the spec. Prompts for those assets must not name another game. Pictures follow the design's art method in [../reference/art.md](../reference/art.md).
