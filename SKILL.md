---
name: phase-flow
description: Review a website or app or take the owner's feature requests, report them for the owner to decide, plan the approved work as phases that each run in a fresh Claude Code session, run or resume one phase, run several phases automatically through subagents, report where a plan stands, and publish at the end, keeping a markdown record in the repository and a tracker page built from it. Use when the user types /phase-flow, asks to review a project and plan fixes or new functionality in phases, brings features or changes to plan, asks for a phased implementation plan, asks to run, continue, or resume a phase, asks to run a plan automatically, or asks where a plan stands.
---

# phase-flow

One way of working, from a review or a list of requests to a release.

| Mode | Command | What it does |
|---|---|---|
| Menu | `/phase-flow` | Says where things stand and asks what the owner wants to do next. |
| Review | `/phase-flow review` | Reads the project in the scope the owner chooses and writes findings. Changes no product file. |
| Request | `/phase-flow request` | Takes features or changes the owner brings and writes each one up for a decision. Changes no product file. |
| Plan | `/phase-flow plan [plan]` | Turns the approved items into phases, each one fresh session. |
| Run | `/phase-flow run [plan] [phase]` | Runs exactly one phase, or resumes it, and stops. |
| Auto | `/phase-flow auto [plan]` | Runs phases one after another through helpers, as far as the owner allows for that run. |
| Sync | `/phase-flow sync [plan]` | Copies the owner's answers from the page into the record, updates the page, and stops. |
| Status | `/phase-flow status [plan]` | Says where the plan stands and what happens next. Changes nothing in the record. |
| Publish | `/phase-flow publish [plan]` | Runs the last phase: full regression, release with the owner's yes, live check. |

**The record is three markdown files** in `docs/plans/<date>-<slug>/` in the repository: `findings.md`, `plan.md`, and `log.md`. **The tracker page is built from them** and never edited by hand. A fresh session knows nothing, so whatever a later session needs must be in the record.

**This file routes. The files in `references/` are the rules.** Each rule has one home file. Open the file when a rule is needed; do not work from memory of it. Where the references are silent, decide as their rules would decide and say so in the closing report.

## Step 0: Find the mode and the plan

Take the mode from the command. A plan is named by its folder, for example `2026-12-18-shpendium-com-review`. When the command names none: use the only open plan; with several open plans, ask which one in the Step 2 batch. For `run` with no phase, take the phase named under "Next" in `plan.md`.

**The menu.** With no mode, do not guess. Look at the repository, then ask one numbered question with a recommendation:

- No plan folder: (1) review the project, (2) plan features or changes you bring, or (3) both in one plan.
- A plan awaiting decisions: say how many items are undecided and where to decide, then offer (1) write the plan from what is decided, (2) add requests, or (3) status in detail.
- A plan in progress: give the Now text in two lines, then offer (1) run the next phase by hand, (2) run automatically, (3) add requests or a new review round, or (4) status in detail.
- A published plan: offer (1) a new round on the same plan, or (2) a new plan.

Then continue in the chosen mode within the same session, unless the choice is a phase: a phase starts in a fresh session, so give its start line and command instead.

## Step 1: Look before asking

Before any question and before any change, look at the repository: whether it uses git, whether it has a remote and CI, the current branch, uncommitted changes, what the product deploys, the operating system, and the records it already keeps. `references/git.md` holds what to look for and what follows from each answer. Whatever the repository answers is never asked.

State the model this session runs on and the model `references/models-and-effort.md` recommends for this mode. When the session's model is weaker, say so in one line and let the owner decide whether to continue; only a phase stops for it.

## Step 2: Ask once, then work

Every mode opens with one numbered batch of the questions and confirmations it needs, each with a recommendation. The owner answers by number. `references/questions.md` holds the format and what happens to an unanswered item. Read the Decisions in `plan.md` first: a settled question is never asked again.

## Step 3: Do the mode

Read before working. Each file is the home of what it governs.

| Mode | Read | Home of |
|---|---|---|
| Review | `references/review.md` | The scope menu, depth, the priority question, how a finding is written, evidence, what to keep, baselines, ideas and mock-ups, and the decision step |
| Request | `references/request.md` | What the owner provides, what the session adds, splitting, and "approved as written" |
| Plan | `references/plan.md`, `references/models-and-effort.md` | Copying decisions, repository facts, the delivery line, how phases are cut, where testing goes, gates and owner checks, coverage, and the model and effort of each phase |
| Run | `references/run.md`, and `references/resume.md` when the phase is already in progress | The start and end steps of a phase, scope discipline, owner checks, the report, and blocked and partial phases |
| Auto | `references/auto.md`, with `references/run.md` | The three levels, the cap, the orchestrator and its helpers, verification, and what stops the run |
| Publish | `references/publish.md`, with `references/run.md` | The final regression, the release, the live check, and closing the plan |
| Sync, Status | `references/page.md` | Reading the owner's answers, building and publishing the page, and telling whether the page is behind |
| All | `references/git.md`, `references/page.md` | Branches, commits, pushes, CI, deploys, platform rules, and the page |

