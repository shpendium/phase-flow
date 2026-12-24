# Run mode

Run mode does exactly one phase and stops.

## Which phase

Take the phase from the command, or from "Next" in `plan.md`. Then look at its status:

- **not started:** run it, from "Starting" below.
- **in progress:** the last session stopped early. Follow `references/resume.md`.
- **blocked or partial:** read the reason. Continue only when the blocking question is answered or the owner says to go on; then log "resumed" and carry on from the first unmet "Done when" item.
- **completed:** say so and name the next command. Do not redo it.
- **a gate:** a gate is not run. Read the owner's answer from the page or the conversation. If it is there, record it as a D- item, tick the gate's "Done when", set it to "completed" with the date, rebuild the page, and name the next command. If not, say what the owner must do and where.

## Starting

In this order, before changing any product file:

1. Read `plan.md` in full, the findings this phase covers in `findings.md`, and the last lines of `log.md` for this phase and the phases it depends on.
2. Copy any new owner answers from the page into the record, as `references/page.md` says: decisions, check results, notes, and messages. A decision made since the plan was written may change this phase. A check marked "change" for an earlier phase is handled first when it falls inside what this phase may touch, and otherwise becomes a C- plan change. Once the change is made, update the check's "After", set its Decision back to "pending", and empty its Note, so the owner looks at it again.
3. Confirm every phase under "Depends on" is completed. If one is not, stop and say which.
4. Make the start checks of `references/git.md`: the working folder, the branch, and no uncommitted changes.
5. State the model this session is running on and compare it with the phase, and remind the owner of the planned effort, as `references/models-and-effort.md` says. Effort is never checked and never stops a phase.
6. Ask the opening batch, if this phase needs anything from the owner. Most phases need nothing and say "No questions for this phase."
7. Set the phase to "in progress", write "Started" and "Base commit", and add a "start" line to `log.md`. Then run the check, build the page, **publish it**, and commit the record, as Step 4 of `SKILL.md` says. The owner watches the page: it must show "in progress" before the first product file changes. Tell the owner in one line that the page now shows the phase as started.

## Working

- **Only this phase.** "In scope" is the work. "Not in this phase" is binding.
- **Something else looks wrong:** write a new finding in `findings.md` with this phase as its origin, decision "pending", and a recommendation. Do not fix it, however small. The owner decides.
- **Reproduce first.** A finding whose evidence is not "confirmed" is reproduced before it is fixed. If it cannot be reproduced, do not change code for it: report that, and set the finding's status back to "open" with a note.
- **Commit after each finished piece,** as `references/git.md` says.
- **Each time a "Done when" item is met:** tick it in `plan.md`, write a "checkpoint" line in `log.md` saying what was met, then build and publish the page. The page shows the owner "3 of 6 done-when items met" and that line while the phase runs. Publish also when the phase becomes blocked and when a question for the owner is written. Do not publish after every commit.
- **A build phase** runs the quick check from "Repository facts" and no test suite.
- **A test phase** writes checks for the phases it covers, runs the checks for those areas, and fixes only what those phases broke. A failure that exists on the base branch too is a new finding, not this phase's work.
- **Every change a visitor can read or see becomes an owner check.** Write one K- item under "Owner checks" in `plan.md` per thing to look at: where it is, the text before and after for a wording change, and what to look for. Group changes that follow one rule into one check and put the full list under "Details" in the report. The owner answers on the page.
- **Log times come from the clock.** Read the time with `date` when writing a log line. Never estimate it.
- **Helper scripts written for checking** are kept in the plan folder under `checks/`, so later phases reuse them instead of rewriting them.
- **New wording or anything users will read** that the plan did not specify is offered to the owner as options, never shipped unasked.

## Ending

In this order:

1. Run the quick check, or for a test phase the area's checks. Record the result.
2. Tick the "Done when" items that are met. Set the status: "completed" when all are met; "partial" when some are not and the reason is known; "blocked" when the session cannot go on.
3. Write "Finished" and "Commits", and the Report: what changed, numbers, checks, for the owner, details, and next. Numbers are measured. A list longer than a few lines goes under "Details", one line per item, never in free text above the report: the page shows only the report's fields.
4. Update each covered finding: "fixed" after a build phase, "verified" after the test phase that covers it. Update its Coverage row.
5. Rewrite "Now" and set "Next" to the phase that should run next. Add questions as Q- items and anything only the owner can do as T- items.
6. Add a "done" line to `log.md`, or "blocked" with the reason. After the last phase of a plan, set "Next" to "none".
7. Run the check, build and publish the page, commit the record, and push when the plan has a remote.
8. Close with the report from Step 5 of `SKILL.md`. Its "Next" gives the start line and the command for the next phase.

Then stop. The next phase runs in a fresh session.
