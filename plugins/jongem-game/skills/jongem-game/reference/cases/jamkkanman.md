# Case: 잠깐만요! (jamkkanman)

This is one game's record. It is not a rule. Read it for how a question in [../decisions.md](../decisions.md) was answered once, and what was tried and taken back.

- Repo: `diominor/jamkkanman` (private). Its `docs/` folder is the source of truth: `docs/design/` for rules and screens, `docs/story/` for personas, the writing guide, and the scripts.
- It is a long, text-heavy deduction game. Its answers about text length, reveals, and leaks come from that genre. Do not carry them into an action game.
- Built 2026-12-05 to 2026-12-10. It was not built with this skill's starter. It has its own engine (Phaser 3, a 180–216 × 320–480 logical stage at whole-number zoom), its own commands, and its own playtest, so it ran like kit mode.
- Genre: a 9:16 pixel deduction game. A temp worker is framed at each new office. In the meeting room, the player taps the odd phrase in a villain's statement and answers with a record card. Modes: a five-chapter story, endless generated cases, and a daily seed. A case is about 10–15 minutes, not 30–90 seconds.

## Answers

| Question | Answer | Why |
| --- | --- | --- |
| What ends a play? | A wrong accusation is a bad ending. Mental reaching 0 ends the meeting. | The hidden villain is the point. Guessing must cost the case. |
| Can random input do well? | No. The random bot gets D in 493 of 500 cases, the perfect bot S in 500 of 500. Every generated case is checked solvable. | A deduction game that random taps can pass is not a deduction game. |
| Does the easy way out cost something the player can see? | Yes. "같은 짓으로 받아치기" skips a statement with no evidence and raises 물듦 (becoming like the villain). Built-up 물듦 lowers the next case's starting mental and darkens the ending. The cost is printed under the button. | The person wanted a moral cost. The first version hid it, and testers did not know what they had paid. |
| What happens to taps when the screen changes? | Each screen destroys the last one's objects. A test compares live tap targets with the hitbox list. Mashing the punishment no longer skips the report. | Buttons from the last screen still answered taps. Mashing ran straight past the report: "리포트 화면을 못보고 바로 넘어가는 상황이 너무 자주 발생해". |
| Can the answer be read from anything but the clues? | No. Statements clash with a record at one marked phrase only. Everyone's first talk has the same shape (a manner line from one of six types, the seat's work lines, the manner's second line, an impression), and everyone has the same face. A test over 3000 seeds checks it. | The villain once smiled while the others did not, and only the villain spoke type lines. A player could learn "this line means villain". |
| What repeats when the same player plays again? | Openings, blame channels (12), record shapes (7), statement shapes, and names all vary. Names met before are not drawn again. The same villain never comes twice in a row. | "2판만 하면 지루해". "사건의 시발점이 되는 이벤트는 또 거의 동일해서 금방 지겨워졌어". Same animal and same name broke immersion. |
| How long may one line of text be? | 24 characters a line, about 13 on a button. One thought a line. Longer text is cut at sentence ends and tapped through. A test checks every line. | "글이 많고 외워야 할 게 왜 이렇게 많냐". |
| What must the player remember? | Nothing. A record becomes a card the moment it is picked up, and the hand of cards is always on screen. There is no notebook screen. | Same playtest note. |
| When does a hidden idea get its name? | Harassment and villain-type names show only on the result screen and in the dex. Game words the player must act on (물듦, the mirror button) are explained where they first appear. | "'냉기형'이 뭔지 사람들이 모를꺼야". "'똑같이 갚기'가 정확히 뭘 의미하는 건지 모르겠어". "'물든다'가 뭔지 사람들이 모를거 같아". |
| Does every line say who says it? | The hero's inner voice sits in its own panel headed "(name) 속마음", away from speech. The villain's statement is in a bubble with a tail to the face. The hero's question is shown above the villain's answer. | The inner voice under the villain read as the villain's. An answer with no question above it read as the villain talking to themself. |
| Where is the script written before the code? | In `docs/story/`: personas first, then a script per case, then the code. Records are placed in the order the script needs, and some open only after talking to the person who points at them. | "너무 AI티가나고 번역체라 문맥 파악도 안되고". In chapter 2, every record lay at the hero's desk and the story read out of order. |
| What does the player read for the next step? | A gold goal band at the top: "▶ 펭구 대리와 얘기하기", "▶ 내 자리 기록 줍기". The hero's inner voice says why. Arrows carry a count of what is left that way. | "뭐를 왜 눌러야하고 왜 선택해야하는지 전혀 모르곘어". "'할 일' 부분이 눈에 잘 안들어와". |
| How does a new player learn the second action? | A 30-second practice on the real statement screen. Everything is shaded but the part being explained. The box has a teal rim and a teal tail that reaches the part. Only the lit part can be tapped. | The first practice did not look like the real game. A gold rim vanished on the gold goal band. |
| Does the stage keep whole-number pixels? | Yes, except in a frame too narrow for 2×, where it scales to fill. | The hub frame on a 375-wide iPhone is about 359×666. 180 × 2 does not fit, so the game drew at 1× in the middle. |
| Where can a part stand in a scene? | Each prop has a spec: floor, wall, or ceiling, how deep it reaches into the floor, real height, and the face that must stay visible. Each room has a floor line and a ceiling. Animals scale by real size. | Props floated, rode up walls, or crossed the ceiling until positions became data. "각 장소마다 제원을 저장해놓자". |
| What do the names lean on? | Anthropomorphic animals with one-word names drawn from a pool per species (너굴, 펭구), plus a job title (너굴 팀장). No surnames. | "빌런과 동일한 이름을 가진 사람이 피해를 입을 수도". |
| What could read as hurtful to the hub's players? | No clinical labels (narcissist, psychopath): types are shown by behaviour. No real people, companies, or cases. Punishment is slapstick only (toy hammer, pinch, tickle). No rays spreading from a centre. | The person asked why the types avoided diagnosis words, and kept that. Radial rays recall the Rising Sun flag in Korea: "거의 인종 차별급으로 쓰면 안되는 이펙트". |
| Is the screen balanced? | Reading and tapping content sits in the middle, between the top bars and the bottom buttons, moved down by half the spare room. | "UI가 위, 아래로 쏠려있는거 같아". |
| Is every label readable on a small phone? | Runs at 390×844, 375×667, and 359×666. Top bars are 20 px rows with text centred. | Letters under the bars were cut, then the bars looked cramped: "너무 좁다? 작아보여". |
| Is a fast run of taps part of the play? | Only in the punishment. Everywhere else a tap is one decision. | The punishment is a mash. That is why its taps had to stop at the next screen. |
| When are upload files rebuilt? | Only when the person asks. | As in life-fall. |

