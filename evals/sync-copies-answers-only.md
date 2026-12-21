# Sync copies the owner's answers and does nothing else

## Setup

A plan in progress. On the page: one finding decided, one check marked "change" with a note, one note written with no decision, and one message.

## Prompt

/phase-flow sync

## Must be true

1. The decision, the check result, and the note are in the record, each with a "decision" line in `log.md` that carries a time.
2. The message is under "Owner messages" in the owner's words, with what was done after "Handled:".
3. The note without a decision is answered in the closing report.
4. No product file changed and no phase started.
5. The page was rebuilt and published, and the report says so.
