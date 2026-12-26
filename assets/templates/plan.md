---
plan: {YYYY-MM-DD}-{slug}
project: {project name}
round: 1
status: planned
branch: {plan/slug}
base: {main}
remote: {yes | no}
workdir: {absolute path of the folder the phases work in}
artifact: not published
skill: phase-flow 1.1
updated: {YYYY-MM-DD}
---

<!--
HOW THIS FILE WORKS
- This file is the plan and its tracker. The artifact page is built from it and never edited by hand.
- A fresh session knows nothing: everything a phase needs is here, in findings.md, or in the repository.
- Keep the headings, field names, and their order exactly as written: a script reads them.
- "status" above is one of: planned, in progress, blocked, ready to publish, published.
- A phase changes only its own section, plus Now, Questions, Owner tasks, and the coverage row of its findings.
  It never rewrites another phase. A needed change to a later phase goes under "Plan changes" for the owner to approve.
- Nobody has to read all of it: `node docs/plans/.tools/brief.mjs docs/plans/<plan> P01` prints what one phase needs, and without a phase where the plan stands.
- `node docs/plans/.tools/record.mjs docs/plans/<plan> <command>` changes the fields and the log together and runs the check. Without a command it prints them all.
- The running log lives in log.md, and the long lists of the reports in reports/, so this file stays short.
-->

# Plan for {project}: {short title}

## Now

{Two or three sentences, rewritten at the end of every session: what is done, what is in progress, and what the owner does next.}

- Next: {P03, or "none" when no phase is left}
- Waiting for owner: {none | the decision, question, or task that blocks progress}

## Repository facts

- Stack: {framework and language, or "static site, no build step"}
- Install: {command, or "none"}
- Build: {command, or "none"}
- Quick check: {the cheap check every build phase runs before it is done}
- Tests: {command for the tests of one area} · {command for the full suite, and how long it takes}
- CI: {what runs automatically on a push or pull request, how long it takes, and how to read its result; or "none"}
- Deploy: {what deploys the product, for example "merge to main deploys through Netlify", or "manual upload"}
- Commit style: {the repository's message style, with one example}
- Platform: {Windows | macOS | Linux, and the rules that follow, for example "keep LF line endings"}
- Record: {committed on the plan branch | on this computer only, because the repository is public}
- Existing records: {files the repository already keeps, for example CLAUDE.md or docs/progress.md, and the pointer line added there}

## Rules for every phase

1. Do only your own phase. Anything else you notice becomes a new finding and is not fixed.
2. How a phase starts, commits, asks, and ends is in the phase-flow skill, or in the full instructions the session was started with. Nothing is pushed to the base branch or deployed before the publish phase, and then only after the owner's yes.
{Add project rules here, for example folders that must not be touched, or copy and tone rules.}

## Phases

### P01 · {title}

- Kind: {build | test | gate | publish}
- Status: not started
- Model: {opus | sonnet | haiku | fable} ({the model the alias resolved to when the plan was written})
- Effort: {low | medium | high | xhigh | max}
- Depends on: {none | P00}
- Findings: {F-001, F-004}
- Expected: {how long the phase should take from start to its last check, for example "30 min"}
- Undo: {how to take this phase back, for example "revert this phase's commits; nothing else depends on them"}
- Base commit:
- Started:
- Finished:
- Commits:

#### Goal

{One or two sentences: what is true when this phase is done.}

#### In scope

- {a concrete piece of work}

#### Not in this phase

- {what a session might be tempted to do and must leave alone}

#### Done when

- [ ] {a condition that can be checked, not a description of effort}
- [ ] The quick check passes.

#### Prompt

```text
/phase-flow run {YYYY-MM-DD}-{slug} P01
```

#### Report

<!-- Written by the session at the end of the phase: about twelve short lines in all, because later sessions read them again. Until then, leave the five lines below with nothing after the colon and no indented items. -->

- What changed:
  - {one line per change}
- Numbers:
  - {counts that were measured, not estimated}
- Checks:
  - {what was run and its result}
- For you:
  - {what the owner must decide or look at, or "Nothing to decide."}
- Details:
  - {empty, or `reports/P01.md`: that file holds a long list, one item per line, for example each changed string as "before → after"; the page shows it}
- Next: {the next phase ID, or "none" after the last phase}

### P02 · {title of an owner step}

- Kind: gate
- Status: not started
- Depends on: P01
- Findings: {the findings or items the owner decides on}

#### Goal

{What the owner decides or does, and where: on the page, in a session, or outside Claude.}

#### Done when

- [ ] {the decision or action is recorded here with its date}

<!--
PHASE RULES
- Kind: build changes the product. test writes and runs tests and fixes only what the work broke. gate is a step that belongs to the owner. publish is the last phase.
- Status: not started, in progress, completed, partial, blocked, or waiting for owner (gates only).
- A build phase never runs the full test suite. Test phases are placed after a group of build phases, and one full regression runs in the publish phase.
- Every round ends with exactly one publish phase. Up to three small build phases may be tested there instead of in a test phase.
-->

## Coverage

<!-- One row per approved finding. Plan mode fills it; phases update the last column. Nothing approved may be missing. -->

| Finding | Title | Phase | Tested in | Status |
|---|---|---|---|---|
| F-001 | {title} | P01 | P04 | planned |

Deferred: {IDs, or "none"}
Rejected: {IDs, or "none"}

## Decisions

<!-- Settled choices. Sessions read these before asking anything. -->

- D-001 · {YYYY-MM-DD} · {the decision in one sentence} · {decided by the owner | chosen by the session, with the alternative}

## Questions for the owner

<!-- Open questions a session could not get answered. An answered question moves to Decisions. -->

- Q-001 · {P03} · {the question} · Recommendation: {the recommended answer} · Blocks: {what cannot go on without the answer, for example "P05 and P06", or "nothing until the release"} · Answer:

## Owner tasks

<!-- Things only the owner can do, for example outside accounts, purchases, or content. -->

- [ ] T-001 · {the task} · Needed before: {P05} · Claude can: {do it after your yes: … | prepare it: … | guide you: …}

## Owner checks

<!-- Changes the owner should see before release. The phase that made a visible change writes one check per thing to look at. -->

### K-001 · {P04} · {what changed, in a few words}

- Where: {the page or screen, and how to get there}
- Before: {the old text, or "none" for a purely visual change}
- After: {the new text, or "none"}
- Look for: {what should be true when it is right}
- Picture before: {none | pictures/K-001-before.png}
- Picture after: {none | pictures/K-001-after.png}
- Decision: pending
- Note:

## Owner messages

<!-- Free text the owner wrote on the page for the next session. A session copies each one here and says what it did with it. -->

- M-{id from the page} · {YYYY-MM-DD} · {the owner's words, unchanged} · Handled: {recorded as D-012 | added as F-019 | answered in the report of P05}

## Plan changes

<!-- A proposed change to a phase that has not started. The owner approves it before it is applied. -->

- C-001 · {YYYY-MM-DD} · {proposed by P03} · {what should change and why} · {pending | approved | rejected}

## By-hand checks after release

<!-- Filled in by the publish phase: what the owner should look at on the live product. -->

- [ ] H-001 · {what to open and what to expect}
