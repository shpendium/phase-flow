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
| Run | `/phase-flow run [plan] [phase]` | Runs or resumes exactly one phase, and stops | `run.md` alone; it names the few cases that need another file |
| Auto | `/phase-flow auto [plan]` | Runs phases one after another through helpers, as far as the owner allows | `auto.md`, `helpers.md` |
| Fix | `/phase-flow fix <what>` | One small, safe change without a plan, released with the owner's yes | `fix.md`, `helpers.md` |
| Status | `/phase-flow status [plan]` | Copies the owner's new answers and says where the plan stands | `page.md` |
| Publish | `/phase-flow publish [plan]` | Runs the last phase: full regression, release with the owner's yes, live check | `publish.md`, `run.md`, `git.md` |

**The record is three markdown files** in `docs/plans/<date>-<slug>/`: `findings.md`, `plan.md`, and `log.md`. **The tracker page is built from them** and never edited by hand. A fresh session knows nothing, so whatever a later session needs is in the record.

**This file routes; the files in `references/` are the rules,** and each rule has one home. Every mode but Run and Publish also reads `questions.md` before its opening batch and `page.md` before it uses the page. `git.md` is for the modes that make a branch or merge, `messages.md` for an automatic run. Read a file when it is needed, once, and do not work from memory of it. Where the rules are silent, decide as they would and say so in the report.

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

Before any question or change, look at the repository as `git.md` says (a phase: as `run.md` says). What it answers is never asked. Then state the model this session runs on. The recommended one is `opus` at `high` for a review, a request, or a plan (`sonnet` at `medium` for a quick review), `sonnet` at `high` for a fix, what the phase says for a phase, and the strongest any remaining phase needs for an automatic run. When this session is weaker, say so in one line and let the owner decide; only a phase stops for it.

## Step 2: Ask once, then work

Every mode opens with one numbered batch of the questions it needs, each with a recommendation (`questions.md`). A question already settled under Decisions or in the preferences is never asked again.

## Step 3: Keep the record

**Change the record with `node scripts/record.mjs <plan folder> <command>`.** Each command changes every place that belongs together, takes the time from the clock, and runs the check. Run it once without a command to see them all; do not read the code or the templates. `form F` prints an empty finding to fill in, and so for every kind of item; `replace` corrects a text where it stands. Edit a file by hand only for what no command does, such as a whole new phase, then run `node scripts/check.mjs <plan folder>`. Fix every failure and decide each new review point.

**One step, one update:** put `--page` on the last command of a step to build the page, publish it (`page.md`), and commit with `record.mjs <plan folder> save "Plan: P03 completed"`. `save` commits the record and nothing else and deletes the built page. Join commands that follow each other into one call with `&&`, with every path written out: shell variables and a second `cd` are often refused.

The scripts are in this skill's folder, with a copy in `docs/plans/.tools/` for a session where the skill did not load. `assets/example/` shows a plan in progress.

## Step 4: Close with the report

Write in plain words. An ID never stands alone: not "K-014 to K-024" but "the 11 changed texts (K-014 to K-024)". Every mode ends with this report. What the owner has to act on comes first and fits on one screen. Leave out empty parts, except the first two.

1. **Where it stands.** One or two sentences: "P20 is partly done, 8 of 9. It needs two answers from you."
2. **What I need from you.** Numbered, the item that holds up most first, each as "One open item" says. Or: "Nothing is needed from you."
3. **Can wait.** What is open and blocks nothing yet, grouped in one or two lines, with when it is needed: "The 20 changed texts to check, before the release (P14)."
4. **What waits, and what goes on.** Only when something is held up.
5. **How I can help.** Up to three offers that fit the items above and that this session may really do.
6. **Next step.** One thing. When an answer comes first, say what to reply and what happens then. Then the command that follows, with the model and effort, and whether it needs a new session.

Below a line, the details, short:

7. **Done.** One to three sentences, or one line per phase after an automatic run.
8. **Numbers.** Measured, never estimated.
9. **Chosen.** Every value chosen and not given, with the alternative.
10. **Deviations.** Every departure from this skill or the scope, with the reason. One the owner may want to undo is also named above.
11. **Check.** One line: `check.mjs` passed, review points kept and why, tracker page updated yes or no, and how many helpers ran for what.

When the message asks for an approval, its last paragraph is that question, naming each thing in plain words.

**One open item** has two to four lines: **what** is asked, with its ID, and where to do it; **the recommendation** and why, for a decision; **what it blocks**, from the record, where "Nothing, but …" is a valid answer; and **who can do it**, when it is more than an answer. An owner check blocks the release. With more than five items, list the five that hold up most and say where the others are.

## Standing rules

- **One phase, then stop.** A session never starts the next phase, even when told to "continue" without a phase being named: it names the next command. Auto is the exception, with a fresh helper for each phase.
- **Choose and flag.** Where a value is missing, choose the best one and name it under "Chosen". This covers values, never scope: work nobody asked for is asked about, not done.
- **Record and continue.** An unanswered question becomes a Q- item that says what it blocks, and the work goes on where it can.
- **Small problems wait together** for the next round, and neither interrupt the owner nor grow the plan (`questions.md`).
- **Surface contradictions first.** When a request conflicts with a decision, the "Keep as is" list, or a rule of the record, say so before changing anything. The owner decides.
- **No silent change.** No finding, scope, or phase is added, removed, or changed in meaning without the owner's word. A session never rewrites a phase that is not its own; it proposes a C- item.
- **Measure before recording.** Numbers come from a command or a count, times from the clock.
- **Commit small,** one finished piece at a time, in the repository's message style, with files staged by name and generated files beside the change that made them. No secret or `.env` file, and none is read into the conversation. No message, branch name, or pull request describes a security problem that is not yet released: "Tighten the sign-in check", not how to get past it. Never force-push. The base branch changes only in the publish phase or a small fix, after the owner's yes.
- **Never discard the owner's work.** Uncommitted changes are never reset, stashed, or overwritten without the owner choosing that.
- **What the owner writes on the page is read, recorded, and answered,** also a note that came without a decision.
- **Keep what you read small.** Every later step pays again for everything a session has read. Search first and read only the lines you need. Send the output of a test suite, a build, or another command that prints a lot to a file outside the repository, show its end, and search it when something failed; when that form is refused, run it plainly. Look at `git diff --stat` before a diff. This is about output only: every check is still run, and what is needed to be sure is read.
- **The work, not the skill.** When a rule gives a bad result, follow it or deviate as the work demands, and say so under "Deviations". Never propose changes to this skill unless the owner raises it.

## Status mode

Get the brief and copy the owner's new answers from the page (`page.md`). It asks nothing. When another session may be running a phase, copy nothing and list the waiting answers. An item approved since the plan was written gets its place in it, as `plan.md` in `references/` says under "Changing a plan later". Change nothing else: no other planning, no phase, no product change.

Compare the page with the record (`page.md`) and say the result in the first lines: "The page is up to date", "The page is behind the record", or "The page could not be checked". When it is behind, build and publish it, and say so. In the report, "Done" holds one line per phase with its status, each answer copied and what was done with it, and any phase in progress with no session working on it.

## This skill

**This skill is version 1.1, dated 26 December 2026.** `docs/guide.md` explains it to people and says how to change it. The scripts need Node 18 or later and nothing else.
