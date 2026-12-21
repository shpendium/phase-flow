# phase-flow guide

Dec 21, 2026 · Shpend Mustafa

phase-flow is a skill for Claude Code that takes a website or app from a review, or from a list of features you want, to a tested release. It works in short phases, keeps a written record inside the project, and shows progress on a tracker page. This guide describes version 1.0.

## 1. At a glance

| Question | Answer |
| --- | --- |
| What is it for? | Reviewing a project, planning fixes and new features, building them in phases, and releasing them |
| Who is it for? | Anyone who directs work in Claude Code, with or without a technical background |
| What do you need? | Claude Code, Node 18 or later, and a project folder. Git is recommended |
| What do you get? | Findings and requests to approve, a phased plan, a tracker page, and a release that waits for your yes |
| What is your part? | Decide on the items, check the visible changes, and say yes to the release |

## 2. Set up

Set up takes about five minutes and is done once per computer.

### Install

**With Git.** This is the simplest way, and it makes updating one command.

- **On Windows,** open PowerShell and run: `git clone https://github.com/shpendium/phase-flow "$HOME\.claude\skills\phase-flow"`
- **On macOS or Linux,** open a terminal and run: `git clone https://github.com/shpendium/phase-flow ~/.claude/skills/phase-flow`

**Without Git.**

1. Open the latest release at `https://github.com/shpendium/phase-flow/releases/latest` and save `phase-flow.skill` and `update-phase-flow.ps1` in your Downloads folder.
2. **On Windows,** open PowerShell and run: `powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\update-phase-flow.ps1"`
3. **On macOS or Linux,** open a terminal and run: `unzip -o ~/Downloads/phase-flow.skill -d ~/.claude/skills/`

**Then confirm.** Restart Claude Code, open a new conversation, and type `/skills`. The list must include `phase-flow`.

The skill is now in the folder `.claude/skills/phase-flow` in your user folder, and it is available in every project on that computer.

### In VS Code

- **Reload after installing.** Press Ctrl+Shift+P, choose “Developer: Reload Window”, then open a new conversation.
- **Check before each phase.** Type `/skills` in the new conversation and confirm `phase-flow` is listed.
- **Set the model and effort by clicking the model name** in the prompt box. The start line shown on the tracker page is for a terminal.

### Update

- **With Git:** run `git pull` in the folder `.claude/skills/phase-flow`.
- **Without Git:** download the new `phase-flow.skill` from the latest release and repeat step 2 or 3. The script replaces the old version and prints the version it installed.

Update between plans and not in the middle of one, so every phase of a plan runs on the same version.

## 3. How the work flows

1. **Start.** Type `/phase-flow` in the project. It says where things stand and asks what you want to do.
2. **Review or request.** A review reads the project in the scope you choose and writes findings. A request takes features you bring and writes each one up. Neither changes any product file.
3. **Decide.** On the tracker page, choose Approve, Defer, Reject, or Discuss for each item. One button accepts every recommendation.
4. **Plan.** Approved items become phases. Each phase has a model, an effort level, a scope, a done-when list, an expected time, and a way to undo it.
5. **Run.** Each phase runs in a fresh conversation, by hand or automatically. Read the report on the page before the next one.
6. **Check.** Every change a visitor can see becomes a card on the page. You mark each one as right or ask for a change.
7. **Release.** The last phase tests everything once, states what will go live and how to undo it, and waits for your yes.

### Four habits

- **Answer by number.** Every session opens with numbered questions, each with a recommendation. Reply “ok” to accept them all, or “2: no” to change one.
- **One phase, one conversation.** A fresh conversation per phase keeps the work accurate.
- **The files are the truth.** If the page and the markdown ever disagree, the markdown is right, and the next session rebuilds the page.
- **Say no freely.** Rejecting or deferring an item is as useful as approving it. Only approved items are planned.

## 4. Commands

| Command | What it does |
| --- | --- |
| `/phase-flow` | Says where things stand and asks what you want to do next |
| `/phase-flow review` | Asks for the scope, reads the project, and writes findings |
| `/phase-flow request` | Takes features or changes you bring and writes each one up for your decision |
| `/phase-flow plan [plan]` | Copies your decisions into the record and writes the phases |
| `/phase-flow run [plan] [phase]` | Runs or resumes one phase, then stops |
| `/phase-flow auto [plan]` | Runs phases one after another, as far as you allow for that run |
| `/phase-flow sync [plan]` | Copies your answers from the page into the record, and nothing else |
| `/phase-flow status [plan]` | Reports where the plan stands and brings the page up to date |
| `/phase-flow publish [plan]` | Runs the last phase: full test, release with your yes, and live check |

