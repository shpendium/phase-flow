# Review mode

A review reads the project and writes findings. It changes no product file. Its only output is the plan folder with `findings.md` and `log.md`, and the tracker page.

## The opening batch

Always ask these, each with a recommendation drawn from what the repository shows:

1. **Scope.** Show the full menu below, numbered, and ask which areas to cover. The owner answers with numbers. Recommend a set that fits the project, and say why in one line.
2. **Coverage.** The whole product, or named pages, screens, or modules.
3. **Depth.** Quick, standard, or deep.
4. **Mock-ups.** Only when the scope includes 1 or 17: whether findings and ideas that change what users see should come with mock-ups. Recommend yes for ideas, and for UI findings rated major or higher.
5. **Priority.** What matters most to the owner in this round, in one line: for example a launch date, a complaint from users, or a part of the product. It decides which findings are rated higher and which come first. Recommend one from what the repository shows.
6. **Name.** The plan name, proposed as `<today>-<short-slug>`.

Add the uncommitted-changes question from `references/git.md` when it applies.

### The scope menu

1. UI and UX
2. Accessibility
3. Code quality
4. Architecture
5. Security
6. Performance
7. SEO
8. Content and copy
9. Language and translation quality
10. Privacy and legal text
11. Test coverage
12. Dependencies
13. Deploy and configuration
14. Go-live readiness: backups, monitoring, and secrets
15. Phones and installed apps
16. Unused files and repository cleanup
17. New functionality ideas
18. Other: the owner names it

### Depth

- **Quick:** the main flows and the riskiest files. Sample the rest. For a first look or a small change.
- **Standard:** every page or screen in the coverage, and every file that serves them. The default.
- **Deep:** standard, plus every finding reproduced where it can be, measurements taken, and edge cases tried.

## Doing the review

1. Create the plan branch and folder as `references/git.md` says, copy the three templates, and write the scope into `findings.md` and a "start" line into `log.md`. The heading of `findings.md` is "Review of <project>: <short title>", with a short title of at most six words; it becomes the heading of the tracker page.
2. Work through the chosen areas only. Something serious seen outside the scope is written as one finding marked in its title "(outside the chosen scope)"; the area is not reviewed further.
3. Run what can be run: the build, the existing tests, a local preview at phone and desktop width. Record each under Method, as Checked with its result or as Not run with the reason. "Not run" is never left empty to look thorough.
4. Write the findings.
5. Write "Keep as is": what works well and must not be changed by later sessions, each with its reason. Include choices the repository's own notes mark as deliberate. Later sessions treat this list as binding.
6. Write "Baseline": the numbers measured in this review that later phases can compare against, such as page weight, timings, or counts. Only measured numbers.

## Writing a finding

The fields and their allowed values are defined in `assets/templates/findings.md`. Beyond the fields:

- **One problem per finding.** Two problems with one cause are one finding; one symptom with two causes is two.
- **The title states the problem,** not the fix and not the area: "Muted text fails contrast in the dark theme", not "Contrast" and not "Raise the muted color".
- **Plain words.** The owner is not reading the code. Say who is affected and how.
- **Evidence is honest.** "confirmed" only when it was reproduced or measured in this review. Otherwise "read in code" or "reported", and the fix says the phase reproduces it first.
- **Where** names the file and line and the page or screen, so a later session finds it without searching.
- **The recommendation** is approve, defer, or reject. Recommend defer for work that is real but better done in a later round, and say why in the fix.
- **Severity** follows the rules in the template. Do not raise it to get attention, and do not lower it because the fix is small: severity measures the consequence, effort measures the work.
- **The summary and the severities agree.** An item the summary names as a main risk is rated major or critical. If it is rated minor, either the rating or the summary is wrong.

## Ideas for new functionality

When area 17 is in scope, ideas are written as proposals with I- IDs: the idea, its value, and the approach, with value and effort in place of severity. An idea is grounded in what the product already has: say which existing data or screen it builds on.

When mock-ups were asked for, make them as a separate page with the session's design or artifact tools: two or three options per idea, labelled A, B, and C, shown on the product's real content. Put the page's link in the finding's "Mock-up" field. Choosing an option is the owner's decision and becomes a gate in the plan. If the session cannot make such a page, say so and describe the options in the approach.

## Ending the review

1. Set `status: awaiting decisions` in `findings.md`.
2. Run the check, build and publish the page, and commit the record, as Step 4 of `SKILL.md` says.
3. Close with the report. Under "For you", tell the owner to decide on each item, either on the page or in the conversation by ID ("F-003: approve. F-007: defer, after launch"). Offer the one-line answer "all as recommended".
4. Stop. No plan is written in a review session unless the owner decides the findings in that session and asks for the plan.

## A later round

A new review of a project that already has a plan folder asks first whether this is a new round of that plan or a new plan. A new round adds a `## Round N` section to the same `findings.md`, continues the F- and I- numbering, and later continues the phase numbering in the same `plan.md`. The same page shows every round.
