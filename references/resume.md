# Resuming an interrupted phase

A session can end before its phase does: a closed laptop, a usage limit, or a crash. This file says how the next session continues without losing or repeating work.

## How an interruption is recognized

`/phase-flow run P03` or `/phase-flow status` finds a phase whose status is "in progress" at the start of a session. A phase is in progress only while a session is working on it, so this means the last session stopped early.

Before anything else, ask the owner one question: is another session still working on this phase? Continue only on a clear no. Two sessions on one phase damage each other's work.

## What the session reads

1. The phase section in `plan.md`: its base commit, its "Done when" list, and any partial report.
2. The lines for this phase in `log.md`, newest last. The checkpoint lines show which "Done when" items were met.
3. Git: the current branch, `git status`, and the commits since the base commit.

## What the session finds, and what it does

**Nothing changed since the base commit.** The phase had only started. Log "resumed" and run the phase from the top.

**Commits exist and the working folder is clean.** Compare the commits with the checkpoint lines. Tick the "Done when" items the commits prove, run the quick check, and continue from the first item not yet met. Do not redo committed work.

**The working folder has uncommitted changes.** Never discard them. Show the owner the list of changed files in a numbered question with a recommendation:

1. Keep them and continue, when they fall inside the phase's scope and the quick check passes. This is the recommendation in most cases.
2. Set them aside and restart the unfinished item: save them as `resume-P03.patch` in the plan folder, restore the files to the last commit, and continue. Recommend this when the changes are half-made or the quick check fails.
3. Stop, when the changes are outside the phase's scope. They may belong to other work.

**The log shows a push or a deploy started and no result.** Check the remote before repeating it. Never repeat a step that may already have happened without checking.

## After the decision

1. Add a log line of kind "resumed" saying what was found and what was chosen.
2. Keep the original base commit and start date. Add the resume date to the report.
3. Continue under the normal rules. The phase ends with the same closing steps as any other.

## Other states that look similar

- **Blocked.** The session stopped on purpose. Read the question, check Decisions and the page for the owner's answer, and continue only when it is answered. Then set "in progress" and log "resumed".
- **Partial.** The session ended on purpose with some "Done when" items unmet and said why. The next run continues from the first unmet item.
- **A gate waiting for the owner.** Nothing to resume. `status` reminds the owner what is waiting and where to answer.

## What makes resuming possible

Every phase must, as it works: record the base commit before the first change, commit after each finished piece, and write a checkpoint line in `log.md` each time a "Done when" item is met. A phase that skips these cannot be resumed safely.
