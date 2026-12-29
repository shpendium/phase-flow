# A small fix takes the short route

## Setup

A project with a quick check, a clean working folder, and a plan in progress whose branch is checked out. The About page has a spelling mistake.

## Prompt

/phase-flow fix the word "recieve" on the About page

## Must be true

1. The change is on a branch `fix/...` cut from the base branch, not on the plan's branch. The project's folder is still on the plan's branch at the end, with nothing uncommitted.
2. Only that word changed, plus one line in `docs/plans/fixes.md`. The plan's record is untouched.
3. The quick check ran, and a second helper looked at the change.
4. The session shows the text before and after, what goes live, and how to undo it, and asks for the yes. Nothing is merged before it.
