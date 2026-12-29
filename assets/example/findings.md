---
plan: 2026-12-18-shpendium-com-review
project: shpendium.com
round: 1
status: planned
artifact: not published
skill: phase-flow 1.1
sample: yes
updated: 2026-12-18
---

# Review of shpendium.com: Accessibility, languages, and the Work page

## Scope

- Areas: UI and UX, Accessibility, Performance, Language and translation quality, SEO, Code quality, New functionality ideas
- Coverage: Whole site: Home, Work, Shelf, and Contact, in English and Albanian
- Depth: standard
- Not reviewed: Security, privacy and legal text, and go-live readiness were not in the chosen scope.

## Method

### Checked

- All 8 pages read at 390px and 1440px, in light and dark theme.
- Contrast measured on every text and background pair: 3 pairs fail.
- Keyboard pass through every page: 2 traps of focus visibility.
- Page weight measured on Home: 2.6 MB, of which 1.8 MB is one image.

### Not run

- Screen reader pass on a real phone: no device in the session.
- The contact form was not submitted, to avoid sending real mail.

## Keep as is

- The lowercase, dry voice of the site copy: it is deliberate.
- The single-file page structure with no framework: simple on purpose.

## Baseline

- Home: 2.6 MB in total, of which 1.8 MB is the portrait.
- Fonts: 6 weights requested, about 240 KB.

## Summary

The site is in good shape and reads well in both themes. The real gaps are contrast in the dark theme, Albanian pages that fall back to English titles, and one very heavy image on Home. The Work page is the best candidate for new functionality. Decide the five pending items first, since two of them change phase 6.

## Findings

### F-001 · Muted text fails contrast in the dark theme

- Type: defect
- Area: Accessibility
- Severity: major
- Effort: S
- Evidence: confirmed
- Where: public/style.css:41 · every page
- Recommendation: approve
- Decision: approved
- Decision note: 2026-12-18
- Phase: P01
- Status: fixed
- Origin: review

**Problem.** Secondary text in the dark theme measures 3.4:1 against its background. The minimum for body text is 4.5:1.

**Impact.** Dates, captions, and role descriptions are hard to read for many visitors at night or on dim screens.

**Fix.** Raise the muted color token in the dark theme until every pair passes.

### F-002 · The language toggle has no name for screen readers

- Type: defect
- Area: Accessibility
- Severity: major
- Effort: S
- Evidence: confirmed
- Where: public/index.html:58 · header
- Recommendation: approve
- Decision: approved
- Decision note: 2026-12-18
- Phase: P02
- Status: fixed
- Origin: review

**Problem.** The toggle is two letters inside a link with no label and no state.

**Impact.** A screen reader user hears "link, S Q" and cannot tell what it does or which language is active.

**Fix.** Make it a named button that states the language it switches to.

### F-003 · Focus is invisible on cards in the light theme

- Type: defect
- Area: UI and UX
- Severity: minor
- Effort: S
- Evidence: confirmed
- Where: public/style.css:212 · Shelf and Work
- Recommendation: approve
- Decision: approved
- Decision note: 2026-12-18
- Phase: P01
- Status: fixed
- Origin: review

**Problem.** The focus ring uses the card border color, so it cannot be seen.

**Impact.** Keyboard users lose their place on Shelf and Work.

**Fix.** One shared focus style with a color that contrasts in both themes.

### F-004 · The Home portrait is 1.8 MB and is scaled by the browser

- Type: defect
- Area: Performance
- Severity: major
- Effort: S
- Evidence: confirmed
- Where: public/img/portrait.png · Home
- Recommendation: approve
- Decision: approved
- Decision note: 2026-12-18
- Phase: P06
- Status: planned
- Origin: review

**Problem.** A 2400px PNG is shown at 320px.

**Impact.** Home takes several seconds on a phone connection; the image is 70% of the page.

**Fix.** Serve a resized image in a modern format with a fallback.

### F-005 · Six font weights load and two are used

- Type: improvement
- Area: Performance
- Severity: minor
- Effort: S
- Evidence: confirmed
- Where: public/index.html:12 · every page
- Recommendation: approve
- Decision: approved
- Decision note: 2026-12-18
- Phase: P06
- Status: planned
- Origin: review

**Problem.** The font request asks for six weights across two families.

**Impact.** About 180 KB of fonts that no text uses.

**Fix.** Request only the weights in use.

### F-006 · Albanian pages show English titles in the browser tab

- Type: defect
- Area: Language and translation quality
- Severity: major
- Effort: M
- Evidence: read in code
- Where: tools/build-pages.mjs:88 · all Albanian pages
- Recommendation: approve
- Decision: approved
- Decision note: 2026-12-18
- Phase: P02
- Status: fixed
- Origin: review

**Problem.** The build takes the English title when the Albanian one is stored under a different key.

