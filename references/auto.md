# Automatic mode

`/phase-flow auto [plan]` runs phases one after another in a single session, as far as the owner allows for that run. The plan is the same plan that Run mode uses; nothing is written differently for it, and the owner can switch between the two at any phase.

## The roles

- **The main session is the orchestrator.** It reads the record, starts helpers, checks their work, updates the page, and commits record changes. It never edits a product file itself.
- **A builder helper does one phase.** It is a subagent started with the Agent tool, in a fresh context, on that phase's model and effort.
- **A verifier helper checks the phase.** It is a second subagent that did not write the code and is told to change nothing.

A helper cannot ask the owner a question. Every decision that belongs to the owner therefore stops the run.

## Before the first phase

1. Make the start checks of `references/git.md` and copy the owner's answers from the page, as `references/page.md` says.
2. Work out what the run would do: each phase in order with its model and effort, every point where it would stop and why, and the total expected time.
3. Show that as the run's plan, then ask the opening batch:
   - **How far.** Three levels, with a recommendation that fits the plan:
     - **A. Until the first point that needs you.** Stops at the first gate or open owner check.
     - **B. Everything up to the release.** Owner checks are collected and the run continues; it stops once, before the publish phase, with every check waiting on the page. Recommend this for most plans. A gate whose answer decides later phases still stops the run.
     - **C. Everything including the release.** Offer it only when the owner asks for it, and never recommend it for a plan that changes text or screens users see. State exactly what will merge and deploy and how to undo it. The owner's choice of C in this batch is the yes that `references/publish.md` requires, for this run only. The release still does not happen while a check is open, a question is unanswered, or anything failed.
   - **The cap.** The most phases this run may do. Recommend the whole range; the owner may name a number.
   - **The session.** Say which model and effort this session should have been started with (`meta.autoStart` in the built page data: the strongest any remaining phase needs) and whether it matches. Whether a helper can run above the effort of the session that starts it is not confirmed, so recommend restarting when this session is weaker.
4. Say that permission prompts from the helpers will appear in this session.
5. If the Agent tool is not available in this session, say so and name the by-hand command instead. Do not imitate automatic mode by doing several phases in the main session.

## The loop

For each phase, in plan order, taking the first phase that is not completed and whose "Depends on" phases are all completed:

1. **Check that it may start.** Stop if any condition under "What stops the run" holds.
2. **Mark the phase as started.** The builder cannot publish the page, so the orchestrator does it first: set the phase to "in progress" with its start date and base commit, add the "start" line to `log.md`, run the check, build and publish the page, and commit the record.
3. **Start the builder.** One Agent call, with `model` set to the phase's alias and `effort` to its effort level. The prompt is the phase's `fullPrompt` from `.phase-flow/<plan>/data.json`, built just before with `build.mjs`, followed by the lines below. Then wait for the helper's final report, even when it runs in the background; start nothing else and change no file until it arrives.
   - "The session that started you set your model and effort. Do not state, check, or guess your effort level, and never stop because of it, whatever the plan's rules say about effort."
   - "You cannot ask the owner anything. If a decision belongs to the owner, write it as a Q- item in plan.md, set the phase to blocked or partial, and stop."
   - "The phase is already marked in progress with its start date and base commit; leave those fields as they are. Do not publish the tracker page; the session that started you does that."
   - "End with exactly this: STATUS: completed, partial, or blocked. SUMMARY: three sentences at most. COMMITS: hashes or none. QUESTIONS: the exact questions for the owner, or none. NEW FINDINGS: IDs or none."
4. **Do not trust the report.** Read `plan.md` for the phase's status, run `check.mjs`, confirm `git status` is clean, and confirm the commits exist.
5. **Start the verifier**, on `sonnet` at `high`, with the phase's goal, scope, "Done when" list, base commit, and commits, and these lines: "You did not write this code. Assume the builder's report may be wrong. Change no file. Check each Done-when item against the code, and run the quick check. End with VERDICT: pass or fail, then one line of evidence per item." Afterwards confirm `git status` is still clean.
6. **Act on the verdict.**
   - Pass: add a log line of kind "check" saying the phase was verified by a second helper, rebuild and publish the page, commit the record, and go to the next phase.
   - Fail: start the builder once more with the verifier's evidence. If the second verdict is also fail, set the phase to "partial", put the evidence in its report under "For you", and stop.

While a builder runs, the page shows the phase as started but not its progress item by item, because the builder cannot publish. The page catches up when the builder returns.

Never run two builders at once. They share one branch and one folder.

## What stops the run

A phase that an earlier automatic run marked "blocked" before it changed any file (its base commit has no later commits) may be started again by this run, once the reason is gone; say so in the opening batch.

Before a phase:

- It is a gate that is not completed, or it depends on one.
- It is the publish phase, and the owner did not choose level C for this run.
- An owner check is open and the owner chose level A, or the publish phase is next at any level.
- The cap was reached.
- It is "in progress", "blocked", or "partial". Those are resumed by hand with `/phase-flow run`.
- A Q- question or a C- plan change that touches it is open.
- The working folder has uncommitted changes.

After a phase:

- The builder ended "partial" or "blocked", or reported a question.
- `check.mjs` fails and the cause is not a mechanical slip the orchestrator can correct in the record.
- The verifier failed it twice.
- A new finding rated critical was written.

## What the orchestrator never does

- Answer a question for the owner, approve a finding, or approve a plan change.
- Edit product files, including "small fixes" after a failed verdict.
- Skip the verifier to save time.
- Continue past a stop because the next phase "looks independent".

## Ending the run

Close with the report from Step 5 of `SKILL.md`. Under "Done", list each phase that ran with its status and verdict. Under "For you", say exactly what stopped the run and where to answer. Under "Next", give the command that continues: `/phase-flow auto` again once the stop is cleared, or the by-hand command for the phase that needs attention.
