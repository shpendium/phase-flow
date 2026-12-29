# Run mode

Run mode does exactly one phase and stops. **This file and `SKILL.md` are all it needs.** Open another only here:

| When | Read |
|---|---|
| The phase is in progress already | `resume.md` |
| There are uncommitted changes, no git, or a merge is needed | `git.md` |
| The page was never published, cannot be published, or "Send to Claude now" arrives | `page.md` |
| The phase has run for 30 minutes, or the owner asks for help with an item | `messages.md` |
| The publish phase | `publish.md` and `git.md` |

`record` below stands for `node scripts/record.mjs <plan folder>`.

## Which phase

From the command, or from "Next". Then by its status:

- **not started:** run it.
- **in progress:** the last session stopped early. Follow `resume.md`.
- **blocked or partial:** read the reason. Go on only when the question is answered or the owner says so: `record resume P03 "why"`, then from the first unmet "Done when" item.
- **completed:** say so and name the next command.
- **a gate** is not run. When the owner's answer is on the page or in the conversation: `record gate P04 "what was decided"`, update the page, and name the next command. If not, say what the owner must do and where.

## Starting

Before changing any product file:

1. **Read the brief of the phase** (`brief.mjs`). It holds the scope, findings, facts, project rules, decisions, and the last log lines.
2. **Copy the owner's new answers:** save the page's collection `owner` to a file outside the repository (limit 1000) and run `node scripts/answers.mjs <plan folder> <file> --apply`. Do what it lists under TO DO. A check marked "change" for an earlier phase is handled first when it falls inside this scope, and otherwise becomes a C- item. Once changed, update the check's "After", set its Decision back to "pending", and empty its Note.
3. **Look at the last CI result,** when the project has CI: `gh run list --branch <branch> --limit 1`. Red because of an earlier phase of this plan: repair that first, in a commit of its own, and say so; this is the one exception to "only this phase". Red on the base branch too: a finding. Still running: go on, and look again before the end.
4. **Model:** compare the one this session runs on with the phase. Weaker: stop and say how to switch; continue only on the owner's word, recorded as a decision. Stronger: say so and continue. **Effort** cannot be read by a session, so it is never checked and never a reason to stop, whatever an older plan says: remind the owner of the planned effort in one line and go on.
5. **Ask the opening batch,** if this phase needs anything: one numbered list, each item with a recommendation. Most need nothing.
6. `record start P03 --page`. It refuses the wrong branch, uncommitted files, and an unfinished dependency. Publish `data.json` to the page, then `record save "Plan: P03 started"`. The owner watches the page: it shows "in progress" before the first product file changes. Say in one line that it does.

## Working

- **Only this phase.** "In scope" is the work, "Not in this phase" is binding.
- **Reproduce first.** A finding whose evidence is not "confirmed" is reproduced before it is fixed. If it cannot be: change no code for it, say so, and set its status back to "open" with a note.
- **Commit after each finished piece,** as the standing rules say.
- **Each time a "Done when" item is met:** `record tick P03 2 "what was met"`, and report it on the page as the document `live/P03-2` with `text` and `at` (`date -u +%Y-%m-%dT%H:%M:%SZ`). That shows it at once. The whole page is published only when the phase starts, when it is blocked or a question is written, and when it ends.
- **A build phase** runs the quick check and no test suite. **A test phase** writes checks for the phases it covers, runs those areas, and fixes only what those phases broke. A failure that exists on the base branch too is a finding.
- **Every change a visitor can read or see becomes an owner check** (`form K`, `add K`), one per thing to look at: where it is, before and after for wording, and what to look for. Changes that follow one rule are one check, with the full list in the report's details.
- **A change that is seen rather than read gets two pictures,** if the session can take them: the same part of the screen at the same width and theme, before the change and after. Take the first before editing, or from the base commit in a separate folder. Cut them to what changed, keep each under 600 KB, and write in the check where they lie: `add K` copies them into the record under the right name. Sample data only: no real person's data and no secret. When the change is made again, replace the second one.
- **New wording the plan did not specify** is offered to the owner as options. In an automatic run the helper takes the best and writes an owner check.
- **Scripts written for checking** are kept in `checks/` in the plan folder, so later phases reuse them.

**A decision that is the owner's** changes what is built, the scope, what the product says to its users, or anything that costs money or cannot be undone. Ask it at once in at most ten lines: what happened, what is asked with a recommendation, what waits for it, and what to reply. When the owner is not there: `add Q`, go on with what the question does not touch, and end the phase as "blocked" when nothing is left.

**A problem noticed on the way** becomes a finding (`form F`, `add F`) with this phase as its origin and is not fixed, however small. Ask now when it is critical or major, when this plan caused it, or when it stops a "Done when" item. In every other case it waits for the next round: Recommendation "defer", Decision and Status "deferred", Decision note with the date and "kept for the next round". Rate it by its consequence.

## Ending

1. Copy new answers once more. One that changes this phase is acted on now when it is inside the scope.
2. Run the quick check, or the area's checks for a test phase.
3. Fill in `form report` in a file outside the repository. Later sessions pay for every line, so keep it to about twelve short ones, measured. A longer list goes into `reports/P03.md` in the plan folder, one item per line, and "Details" names that file. The page shows it all.
4. Add questions and tasks with `add`, saying what each blocks and what Claude can do.
5. `record finish P03 completed <file> --now "…" --waiting "…" --page`. Use "partial" when some items are not met and the reason is known, "blocked" when the session cannot go on. It fills in the commits, the findings, the coverage, and the next phase.
6. Publish the page, then `record save "Plan: P03 completed" --push`. This is the one push of the phase. **A test phase waits for the CI result of it:** `gh run watch <id> --exit-status --interval 30 > <file outside the repository> 2>&1` in the background, then look at the end of the file. A failure the plan caused is its work. A build phase does not wait.
7. Close with the report of `SKILL.md`. Its "Next step" is the start line and command of the next phase, or first the answer that is needed. When the phase ended early because of the owner, send one notification (`questions.md`, "Calling the owner back").

Then stop. The next phase runs in a fresh session.
