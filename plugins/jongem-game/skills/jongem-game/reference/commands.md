# Commands in each mode

`<skill-dir>` is the folder that holds `SKILL.md`. Run commands from the repo root.

## Kit mode

Use what the repo defines. Read its `package.json` scripts and agent guide for the exact names. A typical kit repo has one command each for:

| Step | What to look for |
| --- | --- |
| Scaffold | a `new` or `create` script that copies the repo's own game template and spec template |
| Dev server | a per-game `dev` script |
| Typecheck, test, lint | root scripts, usually run for the whole workspace |
| Playtest | a script that drives a phone-sized browser and writes screenshots plus a report |
| Balance | a script that runs the game's `src/sim.ts` headlessly across seeds |
| Build | a per-game production build into `dist/` |
| Upload draft | a script that prints the upload-form fields from `game.json` |

If one of these is missing, the matching script below works on a kit game too, as long as the page keeps the contract in [platform.md](platform.md) and the game has `game.json` and `src/sim.ts`. Pass `--dir` when the game is not in `games/<slug>`.

## Standalone mode

Needs Node 22 or later. Any package manager works. The examples use npm.

```bash
# Scaffold: copies templates/game and templates/spec.md
node <skill-dir>/scripts/new-game.mjs <slug> "Title"
#   default game folder: games/<slug>     (--dir <path> to change)
#   default spec file:   docs/games/<slug>.md   (--spec <path> to change)

cd games/<slug> && npm install        # vite, typescript, playwright
npx playwright install chromium       # once per machine, for the playtest
npm run dev                           # dev server with the SDK stand-in
npm run typecheck
npm test                              # node:test on test/*.test.ts
npm run build                         # dist/ is the upload
```

From the repo root:

```bash
node <skill-dir>/scripts/playtest.mjs <slug>                 # taps until the play ends
node <skill-dir>/scripts/playtest.mjs <slug> --hold 1900     # one hold of 1.9 s instead
node <skill-dir>/scripts/playtest.mjs <slug> --play path.mjs # custom pointer path
node --experimental-strip-types <skill-dir>/scripts/balance.mjs <slug> --seeds 40
node <skill-dir>/scripts/check-source.mjs <slug>
node <skill-dir>/scripts/publish-draft.mjs <slug>
```

Every script finds the game in `games/<slug>`, then `<slug>`, then the current folder when its `game.json` names that slug. `--dir <path>` overrides the search. `--experimental-strip-types` is needed on Node 22 to load a TypeScript sim. Node 23.6 and later load it without the flag.

A custom `--play` file exports `async function play(page, { box, x, y })`. It gets the Playwright page and the canvas centre, and returns when the play should have ended.

## What standalone mode does not have

The starter shell is small on purpose. A shared kit usually adds these. Without one, write the few lines the game needs inside the game folder, and only when the spec asks:

- **Share image.** No Share button. If the spec wants a result card, draw it on a canvas and download it as a PNG. The hub does not grant the frame a share sheet or clipboard access.
- **Juice helpers.** No `squash`, shake, spark pool, or sound helper. The limits to keep are in [../phases/juice.md](../phases/juice.md).
- **Manifest test.** Nothing checks `game.json` automatically. Check it by hand against the board rules in [platform.md](platform.md).
- **Lint and format.** None configured. Add the repo's own, if any.

When a second game appears in the same repo, move `src/shell.ts`, `src/sim-types.ts`, and `dev-sdk.ts` into one shared package and import them from both games. That package is the repo's kit, and the repo is in kit mode from then on.
