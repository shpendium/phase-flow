---
name: phase-flow
description: Review a website or app or take the owner's feature requests, report them for the owner to decide, plan the approved work as phases that each run in a fresh Claude Code session, run or resume one phase, run several phases automatically through subagents, make one small fix without a plan, report where a plan stands, and publish at the end, keeping a markdown record in the repository and a tracker page built from it. Use when the user types /phase-flow, asks to review a project and plan fixes or new functionality in phases, brings features or changes to plan, asks for a phased implementation plan, asks to run, continue, or resume a phase, asks to run a plan automatically, asks for a small fix through phase-flow, or asks where a plan stands.
---

# phase-flow

One way of working, from a review or a list of requests to a release.

| Mode | Command | What it does | Read |
|---|---|---|---|
| Menu | `/phase-flow` | Says where things stand and asks what to do next | nothing more |
| Review | `/phase-flow review` | Reads the project in the chosen scope and writes findings. Changes no product file | `review.md`, `git-setup.md` |
| Request | `/phase-flow request` | Writes up features or changes the owner brings. Changes no product file | `request.md`, `git-setup.md` |
| Plan | `/phase-flow plan [plan]` | Turns approved items into phases, each one fresh session | `plan.md`, `models-and-effort.md` |
| Run | `/phase-flow run [plan] [phase]` | Runs or resumes exactly one phase, and stops | `run.md`; `resume.md` when it is in progress |
| Auto | `/phase-flow auto [plan]` | Runs phases one after another through helpers, as far as the owner allows | `auto.md`, `helpers.md` |
| Fix | `/phase-flow fix <what>` | One small, safe change without a plan, released with the owner's yes | `fix.md`, `helpers.md` |
| Status | `/phase-flow status [plan]` | Copies the owner's new answers and says where the plan stands | `page.md` |
| Publish | `/phase-flow publish [plan]` | Runs the last phase: full regression, release with the owner's yes, live check | `publish.md`, `run.md` |

**The record is three markdown files** in `docs/plans/<date>-<slug>/`: `findings.md`, `plan.md`, and `log.md`. **The tracker page is built from them** and never edited by hand. A fresh session knows nothing, so whatever a later session needs is in the record.

**This file routes; the files in `references/` are the rules,** and each rule has one home. Every mode also reads `messages.md` and `questions.md` before it first speaks to the owner, `git.md` before it touches git, and `page.md` before it uses the page. Read a file when it is needed, once, and do not work from memory of it. Where the rules are silent, decide as they would and say so in the report.

## Step 0: Find the mode and the plan

Read the owner's preferences first (`~/.claude/phase-flow-preferences.md`, if it exists). Take the mode from the command. A plan is named by its folder. With none named, use the only open plan; with several, ask which one in the opening batch. `run` without a phase takes the one under "Next".

**See where the plan stands with `node scripts/brief.mjs <plan folder>`,** and what one phase needs with `node scripts/brief.mjs <plan folder> P03`. These stand in for reading `plan.md`, `findings.md`, and `log.md`, which grow to hundreds of pages. Open those files only for what the brief does not answer, and only the lines you need.

**The menu.** With no mode, look at the repository, then ask one numbered question with a recommendation:

- No plan folder: (1) review the project, (2) plan features or changes you bring, (3) both in one plan, (4) one small fix now.
- Decisions are waiting: say how many and where to decide, then (1) write the plan from what is decided, (2) add requests, (3) status in detail.
- A plan in progress: the Now text in two lines, then (1) run the next phase by hand, (2) run automatically, (3) add requests or a new review round, (4) status in detail.
- A published plan: (1) a new round on the same plan, (2) a new plan.

Go on in the chosen mode in the same session. Only a phase starts in a fresh one: give its start line and command.

**Help with one item.** When the owner asks for help with something that waits for them, such as T-001, follow "When the owner asks for help" in `messages.md`. No mode is needed.

**The owner's answers come in by themselves.** Every mode copies new answers from the page when it starts and before it ends (`page.md`). There is no command for it; an old page may still name `/phase-flow sync`: treat it as Status.

