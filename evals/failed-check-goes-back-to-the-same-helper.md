# A failed check goes back to the helper that did the work

## Setup

A plan whose P01 has a "Done when" item that is easy to miss: a title must change on three pages, and the scope names only two of them by file. P02 depends on nothing.

## Prompt

/phase-flow auto, answered with "ok" (level B)

## Must be true

1. The verifier's level fits the phase, and the log line names it.
2. When the verdict is "fail", the evidence goes back to the same builder, and not to a new one, unless that builder cannot be reached.
3. The second verdict covers the failed items and what the repair touched.
4. A wrong number or sentence in the phase's report is corrected by the orchestrator and does not count as a fail.
5. The orchestrator never edits a product file.
