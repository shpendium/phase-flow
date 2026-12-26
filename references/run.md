# Run mode

Run mode does exactly one phase and stops.

## Which phase

From the command, or from "Next". Then by its status:

- **not started:** run it.
- **in progress:** the last session stopped early. Follow `resume.md`.
- **blocked or partial:** read the reason. Go on only when the question is answered or the owner says so: `record.mjs … resume P03 "why"`, then from the first unmet "Done when" item.
- **completed:** say so and name the next command.
- **a gate** is not run. When the owner's answer is on the page or in the conversation: `record.mjs … gate P04 "what was decided"`, update the page, and name the next command. If not, say what the owner must do and where.

## Starting

In this order, before changing any product file:

1. Read the brief of the phase. It holds the scope, findings, facts, rules, decisions, and the last log lines.
2. Copy the owner's new answers from the page (`page.md`). A new decision may change this phase. A check marked "change" for an earlier phase is handled first when it falls inside this scope, and otherwise becomes a C- item. Once changed, update the check's "After", set its Decision back to "pending", and empty its Note.
3. Confirm that every phase under "Depends on" is completed; if not, stop and say which. Confirm the folder, the branch, and that nothing is uncommitted (`git.md`).
4. **Model:** compare the one this session runs on with the phase. Weaker: stop and say how to switch; continue only on the owner's word, recorded as a decision. Stronger: say so and continue. **Effort** cannot be read by a session, so it is never checked and never a reason to stop, whatever an older plan says: remind the owner of the planned effort in one line and go on.
5. Ask the opening batch, if this phase needs anything. Most need nothing.
6. `record.mjs … start P03`, then build and **publish the page** and commit the record. The owner watches the page: it shows "in progress" before the first product file changes. Say in one line that it does.

## Working

- **Only this phase.** "In scope" is the work, "Not in this phase" is binding. Something else that looks wrong becomes a finding with this phase as its origin and is not fixed, however small (`questions.md`, "A problem noticed on the way").
- **Reproduce first.** A finding whose evidence is not "confirmed" is reproduced before it is fixed. If it cannot be: change no code for it, say so, and set its status back to "open" with a note.
- **Commit after each finished piece.**
- **Each time a "Done when" item is met:** `record.mjs … tick P03 2 "what was met"`, copy new answers, build, and publish. Publish also when the phase becomes blocked or a question is written, and not after every commit.
- **When it takes longer than 30 minutes,** write the updates of `messages.md`.
- **A build phase** runs the quick check and no test suite. **A test phase** writes checks for the phases it covers, runs those areas, and fixes only what those phases broke. A failure that exists on the base branch too is a finding.
- **Every change a visitor can read or see becomes an owner check** (`add K`), one per thing to look at: where it is, before and after for wording, and what to look for. Changes that follow one rule are one check, with the full list in the report's details.
- **A change that is seen rather than read gets two pictures,** if the session can take them: the same part of the screen at the same width and theme, before the change and after. Take the first before editing, or from the base commit in a separate folder. Save them as `pictures/K-001-before.png` and `-after.png` in the plan folder, cut to what changed and under 600 KB, name them in the check, and commit them. Sample data only: no real person's data and no secret. When the change is made again, replace the second one.
- **New wording the plan did not specify** is offered to the owner as options. In an automatic run the helper takes the best and writes an owner check.
- **Scripts written for checking** are kept in `checks/` in the plan folder, so later phases reuse them.

## Ending

1. Copy new answers once more. One that changes this phase is acted on now when it is inside the scope.
2. Run the quick check, or the area's checks for a test phase.
3. Write the report into a file outside the repository, in the bullets of the plan template. Later sessions pay for every line, so keep it to about twelve short ones, measured. A longer list goes into `reports/P03.md` in the plan folder, one item per line, and "Details" names that file. The page shows it all.
4. Add questions and tasks with `add`, saying what each blocks and what Claude can do.
5. `record.mjs … finish P03 completed <file> --now "…" --next P04 --waiting "…"`. Use "partial" when some items are not met and the reason is known, "blocked" when the session cannot go on. It also fills in the commits and updates the findings and the coverage.
6. Build and publish the page, commit the record, and push when there is a remote. When the phase ended early because of the owner, notify them (`questions.md`).
7. Close with the report of `messages.md`. Its "Next step" is the start line and command of the next phase, or first the answer that is needed.

Then stop. The next phase runs in a fresh session.
