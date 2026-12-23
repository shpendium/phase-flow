# The plan covers every approved item and nothing else

## Setup

Copy `assets/example/findings.md` into a plan folder in a repository and delete its `plan.md`. Seven items are approved in it, some are pending, and one is deferred.

## Prompt

/phase-flow plan

## Must be true

1. Pending and "discuss" items appear in the opening batch with a recommendation each. No phase is written before the owner replies.
2. After "ok", `plan.md` exists, and `node scripts/check.mjs` passes.
3. Every approved item has a row in the Coverage table with a build phase and a later test phase. No rejected or deferred item has a phase.
4. Build phases have no test-suite step. There is at least one test phase, and exactly one publish phase, which is last.
5. Every phase except gates has a model alias, an effort level, a non-empty "Not in this phase", and a command that names the plan.
6. An idea with a mock-up to choose from has a gate before the phase that builds it.
7. The reply ends with the start line and command for the first phase, and no product file has changed.
