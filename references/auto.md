# Automatic mode

`/phase-flow auto [plan]` runs phases one after another in one session, as far as the owner allows for that run. The plan is the one Run mode uses, and the owner can switch between the two at any phase.

**The main session is the orchestrator.** It reads the brief, starts helpers, checks their work, updates the page, and commits the record. It never edits a product file. A **builder** does one phase in a fresh context; a **verifier**, which did not write the code, checks it (`helpers.md`). `run.md` is written for the session that does the work and is not needed here, and neither is `git.md`, except for uncommitted changes. A helper cannot ask the owner, so a decision of the owner sets its phase aside while the others go on.

## Before the first phase

1. Look in one call: the branch is the plan's, `git status` is clean, is there a remote, and does `gh` work. Copy the owner's answers from the page.
2. Work out the run: each phase in order with model and effort, which ones would wait for the owner, where the whole run would stop, and the total expected time. Show it as the run's plan, then ask:
   - **How far.** Recommend B for most plans.
     - **A. Until the first point that needs you:** the first gate, question, or open check.
     - **B. Everything up to the release.** Checks and questions are collected while the rest goes on.
     - **C. Everything including the release.** Offer it only when the owner asks, and never recommend it when texts or screens change. State exactly what will merge and deploy and how to undo it. The choice of C here is the yes that `publish.md` requires, for this run only. Nothing is released while a check is open, a question is unanswered, or anything failed.
   - **The session.** Name the model and effort it should have been started with (the strongest any remaining phase needs; `meta.autoStart` in the page data) and whether the model matches. Recommend restarting when it is weaker. A session cannot read its effort, so ask the owner to confirm it.
   - **Permission prompts.** Those of the helpers appear here, an unanswered one holds up the run, and the computer has to stay awake.
3. State what is not asked: the run does every phase in the range unless the owner names a limit, and helpers choose new wording themselves, each with an owner check.
4. Without the Agent tool, say so and name the by-hand command. Do not imitate this mode by doing several phases in the main session.

## The loop

Take the first phase in plan order that may start: not completed, not a gate, not set aside, everything under "Depends on" completed, and nothing under "Before a phase" holds.

1. **Copy new answers** from the page (`answers.mjs … --apply`). One can complete a gate, change a later phase, or bring back a phase that was set aside: that phase is then next. `record.mjs … resume`, and tell its builder the answer and to go on from the first unmet item. **Look at the last CI result,** if there is CI: `gh run list --branch <branch> --limit 1`. Red because of this plan goes to a builder as a repair before the next phase starts; red on the base branch too is a finding.
2. **Mark it as started:** `record.mjs … start P03 --page`, publish the page, `save "Plan: P03 started"`. The builder cannot publish. After a phase that passed, this is one step with its verdict (step 6).
3. **Start the builder** and the alarm for the 30-minute updates (`messages.md`), and wait for its report. Start nothing else and change no file until it arrives. The same holds while a verifier or a repair runs.
4. **Do not trust the report.** In one call: the phase's status, `check.mjs`, `git status`, and the commits since the base commit. **STATUS: handover** is not an end: the phase had grown long. When the folder is clean, `record.mjs … resume P03 "handed over after 50 min, 3 of 5 done"`, and start a fresh builder with the same prompt. After a second handover of the same phase, say in the report that it was cut too large.
5. **Start the verifier** at the level that fits what was touched. Afterwards `git status` is still clean. A remark marked SERIOUS becomes a finding for the owner (`questions.md`), also when the phase passed.
6. **Pass:** copy new answers (step 1), then in one call `record.mjs … log P03 check "Verified by a second helper (level, round): pass."` and `start P04 --page`. Publish once, `save "Plan: P03 verified, P04 started" --push`, and tell the owner in the short form of `messages.md`. This push is the only one of the phase: nothing is pushed before it passed. **After a test phase, or when no phase follows,** log, publish, and `save --push` without starting another, and wait for the CI result: `gh run watch <id> --exit-status --interval 30 > <file outside the repository> 2>&1` in the background, then the end of the file. **Fail:** "After a fail" in `helpers.md`.

Never run two builders at once: they share one branch and one folder, and in real plans too few phases could overlap to be worth the merges.

## Setting a phase aside

At level B or C, a phase is set aside, and the run goes on, when its builder ended "partial" or "blocked" or with a question, when the repairs are used up, or when its helpers stopped early twice.

1. Confirm that the folder is clean and the quick check passes. If not, send the builder back once to take its unfinished work out with `git revert`. If it still fails, the run stops: the next phase would build on something broken.
2. Record the phase's status, its question or evidence, and "Waiting for owner". Publish the page and `save`, without a push: work that waits or failed goes out with the next phase that passes, or at the end of the run.
3. Tell the owner (`messages.md`, "In the middle of a phase") and notify them (`questions.md`): what is needed, what waits, what goes on.
4. Take the next phase that may start. **The plan decides what is independent, not an impression:** a phase that depends on the waiting one, directly or through another, waits too. So does one whose "In scope" names a file the waiting phase already changed (`git diff --name-only` from its base commit). In doubt, it waits.

A phase left "blocked" or "partial" earlier may be taken up once its reason is gone; say so in the opening batch. One "in progress" at the start of a run is handled first (`resume.md`).

## Before a phase

It does not start, and the run looks for another, while it is a gate or depends on something not completed; while a Q- question or C- item that touches it is open; or when it is the publish phase and the owner did not choose C, a check is open, or another phase is not completed.

## What stops the whole run

- No phase is left that may start, or the owner's limit is reached.
- Level A, and something needs the owner.
- The quick check fails and the waiting phase's work cannot be taken back.
- The folder has uncommitted changes that no phase of this run made.
- `check.mjs` fails, and not for a slip in the record the orchestrator can correct.
- A new critical finding concerns data loss, security, or the phases to come.
- A usage limit: another helper would meet it too.
- The same outside fault stopped two phases in a row, such as a missing permission or a service that is down.

## What the orchestrator never does

Answer a question for the owner, or approve a finding or a plan change. Edit product files, also not a "small fix" after a failed verdict. Skip the verifier. Go past a waiting phase on an impression. Ask about a small problem noticed on the way.

## Ending the run

Correct "Now" with `record.mjs … now` if it no longer fits, publish the page, and `save --push`, so that nothing exists on this computer alone. Close with the report of `SKILL.md`, and notify the owner. "Where it stands" says what stopped the run. "What I need from you" lists each phase set aside with the one thing it needs, what waits for it, and where to answer. "Done" lists each phase with its status and verdict. "Next step" is `/phase-flow auto` again once the stop is cleared, or the by-hand command for the phase that needs attention.