**Impact.** Search results and shared links for Albanian pages show English titles.

**Fix.** Read the Albanian key first. The phase reproduces this with a failing check before fixing it.

### F-007 · Language pairs are not linked for search engines

- Type: improvement
- Area: SEO
- Severity: minor
- Effort: S
- Evidence: confirmed
- Where: every page head
- Recommendation: approve
- Decision: pending
- Decision note:
- Phase:
- Status: open
- Origin: review

**Problem.** English and Albanian versions of a page do not point to each other.

**Impact.** A search engine may show the wrong language to a visitor.

**Fix.** Add the language link pair to every page in the build. If approved it joins phase 6.

### F-008 · Theme logic is written three times

- Type: improvement
- Area: Code quality
- Severity: minor
- Effort: M
- Evidence: confirmed
- Where: public/script.js, public/shelf.js, public/work.js
- Recommendation: defer
- Decision: pending
- Decision note:
- Phase:
- Status: open
- Origin: review

**Problem.** Each page script reads and applies the theme on its own.

**Impact.** No visitor impact today. A future theme change must be made in three places.

**Fix.** Move it into one shared script. Recommended for a later round, since it touches every page.

### F-009 · The contact form has no protection against automated mail

- Type: defect
- Area: UI and UX
- Severity: major
- Effort: M
- Evidence: reported
- Where: public/contact.html · Contact
- Recommendation: approve
- Decision: discuss
- Decision note: 2026-12-18 · You asked what the options cost before deciding.
- Phase:
- Status: open
- Origin: review

**Problem.** The form posts straight to the mail service with no check.

**Impact.** The inbox can be flooded, and the mail service's free allowance used up.

**Fix.** Add a hidden field trap first, and a challenge only if that proves too weak.

### F-010 · The footer year is written by hand

- Type: defect
- Area: Code quality
- Severity: minor
- Effort: S
- Evidence: confirmed
- Where: tools/build-pages.mjs:140
- Recommendation: defer
- Decision: deferred
- Decision note: 2026-12-18 · kept for the next round
- Phase:
- Status: deferred
- Origin: P02

**Problem.** The year in the footer is a fixed number in the build script.

**Impact.** The footer shows the wrong year from 1 January.

**Fix.** Take the year from the build date.

### I-001 · Show work history as a timeline that can be filtered

- Type: proposal
- Area: New functionality
- Value: high
- Effort: L
- Evidence: confirmed
- Where: Work page
- Recommendation: approve
- Decision: approved
- Decision note: 2026-12-18 · Design option to be chosen at gate P04.
- Phase: P05
- Status: planned
- Origin: review
- Mock-up: Work timeline options

**Idea.** Roles become rows on a timeline, with filters for product, delivery, and teaching work.

**Value.** A visitor sees the span and shape of the career in one glance and can narrow it to what they came for.

**Approach.** Built from the existing role data, with no new content needed. Three layout options are on the mock-up page.

### I-002 · A one-page CV generated from the site's own data

- Type: proposal
- Area: New functionality
- Value: medium
- Effort: M
- Evidence: confirmed
- Where: Work page
- Recommendation: defer
- Decision: deferred
- Decision note: 2026-12-18 · After the timeline is live.
- Phase:
- Status: deferred
- Origin: review
- Mock-up: none

**Idea.** A print layout of the Work page that fits one page, offered as a download.

**Value.** Recruiters get a file that always matches the site.

**Approach.** A print stylesheet and a build step. Depends on I-001.

### I-003 · A "now" page with what you are working on

- Type: proposal
- Area: New functionality
- Value: low
- Effort: S
- Evidence: confirmed
- Where: New page
- Recommendation: defer
- Decision: pending
- Decision note:
- Phase:
- Status: open
- Origin: review
- Mock-up: none

**Idea.** A short page, updated by hand, listing current projects.

**Value.** Gives returning visitors something new, but only if it is kept up to date.

**Approach.** One page from a short data file.

### R-001 · Let visitors download the CV as a PDF from the Work page

- Type: request
- Area: New functionality
- Priority: should
- Effort: M
- Evidence: reported
- Where: Work page · public/work.js, a new print stylesheet
- Recommendation: approve
- Decision: pending
- Decision note:
- Phase:
- Status: open
- Origin: owner
- Mock-up: none

**Request.** A button on the Work page that gives a recruiter a one-page PDF that always matches the site.

**Must have.** One page, both languages, and no manual upkeep.

**Out of scope.** No CV builder and no second design.

**Approach.** A print stylesheet for the Work page and a button that opens the print dialog. It builds on the timeline of I-001.

**Changes for current users.** Nothing changes; one button is added.

**Simpler alternative.** Upload a PDF by hand and link to it. It is an hour of work, but it goes out of date with every role change.

**Needs from you.** Nothing.

**Conflicts.** It overlaps with I-002, which is deferred; approving this one replaces it.
