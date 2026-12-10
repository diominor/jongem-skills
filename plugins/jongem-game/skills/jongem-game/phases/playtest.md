# Playtest

Canvas games do not show up in a DOM snapshot. Run the script and look at the pictures.

Kit mode: the repo's playtest command. Standalone mode, from the repo root:

```bash
node <skill-dir>/scripts/playtest.mjs <slug>
```

It needs `vite` and `playwright` installed for the game, and a Chromium for Playwright (`npx playwright install chromium`, once per machine).

The script picks a free port, starts that game's dev server, and drives Chromium at 390×844:

1. Wait until `#stage` is `data-phase="title"` and `window.__jongem.phase` is `title`. It does not wait for the network to go idle.
2. Play, then the pointer path, then the result. The default path taps the centre until the play ends. Use `--hold <ms>` for one hold, or `--play <file.mjs>` for a drag or a timed path (see [../reference/commands.md](../reference/commands.md)).
3. Retry and finish again. Share, when the result screen has that button.
4. Fail on `pageerror` or `console.error`.
5. Build production and fail if `dist` contains `__jongem` or the dev SDK stand-in.

Screenshots and `report.json` land in `playtest-out/<slug>/`. Keep that folder out of git.

The hub frame is smaller than the phone (see [../reference/platform.md](../reference/platform.md)). When the stage zooms by whole numbers or the layout is tight, also check the game at 359×666. In kit or own-engine mode, add that size to the repo's own playtest.

Gate: exit 0, a numeric score, and the three shots (title, playing, result) show the game you specified. If a shot is blank or the phase never changes, fix the game and run the script again. Do not start a second dev server while it is running.

With the plugin installed, the `playtester` agent runs this and reports. It does not edit.