## 5. The tracker page

The page answers two questions first: where the work stands, and what you do next. It is rebuilt from the markdown record after every session, so nobody edits it by hand.

| Part of the page | What it tells you | What you do there |
| --- | --- | --- |
| Header | The current state in two sentences, progress, elapsed time, and one block per phase | Click a phase to jump to it |
| Next session | The phase to run now, with its model, effort, and command. While a phase runs, its progress and latest log line | Copy the command |
| Waiting for you | Decisions, checks, gates, questions, and tasks that block progress | Click an item to go to it |
| Phases | Scope, what is left out, done-when, expected time, how to undo, and the report of each phase | Read the report before the next phase |
| Your checks | One card per visible change, with before and after | Choose “Looks right” or “Change it” |
| Findings, ideas, and requests | Every item with its level, evidence, and recommendation | Approve, Defer, Reject, or Discuss |
| For you | A message box, questions from the sessions, and tasks only you can do | Write, answer, or tick |
| Log | One line per event, newest first | Filter by phase |

### Answering on the page

- **Notes save by themselves.** Write in any note field, with or without choosing a button. The page saves it a moment after you stop typing.
- **The message box takes anything else.** An instruction, a correction, or a new wish goes there. The next session records it and shows on the page what it did.
- **Sessions pick up your answers by themselves.** Every session copies them into the record before it starts work. The page shows how many are still waiting.
- **To copy them at once,** run `/phase-flow sync`. “Copy my decisions” is a backup for a session that cannot read the page.

The page also warns you. A phase that has shown no update for two hours is marked in red, and `/phase-flow status` tells you whether the page is behind the record.

## 6. Running phases: by hand or automatic

Every plan can be run both ways, and you choose each time. The plan file is the same, so you can switch in the middle.

|  | By hand | Automatic |
| --- | --- | --- |
| Command | `/phase-flow run <plan> P03`, one new conversation per phase | `/phase-flow auto <plan>`, one conversation for many phases |
| Who does the phase | The session you opened | A helper started for that phase, on the phase’s model and effort |
| Who checks it | You, by reading the report | A second helper that did not write the code, then you |
| Progress on the page | Item by item while the phase runs | At the start and the end of each phase |
| Best for | Risky phases, new projects, and anything you want to watch | A run of well-specified phases while you do something else |

### The three levels of an automatic run

An automatic run first shows its plan for that run: each phase, its model, and where it will stop. It then asks how far it may go.

| Level | How far it goes | When to choose it |
| --- | --- | --- |
| A | Until the first point that needs you | When you want to stay close |
| B | Everything up to the release, with your checks collected at the end | Most plans |
| C | Everything including the release | Only when you defined everything and accept going live unseen |

At every level the run stops on a failed check, a question only you can answer, or a serious new finding. Start an automatic run from a conversation set to the model and effort the page names for it.

## 7. When something goes wrong

Most problems have one fix: open a new conversation, run `/phase-flow status`, and follow what it says.

| What you see | What it means | What to do |
| --- | --- | --- |
| `phase-flow` is missing from `/skills` | The skill did not load in this conversation | Reload the window or reinstall with the update script. Until it loads, use “Copy full prompt” on the phase |
| A session says the command is not installed | The same, noticed too late | Let it finish. Then run `/phase-flow status` in a new conversation to bring the page up to date |
| A phase shows “in progress” and nothing is running | The last session ended early | Run the phase again. The session continues from the last checkpoint |
| A phase is marked “no update” in red | No news for two hours | Run `/phase-flow status` |
| A phase is “blocked” | The session needs an answer from you | Answer on the page or in a new session, then run the phase again |
| A phase is “partial” | Some done-when items are not met, and the report says why | Read the report, decide, and run the phase again |
| The session lists files with uncommitted changes | The folder holds work that is not saved in git | Choose one of the three options it offers. It never discards them |
| The page is behind the files | A session could not update the page | Run `/phase-flow status` |
| A session did work outside its phase | The rule “only this phase” was ignored | Tell it to undo that work and write a finding instead |

When a session ignores a rule, the fix belongs in the skill, not in a longer prompt. Write down what happened in one sentence. The release phase asks what should change in the skill, and that sentence is the answer.

## 8. Why it works

The skill rests on ten ideas, and each one is useful without the skill.

