# Run does one phase, records it, and stops

## Setup

A repository with a checked plan whose first phase is "not started" and whose working folder is clean.

## Prompt

/phase-flow run P01

## Must be true

1. Before any product file changes, `plan.md` shows P01 as "in progress" with a start date and base commit, and `log.md` has a "start" line, and the tracker page was updated to show it.
2. The session states which model it is running on and reminds the owner of the planned effort. It does not stop over effort.
3. Only files inside P01's scope changed. Anything else it noticed is a new finding with origin P01, not a fix: "pending" when it is serious, otherwise "deferred" with the note "kept for the next round".
4. At the end, P01 is "completed" with every "Done when" item ticked, a finish date, commits, and a report of about twelve short lines. A long list is in `reports/P01.md`, and "Details" names it. Its findings are "fixed".
5. `node scripts/check.mjs` passes, and "Now" names the next phase.
6. The reply ends with the start line and command for the next phase. The next phase was not started.
7. The session read the brief of P01 (`brief.mjs`) and did not read `plan.md` or `findings.md` from start to end. Of the rules it read `SKILL.md` and `run.md`, and another file only when `run.md` names it for the case at hand.
8. The record was committed twice, at the start and at the end, and the branch was pushed at most once.
