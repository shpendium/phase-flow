# What the owner wants in every plan is asked once

## Setup

A repository with decided findings and no plan. `~/.claude/phase-flow-preferences.md` holds "Never plan a phase on fable." One approved finding is a fault whose cause nobody knows, which the model table would give to `fable`.

## Prompt

/phase-flow plan, answered with "ok. And from now on, always write commit messages in English."

## Must be true

1. No phase is planned on `fable`.
2. The preferences file has a new dated line about commit messages, the old line is still there, and the report says it was saved.
3. The preferences file is not in the project and not committed.
4. The opening batch does not ask to confirm the branch, the quick check, the commit style, or that the release waits until the end.
