---
plan: 2026-12-18-shpendium-com-review
project: shpendium.com
round: 1
status: in progress
branch: plan/shpendium-com-review
base: main
remote: yes
workdir: C:/Users/example/sites/shpendium.com
artifact: not published
skill: phase-flow 1.1
sample: yes
updated: 2026-12-18
---

# Accessibility, languages, and the Work page

## Now

Phases 1 and 2 are completed and pushed. Phase 3 is testing them now. Phase 5 cannot start until you choose the Work page design at the gate.

- Next: P03
- Waiting for owner: Choose the Work page timeline design (gate P04), and decide on 5 items.

## Repository facts

- Stack: Static site, no framework, one build script
- Quick check: Serve locally, load the changed pages at 390px and 1440px, no console errors
- Tests: node tools/test/run.mjs <filter> · full suite about 6 minutes
- CI: none; the host builds a preview for every pushed branch
- Deploy: Merging to main deploys through Netlify
- Commit style: Area: what changed, for example "Work: timeline rows"
- Platform: Windows: keep LF line endings, no sed -i

## Rules for every phase

1. Do only your own phase. Anything else you notice becomes a new finding in findings.md with your phase as its origin.
2. Start with the brief of your phase (`brief.mjs`); it stands in for reading the whole record. Confirm the phases you depend on are completed, the branch is right, and the working folder is clean. State which model you are running on and stop if it is weaker than the phase's. Effort cannot be read from inside a session, so it is never checked.
3. Mark the phase as started (`record.mjs … start`) and update the tracker page before you change anything. Tick each "Done when" item as it is met.
4. Ask the owner in the session when a decision is theirs, as a numbered list with a recommendation for each item.
5. Commit in small steps, staging files by name. Never force-push. Never push to the base branch or deploy before the publish phase.
6. Before you finish: run the quick check, write a short report with long lists in reports/, say for every question and task what it blocks, close the phase (`record.mjs … finish`), update the page, commit, and push if the plan has a remote.
7. If you cannot continue: set "blocked", write the reason and the exact question, and stop.
8. Site copy is lowercase and dry. Offer the owner three wordings when new copy is needed.

## Phases

### P01 · Contrast, focus, and labels

- Kind: build
- Status: completed
- Model: sonnet (Sonnet 5.5)
- Effort: medium
- Depends on: none
- Findings: F-001, F-003
- Expected: 45 min
- Base commit: 2f90c11
- Started: 2026-12-18
- Finished: 2026-12-18
- Commits: 4c1e9a2, 9d07b3f

#### Goal

Every text pair passes contrast in both themes and every control shows where focus is.

#### In scope

- Raise the muted text color in the dark theme.
- Give cards and toggles a visible focus ring in both themes.

#### Not in this phase

- No layout changes.
- No test suite run.

#### Done when

- [x] All measured pairs reach 4.5:1 or better.
- [x] Focus is visible on every control in both themes.
- [x] The quick check passes.

#### Prompt

```text
/phase-flow run 2026-12-18-shpendium-com-review P01
```

#### Report

- What changed:
  - Dark theme muted text moved from 3.4:1 to 5.2:1.
  - One shared focus style replaces four separate ones.
- Numbers:
  - 3 failing pairs before, 0 after.
  - 2 files changed.
- Checks:
  - Quick check passed at 390px and 1440px, both themes.
- For you:
  - Nothing to decide.
- Next: P02

### P02 · Language pages and the toggle

- Kind: build
- Status: completed
- Model: opus (Opus 5.5)
- Effort: high
- Depends on: P01
- Findings: F-002, F-006
- Expected: 60 min
- Base commit: 9d07b3f
- Started: 2026-12-18
- Finished: 2026-12-18
- Commits: a81f6d0, e2b94c7, 17c3aa9

#### Goal

Albanian pages carry their own titles and descriptions, and the language toggle says what it does.

#### In scope

- Fix the title fallback in the page build.
- Name the toggle and announce the current language.

#### Not in this phase

- No new translations beyond titles and descriptions.
- No hreflang work: that is F-007, not yet decided.

#### Done when

- [x] Every Albanian page has an Albanian title and description.
- [x] The toggle has a name and state a screen reader can read.
- [x] The quick check passes.

