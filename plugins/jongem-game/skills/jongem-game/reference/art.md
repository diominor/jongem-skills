# Art methods

A game's art comes from one method, picked in the blueprint from stills and named in `DESIGN.md` ([../phases/blueprint.md](../phases/blueprint.md)). The method is a choice, not a rule of the game: changing it later touches `src/draw.ts`, `src/assets/`, the design's Look section, and the spec's Originality section, and nothing in `logic.ts`, `tuning.ts`, or `game.json`.

When the person names a method, use it. When they do not, show stills of two or three candidates and let them pick.

## The methods

| Method | What draws it | What ships in the game | Use it for |
| --- | --- | --- | --- |
| `shapes` | Canvas paths and text in `draw.ts` | Code only | Abstract games, fast prototypes. The default. |
| `pixel` | The `jongem-pixel` skill and library, from the same marketplace | Code only: sprites are text drawn on canvas | Characters, pickups, and enemies in a pixel style |
| `anidoodle` | The Anidoodle skill (`alexgreensh/anidoodle`, Apache-2.0), run outside the game | Image files in `src/assets/` | Painted or pencil stills: a backdrop, a prop, a character pose |
| `ai-parts` | An image model (Nano Banana 2 so far) makes sheets of parts, a script cuts them into one atlas, and the game assembles them | One atlas image and a parts index in `src/` | Many variations from few pictures: buildings from walls, windows, and props, a hero whose clothes change |
| another art skill | Any installed skill that outputs image files | Image files in `src/assets/` | Whatever that skill is for |

Use one method per game so the pictures match. A mix (a painted backdrop behind pixel sprites, say) needs a reason in the spec.

Whatever the method, anything that changes with state is drawn in code every frame: the score, a glow that grows, sparks, a highlight on the thing under the finger. A file holds only what stays still.

## Code methods (`shapes`, `pixel`)

Nothing extra to ship. For `pixel`, follow the `jongem-pixel` skill, run its checker, and keep its sprite data in `src/`. Name the method in the spec and you are done.

## File methods (`anidoodle`, any other skill that outputs images)

Every file method follows these rules, so a new one can be swapped in without touching the rest of the game.

**Make the files outside the game.** The drawing tool, its packages, and its browser stay in their own folder. They are never a dependency of the game. Only the finished files are copied in.

**Size.** Render at the size the game draws the picture on the 540×960 stage. Never scale a picture up when drawing. A full-screen backdrop is 540×960. For pixel-style files, scale only by whole numbers and set `ctx.imageSmoothingEnabled = false` before drawing.

**Format.**

| Picture | Format |
| --- | --- |
| Opaque, painted, or photographic (a backdrop) | JPEG, quality about 80 |
| Needs transparency (a character, a prop) | PNG |
| Vector | Not allowed: the play origin rejects SVG |

Keep the art small. Check the file sizes in `dist/assets/` after the build. Two pictures, a 540×960 JPEG backdrop and a 240×320 PNG prop, came to under 90 KB.

**Load.** Put the files in `src/assets/` and import them, so the build hashes them and the paths stay relative:

```ts
// src/draw.ts
import roomUrl from './assets/room.jpg';
import lampUrl from './assets/lamp.png';

function picture(url: string): HTMLImageElement {
  const image = new Image();
  image.src = url;
  return image;
}

const room = picture(roomUrl);
const lamp = picture(lampUrl);

export const picturesReady: Promise<unknown> = Promise.all(
  [room, lamp].map((image) => image.decode().catch(() => undefined)),
);
```

**Wait for the pictures before mounting.** The shell draws the title screen before the first play. If the pictures are still loading, the title is drawn without them.

```ts
// src/main.ts
import { draw, picturesReady } from './draw.ts';

picturesReady.then(() => {
  mountGame({ /* as before */ });
});
```

Keep a plain fill as a fallback in `draw.ts`, so a picture that fails to load leaves a playable game, not a blank one.

**Credit.** In the spec's Originality section, name the tool and its license, and say the pictures are original. For a generated image, the tool's terms must let the hub host it, and the prompt must not name another game.

**Check.** The source check and the playtest pass, and the title, playing, and result screenshots show the pictures.

## Anidoodle notes

Follow the Anidoodle skill for drawing. These points are what matter for a game:

- Render a still at the game's real size (`--size 240x320`, not a big one shrunk later).
- For a transparent prop, leave out the paper fill.
- Its wash and pen tools round every corner. Fill straight things, such as a window or a table, with plain canvas paths.
- Render twice and compare the hashes. The same code gives the same file.

## ai-parts notes

An image model draws parts, not finished scenes. A script cuts them out, and the game puts them together in code. A few dozen parts give many buildings and many outfits. Every file rule above still applies. The first game to use this method was life-fall ([cases/life-fall.md](cases/life-fall.md)). Its scripts in `games/life-fall/art/` of `diominor/jongem-games` are the reference. Copy them and change the sheet list and the part sizes for the new game. jamkkanman ([cases/jamkkanman.md](cases/jamkkanman.md)) used it for pixel-art rooms and props, which added the pixel notes below.

- **Sheets.** One sheet per kind of part (walls, windows, props, poses). Each part sits apart from the others on a flat magenta (`#FF00FF`) background, so cutting is a color key with no guessing. No text in any picture. The code writes the text.
- **Style lock.** Send one or two reference pictures with every request. To keep one hero across stages, send the same hero reference with each stage's sheet and change only the clothes in the prompt.
- **Candidates.** Make more than one candidate per sheet, look at them, and write the chosen one into the sheet list. Keep the raw sheets outside the repo.
- **Record.** A manifest in the game's `art/` logs, for every image, the tool, model, full prompt, reference files, date, and hash. Do not delete entries.
- **Cut and pack.** Cut each part by its connected pixels, scale it to the size the game draws it, and pack all parts into one WebP atlas with a generated index. The same input gives the same files.
- **Assemble.** Pick parts with the decoration RNG, never the rules RNG. Draw anything that changes with state in code on top.
- **Pixel art.** An image model draws pixels of uneven size (3–5 source pixels each, varying across one picture). Find the grid from where colors change, take the mean of each cell without its outer edge, then cut the palette. Do not clean up specks afterwards: on a correct grid they are real details. A reference picture with every request keeps the pixel size the same across sheets. Small renders (512) are too coarse to find a grid: use them for layout drafts only.
- **Cost.** Print each request's image count, tokens, and estimated cost, and log them beside the manifest. Use the expensive model for the first reference picture only, and a cheaper one with that reference for the part sheets.
- **Keys and terms.** Read the API key from an ignored `.env.local` or the environment only. Before the first sheet, check that the model's current terms allow hosting the output, and write the model id, date, and watermark note in the spec's Art section.

## Adding a method

Add a row to the table. A method either ships code (follow the code rules) or ships image files (follow every file rule above). Write any notes it needs in its own section, as Anidoodle's are.
