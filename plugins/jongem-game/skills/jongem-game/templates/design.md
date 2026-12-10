# __TITLE__ design

- Slug: `__SLUG__`
- Spec: [SPEC.md](./SPEC.md)

How the game looks and how its code is built. The rules live in the spec. Update this file when the structure changes.

## Look

- Method: one of `shapes`, `pixel`, `anidoodle`, `ai-parts`, or another art skill.
- Candidates shown: the methods that had a still, and where the stills are.
- Stage: logical size, zoom rule, what happens on a narrow frame.
- Palette: the colors and what each one means.
- Fonts: name, license, how it is cut. Smallest size per kind of text.

| Picture or drawing function | Size | Format | Notes |
| --- | --- | --- | --- |
| <name> | <w×h> | <code, PNG, JPEG, atlas> | <what it shows> |

## Build

### Data shapes

The game state and the records the rules pass around, as TypeScript types or tables.

### Files

| File | Holds |
| --- | --- |
| `src/logic.ts` | <rules> |
| `src/draw.ts` | <drawing> |
| `src/sim.ts` | <policies> |

### Randomness

Which features use the rule stream and which use the decoration stream.

### Time

Fixed step or frame time. What slows or pauses.

### Save

The save shape and version, its size against the limit, and when it is written. Or "no save".

### Tests

| Spec acceptance line | Locked by |
| --- | --- |
| <line> | <test file, playtest, or balance> |

## Decisions

| Question | Answer | Why | Source |
| -------- | ------ | --- | ------ |
| Which art method? | <method> | <why, a few words> | asked |
