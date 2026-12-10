# Implement

The spec is the source for rules and numbers. `DESIGN.md` is the source for the look, the data shapes, and where code lives. If code disagrees with either, change the one that is wrong and say which.

## Files

| File | Holds |
| --- | --- |
| `src/tuning.ts` | Numbers from the spec. Nothing else. |
| `src/logic.ts` | `createState`, `step`. No DOM, no `Math.random`, no `Date`, no `performance`. |
| `src/draw.ts` | Canvas. Reads state. Does not write it. Draws with the design's art method. |
| `src/assets/` | Image files, only when the art method ships files. |
| `src/game.ts` | `createPlay()` adapts logic to the shell. Calls `session.progress` and `session.end`. |
| `src/sim.ts` | `createWorld(random)` and `createPolicies(random)` for the balance script. |
| `src/main.ts` | `mountGame`, including `state: () => play.state()`. |

The shell is the repo's kit in kit mode (for example `import { mountGame } from '@jongem/kit'`), or `./shell.ts` in standalone mode. Do not edit the shell to change one game's rules. In standalone mode you may extend `shell.ts` when the spec needs a shell feature it lacks, such as a share button. Keep the contract in [../reference/platform.md](../reference/platform.md).

`step` takes the random function it is given. The adapter passes `() => session.random()` after the play has started. The sim passes a seeded generator. Do not call the SDK's `tick` inside `update`: the shell does it. Pass `stepHz` only when the board is replayable, and set `replayable: true`.

Input bits for sims and the dev probe: `1` held, `2` pressed, `4` released. Pressed counts only with held. Released counts only without held.

## Order

1. `tuning.ts` and `logic.ts`, with the data shapes from the design.
2. A test that fails if the scoring rule breaks. Assert the invariant from the spec, not a screenshot. Put it where the repo's test command finds it: the repo's test folder in kit mode, `test/logic.test.ts` in standalone mode (`node:test`, run by `npm test`).
3. `draw.ts`, then `game.ts` and `sim.ts`. Three policies: `random`, `greedy`, `skilled`. Skilled should be able to beat random when the game is a score chase.
4. Typecheck and test.

Art: follow [../reference/art.md](../reference/art.md) for the method the design names. A file method also needs its pictures loaded before `mountGame`. Draw the bare rules with plain shapes first if the pictures are not ready yet. The method changes `draw.ts`, never the rules.

Keep the starter's split. Do not fold logic back into `draw`. Do not add a dependency the shell can already express. Juice comes after the playtest of the bare rules, in the juice phase, unless a helper is required for the rule itself.

`window.__jongem` is installed by the shell in dev only. Do not read it from game code.