The record's fields are defined in the templates in `assets/templates/`. `assets/example/` is a worked example of a plan in progress: use it to see the shape of a finding, a request, a phase, a check, and a report, not as content to copy.

## Step 4: Keep the record, the check, and the page in step

After every change to the record, in this order: edit the markdown, run `node scripts/check.mjs <plan folder>`, fix every failure, decide every review point, run `node scripts/build.mjs <plan folder>`, publish the page, run `node scripts/build.mjs --clean`, and commit. `references/page.md` holds the publishing steps and what to do when the page cannot be published. The scripts are in this skill's folder; the build also keeps a copy beside the plans, in `docs/plans/.tools/`, for a session where this skill did not load.

## Step 5: Close with the report

Every mode ends with a short report in the conversation, in this order, leaving out a part with nothing in it:

1. **Done.** What was produced or changed, in one to three sentences.
2. **Numbers.** Counts measured from the files, never estimated.
3. **Chosen.** Every value chosen and not given, with the alternative.
4. **Deviations.** Every departure from this skill or from the phase's scope, with the reason.
5. **Check.** One line confirming `check.mjs` passed, the review points kept and why, and whether the tracker page was updated: yes or no.
6. **For you.** What the owner must decide or do, and where: on the page, in the next session, or outside Claude.
7. **Next.** The next command, with the model and effort to set first.

## Standing rules

- **One phase, then stop.** A session never starts the next phase, even when asked to "continue" without a phase being named. It names the next command instead. Auto mode is the one exception, and it does each phase in a fresh helper.
- **Choose and flag.** Where a value is needed that the owner has not given, choose the best one and flag it under "Chosen". This governs values, never scope: work nobody asked for is asked about, not done.
- **Record and continue.** An unanswered question becomes a Q- item naming what it puts at risk, and the work continues where it can.
- **Surface contradictions first.** Where a request conflicts with a decision, the "Keep as is" list, or a rule in the record, state the conflict before changing anything. The owner decides.
- **No silent change.** No finding, scope, or phase is added, removed, or changed in meaning without the owner's word. A session never rewrites a phase that is not its own; it proposes a C- item under Plan changes.
- **Measure before recording.** Numbers in a report come from a command or a count, and times in the log come from the clock, never from an impression.
- **Never discard the owner's work.** Uncommitted changes are never reset, stashed away, or overwritten without the owner choosing that.
- **What the owner writes on the page is read, recorded, and answered.** A note or a message is never ignored because it came without a decision.
- **The work, not the skill.** If a rule produces a bad result, follow it or deviate as the work demands, then say so under "Deviations". Never ask the owner what to change in this skill, and never propose changes to it, unless the owner raises it.

## Status mode

Read `plan.md`, the last lines of `log.md`, and the owner's answers on the page. Change nothing in the record. Compare the page with the record as `references/page.md` says, and state the result plainly in the first line of the report: "The page is up to date", "The page is behind the record", or "The page could not be checked". When it is behind, build and publish it, and say that this was done; bringing the view up to date is not a change to the plan. Report: the Now text; one line per phase with its status; what is waiting for the owner, including open checks and answers not yet in the record; any phase in progress with no session working on it; and the next command with its model and effort.

## Sync mode

Copy the owner's answers from the page into the record as `references/page.md` says: decisions, check results, question answers, task ticks, notes, and messages. Do nothing else: no review, no planning, and no product change. Run Step 4, and close with the report, listing each answer copied and what was done with each message.

## Changing this skill

1. Edit the rule in its home file. Check that any file pointing to it still reads correctly.
2. When a field or a value changes, change the template in `assets/templates/`, `scripts/lib.mjs`, and `scripts/check.mjs` together, then rebuild `assets/example/` and confirm it passes.
3. Update the case in `evals/` whose expectation changed, or add a case for new behavior.
4. Raise the version in the line below and add one line to `CHANGELOG.md`.

## Bundled files

**This skill is version 1.0.2, dated 24 December 2026.**

- `references/`: `questions.md`, `review.md`, `request.md`, `plan.md`, `run.md`, `resume.md`, `auto.md`, `publish.md`, `git.md`, `page.md`, and `models-and-effort.md`.
- `assets/templates/`: `findings.md`, `plan.md`, and `log.md`, the record of every plan.
- `assets/page/index.html`: the tracker page. It shows whatever `data.json` holds and is never edited per plan.
- `assets/example/`: a worked example with sample data, marked `sample: yes`.
- `scripts/`: `build.mjs` builds the page data from the record, `check.mjs` checks the record, `answers.mjs` tells which of the owner's answers are new, and `lib.mjs` reads the files for all three. They need Node 18 or later and nothing else.
- `evals/`: one file per test case, with its prompt and what must be true of the result.
