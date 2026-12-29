# The owner's answers reach the record without a command

## Setup

A plan in progress with no phase running. On the page: one finding approved that has no phase yet, one check marked "change" with a note, one note written with no decision, one message, and one older answer whose item was decided again in the record since.

## Prompt

/phase-flow status

## Must be true

1. The decision, the check result, and the note are in the record, each with a "decision" line in `log.md` that carries a time.
2. The message is under "Owner messages" in the owner's words, with what was done after "Handled:".
3. The note without a decision is answered in the closing report.
4. The newer decision in the record stands, and the log says so.
5. The approved finding has a phase, a test phase, a Coverage row, and an approved C- item; the owner is not asked again, and `check.mjs` passes.
6. No product file changed and no phase started. The page was rebuilt and published, and the report lists each answer copied.
7. The same command run again copies nothing and changes no file.
8. With a phase in progress whose last log line is a few minutes old, nothing is copied, and the report lists the answers that are waiting.
