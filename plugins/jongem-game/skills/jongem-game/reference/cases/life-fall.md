# Case: 인생이 떨어진다 (life-fall)

This is one game's record. It is not a rule. Read it for how a question in [../decisions.md](../decisions.md) was answered once, and what was tried and taken back.

- Repo: `diominor/jongem-games`, `games/life-fall`. The game's SPEC predates the Decisions section. Its Juice, Tuning, and Art sections and the README changelog hold the details.
- It is a heavy arcade action game. Its answers about buttons, HUD look, threat size, and weight-scaled effects come from that genre. Do not carry them into a calm or puzzle game.
- Built 2026-12-06 to 2026-12-09 in kit mode.
- Genre: one-hand timing action. Towers of floors fall. Slash them with a weapon, or raise an umbrella to throw them back.

## Answers

| Question | Answer | Why |
| --- | --- | --- |
| How does a phone play it? | Two on-screen buttons, slash and guard. Desktop has bigger buttons and keys. | Holding to guard opened the phone's image-select menu. |
| Is a fast run of taps part of the play? | Yes. No hit-stop on slashes. A tap in the last 0.12 s of the slash rest is buffered. | Hit-stop was tried twice and taken out both times: "멈추니까 연타가 끊기는 느낌". Dropped taps read as lag. |
| Can one action cancel another? | A slash can be cancelled into a guard. A guard right after a landed slash is a parry. | Added after play. It made guarding a skill instead of a pause. |
| Where is the ceiling for effects? | The strongest guard shake (9 px) stays under the crush (10 px). | "임팩트가 크게, 단 게임에 방해될 정도로 크면 안 돼". |
| What drives the size of an effect? | Tower weight (the sum of floor weights) × landing speed, on a log scale. Shake, squash, dust, and thud pitch follow it. | A fixed guard effect felt the same for one light floor and a stack of heavy ones. |
| How real is the motion? | Gravity with linear drag. A guard throws the tower back at restitution × impact speed + a small push. | The first bounce used stored constants, and it felt detached from the fall. |
| Do reach and hit test share one number? | Yes. `handX`, `handY`, and `reach` live once in tuning, and the weapon has three parts (GOOD, EXCELLENT, PERFECT). | The swing art and the hit test disagreed in the first build. |
| Which actions earn score, combo, or meter? | Only weapon hits. A guard throws back and earns nothing. The special meter fills on a landed hit, not on a break. | Guarding first added combo and flash. That rewarded guard mashing. |
| What stops an endless loop? | Bounce heights were lowered. A parry rises 70–100 px. | Guards first threw towers so high that one could guard forever. |
| How many meters? | One. Only the bottom "떡상의 기운" gauge shows progress. The special button stays grey until it can be used, then lights gold. The full gauge shimmers. | The button and the gauge showed the same progress twice. |
| Which cheap strategies must lose? | Greedy (never guard), guard masher, random, and a "late" player who ignores the weapon zones. | Masher and greedy end at 0/40 wins on base gear. |
| How does a stage end? | A boss: the 수능 paper stack, the 취업의 문 gate, the Monday meteor. | "넘어가는 기준이 모호해". |
| Is the hero one person? | Yes. One reference sheet fixes the face and body. Clothes change by era. | The school hero was drawn from a different reference and looked like someone else. |
| What do names lean on? | School, university, office life, and 2026 slang: 딸깍 일섬, 갓생 난무, 칼퇴 발도, 떡상 승천. | The first draft was only about middle and high school, which was too narrow. |
| What HUD look? | Old arcade fighting-game conventions: bars on top, big outlined type, chunky symmetric buttons. | The first UI looked cheap. |
| Is the screen balanced? | Round buttons, then parallelograms, then symmetric shapes. Labels were centered by measuring the screenshot. | "모든 게 평행사변형이니까 기울어진 느낌". |
| How big is the threat? | Floors were scaled up in play, not only on the title. | The falling towers did not feel overwhelming. |
| Who shares? | The hub. The game has no share button. | Sharing is the hub's job. |
| When are upload files rebuilt? | Only when the person asks. | Rebuilding them unasked was noise. |

## Tried and taken back

- **Hit-stop on every damaging slash.** It broke fast tapping. Removed.
- **A constant fever pulse and a zoom on every combo step.** Same reason. Replaced by a shake when a hit lands.
- **Guard adds combo, score, and a flash.** It rewarded mashing. Removed.
- **Guard holds as a hold gesture on phones.** It clashed with the browser. Replaced by a button.
- **A white outline on the floor in reach.** It read as a stray box. Removed. The weapon's three zone bands beside the tower already show reach.

## Caught only after upload

- The shop was a black screen on the hub. The game drew part pictures on a canvas and read it back with `toDataURL`. In the hub's opaque-origin frame that throws. The dev server never showed it. Now the canvas goes on the page as it is, and a test fails if code reads a canvas back. [../platform.md](../platform.md) records the rule.

## Tools that came out of it

These live in the game folder until a second game needs them.

- An AI parts pipeline: `art/generate.py`, `art/process.py`, `sheets.json`, and `manifest.json`. See the `ai-parts` method in [../art.md](../art.md).
- Font subsetting with a test that fails when a Hangul syllable in `src/` is missing from the cut font (`art/fonts/glyphs.mjs`).
- `landingImpact(weight, speed)` in `src/game.ts`: a log map from weight × speed to 0..1.