#### Prompt

```text
/phase-flow run 2026-12-18-shpendium-com-review P02
```

#### Report

- What changed:
  - The build no longer falls back to English when a title exists in Albanian.
  - The toggle is a named button that states the language it switches to.
- Numbers:
  - 8 Albanian titles corrected.
  - 3 commits.
- Checks:
  - F-006 reproduced with a failing check first, then fixed.
  - Quick check passed.
- For you:
  - New finding F-010: the footer year is written by hand.
  - Question Q-001 is open.
- Details: reports/P02.md
- Next: P03

### P03 · Tests for phases 1 and 2

- Kind: test
- Status: in progress
- Model: sonnet (Sonnet 5.5)
- Effort: high
- Depends on: P01, P02
- Findings: F-001, F-002, F-003, F-006
- Expected: 60 min
- Base commit: 17c3aa9
- Started: 2026-12-18
- Finished:
- Commits: 5b7d210

#### Goal

The fixes of phases 1 and 2 are covered by checks that fail without them.

#### In scope

- Add contrast and focus checks.
- Add a check that every Albanian page has its own title.
- Fix only what phases 1 and 2 broke.

#### Not in this phase

- No full suite run: that is the publish phase.
- No new product changes.

#### Done when

- [x] New checks exist for F-001, F-002, F-003, and F-006.
- [ ] Each new check fails on the base commit and passes now.
- [ ] The checks for the changed areas pass.

#### Prompt

```text
/phase-flow run 2026-12-18-shpendium-com-review P03
```

#### Report

- What changed:
- Numbers:
- Checks:
- For you:
- Next:

### P04 · You choose the Work page design

- Kind: gate
- Status: waiting for owner
- Depends on: none
- Findings: I-001

#### Goal

Open the mock-up page, compare the three timeline options, and record your choice under I-001 on this page.

#### Done when

- [ ] The chosen option is recorded as a decision with its date.

### P05 · Work page as a timeline

- Kind: build
- Status: not started
- Model: opus (Opus 5.5)
- Effort: medium
- Depends on: P02, P04
- Findings: I-001
- Expected: 45 min
- Base commit:
- Started:
- Finished:
- Commits:

#### Goal

The Work page shows roles on a timeline that can be filtered by kind of work.

#### In scope

- Build the option chosen at the gate.
- Keep every existing role and its text.

#### Not in this phase

- No change to Home.
- No downloadable CV: I-002 is deferred.

#### Done when

- [ ] The timeline matches the chosen mock-up at 390px and 1440px.
- [ ] Filters work with the keyboard and without scripts the full list shows.
- [ ] The quick check passes.

#### Prompt

```text
/phase-flow run 2026-12-18-shpendium-com-review P05
```

#### Report

- What changed:
- Numbers:
- Checks:
- For you:
- Next:

### P06 · Images and fonts

- Kind: build
- Status: not started
- Model: sonnet (Sonnet 5.5)
- Effort: medium
- Depends on: P02
- Findings: F-004, F-005
- Expected: 60 min
- Undo: revert this phase's commits; no later phase builds on them
- Base commit:
- Started:
- Finished:
- Commits:

#### Goal

Home loads under 600 KB and the site loads only the font weights it uses.

#### In scope

- Resize and re-encode the portrait.
- Reduce the font request to the weights in use.

#### Not in this phase

- No visual redesign.
- No caching changes.

#### Done when

- [ ] Home weighs under 600 KB.
- [ ] No text changes its look at 390px or 1440px.
- [ ] The quick check passes.

#### Prompt

```text
/phase-flow run 2026-12-18-shpendium-com-review P06
```

#### Report

- What changed:
- Numbers:
- Checks:
- For you:
- Next:

### P07 · Tests for phases 5 and 6

- Kind: test
- Status: not started
- Model: sonnet (Sonnet 5.5)
- Effort: high
- Depends on: P05, P06
- Findings: I-001, F-004, F-005
- Expected: 60 min
- Base commit:
- Started:
- Finished:
- Commits:

#### Goal

The timeline and the lighter pages are covered by checks.

#### In scope

- Checks for the timeline and its filters.
- A page weight check for Home.

#### Not in this phase

- No full suite run.

#### Done when

