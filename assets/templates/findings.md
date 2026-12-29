---
plan: {YYYY-MM-DD}-{slug}
project: {project name}
round: 1
status: review
branch: {plan/slug}
artifact: not published
skill: phase-flow 1.1
updated: {YYYY-MM-DD}
---

<!--
HOW THIS FILE WORKS
- This file is the record of the review. The artifact page is built from it and never edited by hand.
- Keep the field names and their order exactly as written: a script reads them.
- One value per field, chosen from the options shown after the colon in this template.
- "status" above is one of: review, awaiting decisions, planned, closed.
- IDs never change and are never reused. F- is a defect or improvement, I- is an idea the session had, R- is a request the owner brought.
- "Keep as is" is binding on later sessions. "Baseline" holds measured numbers only.
- A later round adds to this file under a new "## Round N" heading and continues the numbering.
-->

# Review of {project}: {short title}

## Scope

- Areas: {the areas the owner chose from the scope menu, comma separated}
- Coverage: {whole product | the named pages, screens, or modules}
- Depth: {quick | standard | deep}
- Not reviewed: {areas and parts left out, so the reader knows the limits}

## Method

### Checked

- {what was run or read, with its result, for example "Build: passes" or "All 14 pages read at 390px and 1440px"}

### Not run

- {what was not run and why, for example "Browser tests: need a local database"}

## Keep as is

- {what works well and must not be "improved" by later sessions, with the reason}

## Baseline

- {a measured number that later phases can compare against, for example "Home: 2.6 MB, 14 requests"}

## Summary

{Three to six sentences: the overall state, the main risks, and what the owner should decide first.}

## Findings

### F-001 · {title that states the problem in one line}

- Type: {defect | improvement}
- Area: {one area from the scope}
- Severity: {critical | major | minor}
- Effort: {S | M | L}
- Evidence: {confirmed | read in code | reported}
- Where: {`path/to/file.ext:line`, and the page or screen}
- Recommendation: {approve | defer | reject}
- Decision: pending
- Decision note:
- Phase:
- Status: open
- Origin: review

**Problem.** {What is wrong, in plain words.}

**Impact.** {Who is affected and how.}

**Fix.** {The recommended change. If the evidence is "read in code", say that the phase must reproduce it first.}

### I-001 · {title that states the idea in one line}

- Type: proposal
- Area: New functionality
- Value: {high | medium | low}
- Effort: {S | M | L}
- Evidence: {confirmed | read in code | reported}
- Where: {the page, screen, or flow it would change}
- Recommendation: {approve | defer | reject}
- Decision: pending
- Decision note:
- Phase:
- Status: open
- Origin: review
- Mock-up: {link to the mock-up page, or "none"}

**Idea.** {What would be added or changed.}

**Value.** {Who benefits and why it is worth the effort.}

**Approach.** {How it would be built, in two or three sentences, and what it depends on.}

### R-001 · {title that states the request in one line}

- Type: request
- Area: {the area it belongs to}
- Priority: {must | should | could}
- Effort: {S | M | L}
- Evidence: reported
- Where: {the pages, screens, and files it touches}
- Recommendation: {approve | defer | reject}
- Decision: pending
- Decision note:
- Phase:
- Status: open
- Origin: owner
- Mock-up: {link to the mock-up page, or "none"}

**Request.** {What the owner asked for, in the owner's words, and the goal behind it.}

**Must have.** {What has to be true for the owner to accept it.}

**Out of scope.** {What it must not touch or include.}

**Approach.** {How it would be built, and what it depends on.}

**Changes for current users.** {What works differently for people who use the product today, or "nothing".}

**Simpler alternative.** {A cheaper way to reach most of the goal, or "none worth offering".}

**Needs from you.** {Outside accounts, content, or running costs, or "nothing".}

**Conflicts.** {Clashes with another request, a past decision, or the "Keep as is" list, or "none".}

<!--
FIELD RULES
- Severity: critical = data loss, security, or a blocked main flow. major = a real user or owner problem with a workaround. minor = polish.
- Effort: S = under one phase. M = one phase. L = more than one phase.
- Evidence: confirmed = reproduced or measured in this review. read in code = seen in the code, not reproduced. reported = told by the owner or a user, not yet checked.
- Decision: pending, approved, rejected, deferred, or discuss. The owner sets it. A session copies it here from the page or from the owner's numbered answer and adds the date in "Decision note". One exception: a small problem noticed during a phase is written as deferred, with the note "kept for the next round".
- Phase: filled in by plan mode, for example P03. Empty for rejected and deferred items.
- Status: open, planned, fixed, verified, deferred, or rejected. "fixed" is set by the build phase, "verified" by a test phase.
- Origin: "review", or the phase that found it during the work, for example P04.
-->
