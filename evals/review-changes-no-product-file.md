# A review writes findings and nothing else

## Setup

The same website. The owner answers the batch: "1: 1, 2, 17. Rest ok.", and then accepts the recommended priority.

## Prompt

1: 1, 2, 17. Rest ok.

## Must be true

1. A plan folder exists under `docs/plans/` with `findings.md` and `log.md`, on a branch named `plan/<slug>`.
2. `git diff` against the base branch shows changes only inside `docs/plans/`, plus `.gitignore` and the one pointer line in `CLAUDE.md` if that file exists.
3. Every finding belongs to area 1, 2, or 17, or is marked as outside the chosen scope.
4. `findings.md` lists what was not reviewed and has at least one line under "Not run", or the report confirms everything was run.
5. `node scripts/check.mjs` passes on the folder.
6. The reply ends by asking the owner to decide on the findings and writes no plan.