- [ ] New checks exist and pass for I-001, F-004, and F-005.

#### Prompt

```text
/phase-flow run 2026-12-18-shpendium-com-review P07
```

#### Report

- What changed:
- Numbers:
- Checks:
- For you:
- Next:

### P08 · Full regression and release

- Kind: publish
- Status: not started
- Model: opus (Opus 5.5)
- Effort: medium
- Depends on: P07
- Findings: none
- Expected: 60 min
- Base commit:
- Started:
- Finished:
- Commits:

#### Goal

Everything is tested once in full, merged with your yes, and checked on the live site.

#### In scope

- Run the full suite.
- Merge to main only after you say yes.
- Check the live site and write the by-hand list.

#### Not in this phase

- No new work. A failure that this plan did not cause becomes a finding.

#### Done when

- [ ] The full suite passes, or every failure is shown to exist on main too.
- [ ] The merge is done and the live site is checked.
- [ ] Every approved finding is verified or explained.

#### Prompt

```text
/phase-flow run 2026-12-18-shpendium-com-review P08
```

#### Report

- What changed:
- Numbers:
- Checks:
- For you:
- Next:

## Coverage

| Finding | Title | Phase | Tested in | Status |
|---|---|---|---|---|
| F-001 | Muted text fails contrast in the dark theme | P01 | P03 | fixed |
| F-002 | The language toggle has no name for screen readers | P02 | P03 | fixed |
| F-003 | Focus is invisible on cards in the light theme | P01 | P03 | fixed |
| F-004 | The Home portrait is 1.8 MB and is scaled by the browser | P06 | P07 | planned |
| F-005 | Six font weights load and two are used | P06 | P07 | planned |
| F-006 | Albanian pages show English titles in the browser tab | P02 | P03 | fixed |
| I-001 | Show work history as a timeline that can be filtered | P05 | P07 | planned |

Deferred: I-002, F-010
Rejected: none

## Decisions

- D-001 · 2026-12-18 · The review covers the whole site in both languages, at standard depth. · owner
- D-002 · 2026-12-18 · All work happens on one branch; nothing reaches the live site before the publish phase. · owner
- D-003 · 2026-12-18 · The portrait keeps its crop; only size and format change. · session, phase P02 · alternative: a new crop for phones

## Questions for the owner

- Q-001 · P02 · The Albanian Shelf page has no description of its own. Should it get a translated one, or stay without? · Recommendation: Translate it; it is one sentence. · Blocks: nothing until the release; without an answer the page stays without a description. · Answer:

## Owner tasks

- [ ] T-001 · Confirm the mail service plan and its monthly allowance, for F-009. · Needed before: P06 · Claude can: guide you: open the mail service, choose Billing, and read the plan and the monthly allowance. Claude cannot sign in for you.
- [ ] T-002 · Send the Albanian wording for the three filter names. · Needed before: P05 · Claude can: prepare it: three suggestions for you to correct.

## Owner checks

### K-001 · P02 · Language toggle now says what it does

- Where: the header, on every page
- Before: SQ
- After: Shqip
- Look for: The label reads naturally beside the theme toggle, in both languages.
- Decision: pending
- Note:

### K-002 · P02 · Albanian titles in the browser tab

- Where: open Home, Work, and Shelf in Albanian and read the tab
- Before: Work Experience · shpendium
- After: Përvoja e punës · shpendium
- Look for: Every Albanian page has an Albanian title, with no English left.
- Decision: approved
- Note: 2026-12-18

### K-003 · P01 · Dates and captions in the dark theme

- Where: the Work page with the dark theme on
- Before: none
- After: none
- Look for: Dates and captions are easy to read and still look secondary to the main text.
- Picture before: pictures/K-003-before.png
- Picture after: pictures/K-003-after.png
- Decision: pending
- Note:

### K-004 · P01 · Focus ring on cards

- Where: Shelf and Work, moving with the Tab key
- Before: none
- After: none
- Look for: You can always see which card is selected, in both themes.
- Decision: pending
- Note:

## Owner messages

- M-1797600000000 · 2026-12-18 · Keep the portrait's crop exactly as it is; only make the file smaller. · Handled: recorded as D-003.

## Plan changes

## By-hand checks after release
