# How a game sits on JonGem

The hub is jongem.com. Games run on a separate play origin, jongem-play.com, inside a frame. A game is a folder of static files. It has no server, and it does not change the platform.

## Which prompt to use

The hub's upload page offers a paste-in "게임 정리 프롬프트" (game prep prompt). That prompt tidies an **existing** HTML5 game so the upload scan accepts it. This skill is for a game authored from an idea. Do not paste the hub prompt into a game built here. Where this file is silent, follow the limit the upload page states.

## Frame

The hub embeds a game like this:

```html
<iframe
  src="https://jongem-play.com/g/<slug>/index.html"
  sandbox="allow-scripts"
  referrerpolicy="no-referrer"
  allow="fullscreen"
></iframe>
```

The frame's origin is opaque. An image file loaded there counts as cross-origin, so a canvas that has drawn one is tainted: `toDataURL`, `toBlob`, and `getImageData` on it throw. Put that canvas on the page as it is, and never read it back. A dev server does not show this. Only the uploaded game does. `localStorage` does not stick. Cookies are not sent. The play origin's content security policy allows scripts, styles, images, and connections from that origin only. `eval` and `new Function` are refused. The upload scan rejects remote script URLs and SVG files, and a URL written in a comment still counts.

**Size.** The frame is smaller than the phone. On a 375-wide iPhone the hub gives the game about 359×666 CSS pixels, not 375×812. A stage that scales by a fraction (the shell's letterboxed 540×960) only shrinks a little. A pixel stage that zooms by whole numbers falls a step: a 180-wide stage needs 360 for 2×, gets 1×, and sits small in the middle. A playtest at 390×844 does not show this. Run one at 359×666 too.

## Bundle

- A folder whose top file is `index.html`, with relative asset URLs. With Vite that is `base: './'`.
- This tag, unchanged, as a classic script before the game module:

  ```html
  <script src="/sdk/v1.js"></script>
  ```

  It is an absolute path on purpose. On the play origin it resolves to `https://jongem-play.com/sdk/v1.js`. Do not bundle, rename, or copy the SDK, and do not add `type="module"`. Vite warns that it cannot bundle the tag. The warning is expected.
- No `eval`, `new Function`, remote URL, or SVG file anywhere in the game's source. `scripts/check-source.mjs` checks this.
- No `localStorage`, `sessionStorage`, `indexedDB`, or cookies. Persist with the SDK's `save` / `load` when the spec asks for progress.
- No `alert`, `confirm`, `prompt`, pointer lock, `window.open`, or navigation.

## Score SDK

`/sdk/v1.js` sets `window.JonGem`. One play is:

1. `ready()` once when the page boots
2. `start()` when the player begins, or `start(onBegin)` when the board is replayable
3. `progress(board, value)` during the play, at most every 200 ms
4. `score(board, value)` for the result, then `end()`

Values are whole numbers from 0 to 2^53−1. Guard a missing SDK, so the page still plays when opened outside the hub. Ranked scores exist only inside the hub frame.

**Boards.** One to five per game. The id matches `^[a-z][a-z0-9_]{0,31}$`. Kind is `score`, `time_ms`, or `count`. Direction is `higher` or `lower`. `min`, `max`, and `perSecond` are whole numbers, and `perSecond` is at least 1. The upload form calls `perSecond` `maxPerSecond` and `direction` `better`. The hub checks each score against the range and the per-second rate.

**Replayable boards.** After the hub answers `start(onBegin)`, the game runs a fixed step. Each step calls `tick(input)` with a whole number from 0 to 2^24−1, and all chance comes from `random()`. No `Date` or `performance` in the score, no reading pixels for the score, and the rules must not touch the DOM. Set `replayable: true` on that board in `game.json`, and pass `stepHz` (1–120) to the shell.

**Save.** `save` / `load` keep one JSON slot per player: 64 KiB of text, nesting 32 deep at most, 1 MiB per player in all, one save every 2 seconds. Errors come back as `too_large`, `too_deep`, `not_json`, `too_often`, `signed_out`, or `unavailable`. Check size and depth before sending, debounce saves, and start from a default save when `load` fails. Put a version number in the data and migrate old versions on load. Use save only when the spec asks. A replayable score must not depend on the save.

## The shell contract

A shell (a shared kit's `mountGame`, or the starter's `src/shell.ts`) owns the parts every game repeats. Whichever one the repo uses, it must do this, and the playtest script depends on it:

- A 540×960 logical stage, letterboxed to 9:16, drawn in canvas inside `#stage`.
- One pointer. Space mirrors it on desktop. The phone path is the pointer.
- Title, play, and result screens, with instant retry. `#stage` carries `data-phase` of `title`, `playing`, or `result`. Buttons are named Play and Retry. The result score is in `.score`.
- The SDK order above: `ready` at boot, `start` on Play, throttled `progress`, then `score` and `end`.
- In dev only, `window.__jongem` is `{ phase, state(), step(input), seed }`. A playtest reads a canvas game through it. Input bits are 1 held, 2 pressed, 4 released. A production build must not contain it.
- In dev only, the dev server answers `/sdk/v1.js` with a stand-in that logs calls and begins immediately. A production build must not contain the stand-in.

Game code does not read `window.__jongem`.

## The game's part

- Rules in `src/logic.ts`, pixels in `src/draw.ts`, numbers in `src/tuning.ts`.
- Chance in a live play is the session's `random()` after start, passed into the logic. Headless sims use a seeded generator (mulberry32). Never `Math.random`.
- `game.json` declares slug, title, a one-sentence summary, and the boards.

```json
{
  "slug": "pebble-drop",
  "title": "Pebble Drop",
  "summary": "One sentence about the play.",
  "boards": [
    {
      "id": "score",
      "kind": "score",
      "direction": "higher",
      "min": 0,
      "max": 1000,
      "perSecond": 1000,
      "replayable": false,
      "name": { "ko": "점수", "en": "Score" }
    }
  ]
}
```

## Analytics

A game does not call an analytics host. The play origin blocks the connection.

The shell reports lifecycle events with one `postMessage` to the parent frame: `{ source: 'jongem-games', type: 'track', name, data }`.

| Event | When | Data |
| --- | --- | --- |
| `game_start` | the play begins | `game`, optional `mode` |
| `game_end` | the play ends | `game`, `score`, `duration_ms` |
| `retry` | Retry, before the next start | `game`, `score` |
| `result_card` | a share image is saved or shared | `game`, `method` (`web_share` or `download`) |

Do not assume the hub records these. It may drop frame messages it does not know. They are sent so a later hub change can use them without a rewrite of the game. Send them on lifecycle changes only, never per frame: messages from the frame are rate limited, and score traffic shares that budget.

## Feel

Rules readable in one sentence on the title screen. Rounds of about 30–90 seconds, an easy first moment, then a fast ramp. Retry is instant.