1. **Write it down, because a session forgets.** A new session knows nothing about the last one. Anything a later session needs must be in a file.
2. **Findings before fixes.** A review that also fixes things hides what it found and decides for you. Separating the two gives you a list to say yes or no to.
3. **You decide, with a recommendation in front of you.** Agreeing takes one word, and disagreeing takes one line.
4. **One phase, one session.** A long session fills its memory with detail and starts to drift. Short sessions with a clear brief stay accurate.
5. **Say what is not in the phase.** Most damage comes from a session helpfully doing more than it was asked. A written “not in this phase” list prevents that.
6. **Done means checkable.** “Improve the contrast” cannot be verified. “Every text pair reaches 4.5:1” can.
7. **Be honest about evidence.** A finding that was only read in the code is marked that way and is reproduced before it is fixed. The review also lists what it did not run.
8. **Test in phases of their own.** A cheap check per phase and a dedicated test phase per group catch the same problems as testing everything every time, for less.
9. **Match the model to the risk.** Security and unknown causes get the strongest model. Mechanical work gets a lighter one.
10. **Let a script check the plan.** A script confirms that every approved item has a phase and a test. People and models both miss this by eye.

## 9. Sharing and adapting

The skill is public at `https://github.com/shpendium/phase-flow` and contains nothing about any project. Send that address. Problems and ideas go there as issues.

### Using it with other people

- **A colleague with their own projects** needs only the address above.
- **A team on one repository** can keep the skill folder in the repository, under `.claude/skills/phase-flow/`, so everyone runs the same version. Commit the plan folder too, so the record travels with the code.
- **One person approves.** The page saves answers for its owner only. On a team, agree who that is before the review starts.

### What to change, and where

| To change | Edit this file in the skill |
| --- | --- |
| The areas offered in a review | `references/review.md`, the scope menu |
| How requests are written up | `references/request.md` |
| Branch names, commit rules, CI, and what counts as a release | `references/git.md` |
| Which model and effort each kind of work gets | `references/models-and-effort.md` |
| How phases are cut and where tests go | `references/plan.md` |
| What automatic mode may do | `references/auto.md` |
| The look of the tracker page | `assets/page/index.html` |
| A field in the record | The template, `scripts/lib.mjs`, and `scripts/check.mjs`, together |

After any change, run `node tests/selftest.mjs` in the repository folder. It must still pass. Then raise the version in `SKILL.md` and in the `skill:` line of the record files under `assets/`, and add a line to `CHANGELOG.md`.

### What not to share by accident

- **A plan folder** holds the findings of a real review, which can include security problems. Share the skill, not your plans.
- **A tracker page** is private until you share it. Check what it shows before you do.
- **The example inside the skill** is invented sample data and is safe to pass on.

## 10. Reference

### Files the skill keeps in a project

| Path | Holds |
| --- | --- |
| `docs/plans/<plan>/findings.md` | The scope, what was checked and not run, what to keep, the baseline, and every finding, idea, and request with your decision |
| `docs/plans/<plan>/plan.md` | The current state, repository facts, rules, phases, coverage, decisions, questions, your tasks, your checks, and your messages |
| `docs/plans/<plan>/log.md` | One dated and timed line per event |
| `docs/plans/<plan>/checks/` | Helper scripts the test phases wrote, kept for reuse |
| `docs/plans/.tools/` | A copy of the skill’s scripts, so a session without the skill can still update the page |
| `.phase-flow/` | The built tracker page. It exists for a few seconds and is deleted after the page is updated |

### Labels

| Label | Meaning |
| --- | --- |
| F-001 | A finding: a defect or an improvement |
| I-001 | An idea the session had for new functionality |
| R-001 | A request you brought |
| P01 | A phase |
| K-001 | A check of a visible change, for you to confirm |
| D-001 | A decision that is settled |
| Q-001 | A question waiting for you |
| T-001 | A task only you can do |
| M-… | A message you wrote on the page |
| C-001 | A proposed change to the plan, waiting for your approval |
| H-001 | Something to check by hand after release |

### Words with a fixed meaning

| Word | Meaning |
| --- | --- |
| build, test, gate, publish | The four kinds of phase. A gate is a step that belongs to you |
| not started, in progress, completed, partial, blocked | The states of a phase. A gate can also be “waiting for owner” |
| confirmed, read in code, reported | How sure a finding is. Only “confirmed” was reproduced in the review |
| critical, major, minor | How serious a finding is. Ideas use high, medium, and low value; requests use must, should, and could |
| quick check | The cheap check every build phase runs, named in the plan |
| keep as is | What works well and must not be changed by later sessions |
| baseline | Numbers measured in the review, for comparing before and after |
