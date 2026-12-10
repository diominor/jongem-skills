# Blueprint

The spec says what the game is. The blueprint says how it looks and how the code is built. The two are decided together because they pull on each other: pixel art needs a whole-number zoom, a file method needs a picture pipeline and a load step, and both change the stage size, the files, and the tests.

Write it in the game folder as `DESIGN.md`, beside the spec. Copy `<skill-dir>/templates/design.md` and replace `__SLUG__` and `__TITLE__`. Keep it apart from the spec: the spec changes when a rule changes, the design when the structure does.

Read the spec first, including its **Decisions**. Read [../reference/art.md](../reference/art.md) for the methods, and [../reference/platform.md](../reference/platform.md) for what the play frame forbids.

## Look

1. **Pick two or three candidate methods.** Include the one the person named in the spec, if any. Add the ones that fit the fantasy. `shapes` is always a fair candidate.
2. **Make one still per candidate.** The still is the playing screen at the stage size, with the hero, two kinds of enemy or object, the HUD, and the moment the spec cares about most. Draw it on a throwaway page: a sample screen in the scaffolded game's dev server, or a scratch HTML file. For a file method, make only the few pictures the still needs.
3. **Show them side by side and let the person pick.** This is a taste call. Do not pick for them unless they say so. Write the choice and its reason in the design's **Decisions** table as `asked`.
4. **Remove the sample code.** The stills may stay in the game folder outside `src/` (for example `blueprint/`) so a later pass can see what was chosen. They never enter the bundle.

Then fill **Look** in the design: the method, the stage size and zoom rule, the palette, the fonts and their licenses, the smallest text size per kind of text, and the list of pictures or drawing functions. A file method lists each picture with its size and format.

## Build

Fill **Build** in the design before any play code.

- **Data shapes.** The types of the game state and every record the rules pass around: entities, items, boards, the save. Make states that cannot happen hard to write, for example a tagged union per screen instead of a pile of booleans.
- **Files.** What goes in `logic.ts`, `draw.ts`, `sim.ts`, and any new module. What the kit or shell already gives and what is new. A module the rules need but the shell lacks stays in the game folder until a second game needs it.
- **Randomness.** One stream for rules and score, a separate one for decoration. Say which features draw from which.
- **Time.** Fixed step or frame time. What slows or pauses time, and what does not (input, the HUD).
- **Save.** The save shape, its version, its size against the platform limit, and when it is written. Write "no save" when the spec asks for none.
- **Tests.** Which rule each test locks. Each Acceptance line in the spec names a test, the playtest, or the balance run.

## Gate

- The method was picked from stills, and the person picked it (or said to pick for them).
- The data shapes are written as types or as tables that become types.
- Every tuning name in the spec appears where the design says it lives.
- No sample code is left in `src/`.