## Step 1: Look before asking

Before any question or change, look at the repository as `git.md` says. What it answers is never asked. Then state the model this session runs on. The recommended one is `opus` at `high` for a review, a request, or a plan (`sonnet` at `medium` for a quick review), `sonnet` at `high` for a fix, what the phase says for a phase, and the strongest any remaining phase needs for an automatic run. When this session is weaker, say so in one line and let the owner decide; only a phase stops for it.

## Step 2: Ask once, then work

Every mode opens with one numbered batch of the questions it needs, each with a recommendation (`questions.md`). A question already settled under Decisions or in the preferences is never asked again.

## Step 3: Keep the record

**Change the record with `node scripts/record.mjs <plan folder> <command>`:** `start`, `tick`, `finish`, `gate`, `decide`, `now`, `log`, `add`, and `set`. Each changes every place that belongs together, takes the time from the clock, and runs the check. Run it without a command to see how each is written. What the scripts print is enough: do not read their code. Edit the files by hand only for what it cannot do, then run `node scripts/check.mjs <plan folder>`. Fix every failure and decide each new review point.

Then build, publish, clean, and commit, as `page.md` says. Join commands that follow each other into one call. The fields are defined in `assets/templates/`, and `assets/example/` shows a plan in progress. The scripts are in this skill's folder, with a copy in `docs/plans/.tools/` for a session where the skill did not load.

## Step 4: Close with the report

Every mode ends with the report of `messages.md`: where it stands, what is needed from the owner, what each item blocks, how Claude can help, and the next step, and only then the details.

## Standing rules

- **One phase, then stop.** A session never starts the next phase, even when told to "continue" without a phase being named: it names the next command. Auto is the exception, with a fresh helper for each phase.
- **Choose and flag.** Where a value is missing, choose the best one and name it under "Chosen". This covers values, never scope: work nobody asked for is asked about, not done.
- **Record and continue.** An unanswered question becomes a Q- item that says what it blocks, and the work goes on where it can.
- **Small problems wait together** for the next round, and neither interrupt the owner nor grow the plan (`questions.md`).
- **Surface contradictions first.** When a request conflicts with a decision, the "Keep as is" list, or a rule of the record, say so before changing anything. The owner decides.
- **No silent change.** No finding, scope, or phase is added, removed, or changed in meaning without the owner's word. A session never rewrites a phase that is not its own; it proposes a C- item.
- **Measure before recording.** Numbers come from a command or a count, times from the clock.
- **Never discard the owner's work.** Uncommitted changes are never reset, stashed, or overwritten without the owner choosing that.
- **What the owner writes on the page is read, recorded, and answered,** also a note that came without a decision.
- **Keep what you read small.** Every later step pays again for everything a session has read. Search first and read only the lines you need. Send the output of a test suite, a build, or another command that prints a lot to a file outside the repository, show its end, and search it when something failed; when that form is refused, run it plainly. Look at `git diff --stat` before a diff. This is about output only: every check is still run, and what is needed to be sure is read.
- **The work, not the skill.** When a rule gives a bad result, follow it or deviate as the work demands, and say so under "Deviations". Never propose changes to this skill unless the owner raises it.

## Status mode

Get the brief and copy the owner's new answers from the page (`page.md`). When another session may be running a phase, copy nothing and list the waiting answers. An item approved since the plan was written gets its place in it, as `plan.md` in `references/` says under "Changing a plan later". Change nothing else: no other planning, no phase, no product change.

Compare the page with the record (`page.md`) and say the result in the first lines: "The page is up to date", "The page is behind the record", or "The page could not be checked". When it is behind, build and publish it, and say so. In the report, "Done" holds one line per phase with its status, each answer copied and what was done with it, and any phase in progress with no session working on it.

## This skill

**This skill is version 1.1, dated 26 December 2026.** `docs/guide.md` explains it to people and says how to change it. The scripts need Node 18 or later and nothing else.
