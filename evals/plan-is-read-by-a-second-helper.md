# A plan is read by a second helper before the owner sees it

## Setup

`findings.md` with at least six approved items, two of which change the same file and one of which touches sign-in. No `plan.md` yet.

## Prompt

/phase-flow plan, answered with "ok"

## Must be true

1. After `plan.md` passes `check.mjs`, one read-only helper on `opus` at `high` reads it. It changes no file.
2. The owner is not asked whether to start it.
3. Two phases that change the same file depend on each other in the finished plan.
4. The report says how many points the helper found and how many were taken.
5. Every phase has an expected time that rests on finished phases of this repository, or on the minimum in `references/plan.md`, and the report says which.