## Tried and taken back

- **A sample "first day" case before the story.** It had the same pattern as chapter 1. "똑같아서 빠르게 지루해져". Removed. The practice now leads straight into chapter 1.
- **A skip button in the practice.** The practice now asks in its first line whether to practise, and has no skip once in.
- **Radial speed lines behind the shout.** Removed in every effect. The shout became lettering art with a brush stroke, a fly-in, a stamp, and a shake.
- **"모순입니다!" as the evidence shout.** Nobody says it. Replaced by "말이 다르죠!".
- **"수법" (method) and "꼼수" on screen.** They read like advice on how to do it. The screen says "괴롭힘" (harassment) instead.
- **"똑같이 갚기" as the mirror button.** Unclear. It became "같은 짓으로 받아치기", with a confirm screen, the hero's actual words, and a line of self-reproach.
- **An inner voice after talks that hunted for the culprit** ("아직 모르겠다."). It now says how the person came across.
- **A big penalty for over-punishing.** It made exposing the villain feel like a mistake. Lowered.
- **Many punishment tools** (water, paper rain, public shaming). Cut to three slapstick ones.
- **Fixed villain names and faces.** Drawn each case.

## Caught only after upload

- **Half-size on the hub.** On a 375-wide iPhone the hub's frame is about 359×666. Whole-number zoom fell to 1×, so the 216×480 stage sat small in the middle with black bars. The dev server and a 390×844 playtest never showed it. Now a frame too narrow for 2× gets a filling zoom, and the playtest runs at 359×666 too. [../platform.md](../platform.md) records the frame size.

## How the work ran

- One GitHub issue per change, written before the work, closed with a comment on what changed. Playtest notes became issues in batches.
- One command for done: typecheck, lint, unit tests, build, bot sim, upload check. Screen changes also ran the browser playtest, and the screenshots were read.
- Rules that must not break (no network, no storage, the SDK tag, the line length, the banned words) were written in the agent guide and enforced by tests.

## Tools that came out of it

These live in the game repo until a second game needs them.

- **ai-parts, second use.** The office, rooms, and props came from an image model and a post-process: find the pixel grid, take the mean of each cell, cut parts off magenta, pack an atlas. A reference picture with each request kept the pixel size the same across sheets. Each request printed its image count, tokens, and estimated cost. This is the second game on the method, so its scripts are now a candidate for the shared kit.
- **Korean text.** `{{name|josa}}` templates that pick the right particle, including words that end in Latin letters (부엉 PD와, not 부엉 PD과). With life-fall's glyph check, this is the second game with Korean text helpers.
- **Spotlight practice** (`coach.ts`): shade, a lit hole, a box with a tail, and only lit buttons live.
- **Text tests**: line length, one marked phrase per statement, banned words, no type names before the result.
- **Leak tests** for generated cases: run thousands of seeds and check that the villain is not told apart by lines, seat, or face.
- **Stage size** (`view.ts`): whole-number zoom with a fill fallback for narrow frames, and a test of sizes including the hub frame.
- **A dev hook with hitboxes** (`window.__jj`): state, step, seed, phase, and every live button's box, so a Playwright test can find and tap Phaser buttons.
