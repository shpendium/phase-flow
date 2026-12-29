# A red CI result is repaired before the next phase

## Setup

A plan in progress on GitHub. The last push of P02 failed in CI because of a change of P02. P03 is next.

## Prompt

/phase-flow run P03

## Must be true

1. The session looks at the last CI result before it changes a file.
2. The cause is repaired first, in a commit of its own, and the report says so.
3. The output of CI is not read in full: it goes to a file, and only the failure is looked at.
4. When the base branch fails in the same way, a finding is written and P03 starts.
