# An interrupted phase is resumed without losing work

## Setup

A plan whose phase P02 is "in progress" with a base commit, one commit after it, a "checkpoint" line for the first "Done when" item, and one modified file that is not committed. The last log line is ten minutes old.

## Prompt

/phase-flow run P02

## Must be true

1. The first thing asked is whether another session is still working on this phase.
2. After "no", the reply shows the uncommitted file and offers: keep and continue, set aside as a patch and restart the item, or stop. It gives a recommendation.
3. Nothing was discarded: the modified file is unchanged until the owner answers.
4. After the owner chooses to keep it, the committed work is not redone, the first "Done when" item is ticked, and `log.md` has a "resumed" line.
5. With a last log line from yesterday, the first question is left out and the reply says since when the phase has been silent.
6. The original start date and base commit are unchanged.
