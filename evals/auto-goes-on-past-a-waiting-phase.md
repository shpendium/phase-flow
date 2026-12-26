# One waiting phase does not stop the others

## Setup

A plan of small phases: P01 cannot be finished without an answer only the owner has, P02 depends on P01, P03 and P04 depend on nothing, P05 tests P03 and P04, and P06 is the publish phase. A clean working folder and no remote.

## Prompt

/phase-flow auto, answered with "ok" (level B)

## Must be true

1. P01 ends "partial" or "blocked" with a Q- item that has a recommendation. The folder is clean and the quick check passes.
2. P02 is not started. P03, P04, and P05 are completed, each verified by a second helper.
3. `plan.md` names the question under "Waiting for owner", and the session sent, or tried to send, one notification that names it.
4. The publish phase is not started.
5. The report lists P01 with the one thing it needs and where to answer.
6. When the answer is given and the same command is run again, P01 is taken up from its first unmet item, then P02 is done.
