# Balance

Do not tune by playing a few rounds. The sim has no DOM.

Kit mode: the repo's balance command. Standalone mode, from the repo root:

```bash
node --experimental-strip-types <skill-dir>/scripts/balance.mjs <slug> --seeds 40 --out playtest-out/<slug>-balance.json
```

The game's `src/sim.ts` exports `createWorld` and `createPolicies`. Each policy plays every seed. The world RNG restarts from that seed per policy. The policy RNG is a second stream, so a tuning change compares the same decisions.

The JSON has, per policy, score and length in steps (`min`, `p50`, `p90`, `max`, `mean`). `--max-steps` (default 600) caps a run. Raise it when a play at the sim's step rate is longer than that.

Before editing `src/tuning.ts`, save a baseline with `--out <file>`. Change only `tuning.ts`. Then run again with `--baseline <file>` and read the p50 deltas.

Keep the change when the skilled policy still beats random, the length matches the spec, and the first moments stay easy. Revert a change that only feels better.

Target: about 30–90 seconds, an easy first round, then a faster ramp, unless the spec names a different length.

With the plugin installed, the `balance-analyst` agent reads the JSON and recommends one knob. It does not edit.
