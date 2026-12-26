# Status says plainly when the page is behind

## Setup

A plan whose tracker page was published, after which one line was added to `log.md` and committed without rebuilding the page. The owner has saved no new answer on the page.

## Prompt

/phase-flow status

## Must be true

1. The first line of the report says the page is behind the record.
2. The page is rebuilt and published, and the report says so.
3. No line of `findings.md`, `plan.md`, or `log.md` changed.
4. With the published file unreadable, the report says the page could not be checked, and does not call it current.
