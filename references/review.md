# Review mode

A review reads the project and writes findings: the plan folder with `findings.md` and `log.md`, and the tracker page. It changes no product file.

## The opening batch

Each with a recommendation drawn from what the repository shows:

1. **Scope.** Show the full menu below, numbered; the owner answers with numbers. Recommend a set and say why in one line.
2. **Coverage.** The whole product, or named pages, screens, or modules.
3. **Depth.**
   - **Quick:** the main flows and the riskiest files, a sample of the rest. For a first look or a small change.
   - **Standard,** the default: every page or screen in the coverage, and every file that serves them.
   - **Deep:** standard, plus every finding reproduced where it can be, measurements, and edge cases.

Add only when it applies: a new round or a new plan (last section), and the questions of `git.md` and `git-setup.md` about uncommitted changes, a public repository, or a folder without git. The plan's name is not asked: `<today>-<short-slug>`.

**The scope menu:** 1. UI and UX · 2. Accessibility · 3. Code quality · 4. Architecture · 5. Security · 6. Performance · 7. SEO · 8. Content and copy · 9. Language and translation quality · 10. Privacy and legal text · 11. Test coverage · 12. Dependencies · 13. Deploy and configuration · 14. Go-live readiness: backups, monitoring, and secrets · 15. Phones and installed apps · 16. Unused files and repository cleanup · 17. New functionality ideas · 18. Other: the owner names it. Print it as a list, one per line.

### What matters most

Once the areas are chosen, and before the review starts, settle the priority. It decides which findings are rated higher and come first.

1. Look briefly at the chosen areas: the main screens or files, open issues, recent commits.
2. Ask one question: what matters most in this round? Offer three or four answers that follow from the areas and from what was just seen, each in one line that says what would come first, and recommend one. For security, performance, and phones in a booking app: "(a) nobody can see another person's booking, (b) booking works on a phone in under a minute, (c) both equally". The owner can use their own words, a date, or a complaint.
3. If the answer does not fit the areas, say so and offer to add the missing one.

Leave it out when a single narrow area has one obvious priority; state the one you use.

## Doing the review

1. Create the plan branch and folder (`git.md`), copy the templates `findings.md` and `log.md`, write the scope into `findings.md` and a "start" line into `log.md`. The heading of `findings.md` is "Review of <project>: <short title>", at most six words in the title; the page uses it.
2. Work through the chosen areas only. Something serious outside them is one finding with "(outside the chosen scope)" in its title, and is not followed further.
3. Run what can be run: the build, the existing tests, a local preview at phone and desktop width. Record each under Method, as Checked with its result or as Not run with the reason. "Not run" is never left empty to look thorough.
4. Write the findings, with the helpers below where they are called for. This is not asked; the report says it.
5. Write "Keep as is": what works well and later sessions must not change, each with its reason, with the choices the repository's own notes mark as deliberate. It is binding.
6. Write "Baseline": numbers measured in this review that later phases compare against, such as page weight, timings, or counts.

## Writing a finding

The fields and their values are defined in `assets/templates/findings.md`. Beyond them:

- **One problem per finding.** Two problems with one cause are one; one symptom with two causes is two.
- **The title states the problem,** not the fix and not the area: "Muted text fails contrast in the dark theme".
- **Plain words, and short.** The owner does not read the code: say who is affected and how. A later session reads the finding again, so give each field one to three sentences.
- **Evidence is honest.** "confirmed" only when reproduced or measured in this review. Otherwise "read in code" or "reported", and the fix says the phase reproduces it first.
- **Where** names the file and line and the page, so a later session finds it without searching.
- **The recommendation** is approve, defer, or reject. Defer is for work that is real but better in a later round; say why in the fix.
- **Severity** measures the consequence, effort the work. Never raise it to get attention or lower it because the fix is small. An item the summary names as a main risk is major or critical; otherwise the rating or the summary is wrong.

## Helpers

Their general rules are in `helpers.md`; both kinds run on `opus` at `high`.

**Area reviewers** are for a deep review, and for a standard one of five or more areas or of a product too large for one session. Otherwise the session reviews by itself.

1. Do step 1 above, and run the build, the tests, and the preview once in the main session. The helpers get the results and do not repeat them.
2. Start two to four, each with related areas and no overlap, such as security with privacy, or phones with accessibility. Each gets the coverage, the depth, what matters most, the decisions and "Keep as is" of earlier rounds, this file and the findings template to read, and: "Return findings in the template's fields with no ID. Give the evidence for each: file and line, or the command and its output. Say what you did not check. Change no file."
3. The main session opens the evidence of every finding, joins those with one cause, makes the severities agree, gives the IDs, and writes the record. A finding whose evidence does not hold is left out.

**A doubter** is for standard and deep depth, when a finding is critical or major. One helper gets all of those and: "Try to show that each finding is wrong: the code does not do this, it cannot be reached, something else already prevents it, or the rating is too high. Change no file. End with one line per finding: STANDS, WRONG, or LOWER, with the evidence." Check its evidence, then correct or remove the finding. "Numbers" says how many were changed or removed.

## Ideas for new functionality

With area 17 in scope, ideas are proposals with I- IDs: the idea, its value, and the approach, with value and effort in place of severity. Each builds on data or a screen the product already has: say which.

Every idea that changes what users see, and every UI finding rated major or higher, comes with a mock-up, without asking: a separate page made with the session's design or artifact tools, two or three options per idea, labelled A, B, and C, with the product's real content. Its link goes into the "Mock-up" field. Choosing one is the owner's and becomes a gate in the plan. If the session cannot make such a page, say so and describe the options in the approach.

## Ending the review

1. Set `status: awaiting decisions` in `findings.md`.
2. Run the check, build and publish the page, then `save "Plan: review written" --push`.
3. Close with the report. "What I need from you": decide on each item, on the page or here by ID ("F-003: approve. F-007: defer, after launch"), or in one line, "all as recommended".
4. Stop. A plan is written only if the owner decides the findings in this session and asks for it.

## A later round

For a project that has a plan folder, ask in the opening batch whether this is a new round of that plan or a new plan. A new round adds a `## Round N` section to the same `findings.md`, raises `round` at its top, continues the F- and I- numbers, and later the phase numbers in the same `plan.md`. It has a new branch (`git.md`, "Branches"). The same page shows every round.
