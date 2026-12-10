# Retro

This phase turns one game's feedback into something the next game can use. It writes to this skill's `reference/` folder, not to the game. Run it once the person calls the game done, or after a long round of feedback. Ask before you edit the skill's repo, because it may be shared.

## 1. Collect what the person said

Go back over the conversation and collect only the person's own words about the game. Skip your own replies and tool output. Feedback is anything that changed or rejected a choice: "too long", "this breaks my rhythm", "make it bigger", "I don't get what this bar is".

For each item, write down what was there before, what the person said, and what the game does now.

## 2. Sort each item

| Kind | Test | Where it goes |
| --- | --- | --- |
| A question another game would also face | A different game could answer it differently, and the answer changes code or numbers | A new or sharper entry in `reference/decisions.md` |
| A choice for this game only | It only makes sense with this game's theme, story, or controls | The game's case file |
| A hard platform fact | It breaks on the hub whatever the game is (a sandbox rule, a size limit, a scan rule) | `reference/platform.md` |
| Repeated hand work | The same steps were done by hand twice or more | A tool candidate in the case file. Move it into `scripts/` or the kit only when a second game needs it |

When unsure between "question" and "rule", make it a question. A rule that only fits one game makes the next game worse.

## 3. Write the case file

Create or update `reference/cases/<slug>.md`. Follow the shape of an existing case:

- one line on the genre and the repo,
- a table of the decisions questions this game answered, with the answer and the reason in a few words,
- **Tried and taken back**: what was built, why it was removed,
- **Caught only after upload**, when anything was,
- **Tools that came out of it**.

Say plainly at the top that the case is one game's record and not a rule.

## 4. Update the questions

For each new question, write the three lines every entry has (what it asks, why, what the answer changes), and add its tags. Do not put this game's answer in `decisions.md`. Link the case instead.

When an existing question missed something this game ran into, sharpen its "why" rather than adding a near-duplicate.

## 5. Report

Tell the person which questions you added or changed, what went into the case file, and any platform fact you recorded. If nothing qualified as a new question, say so and why.
