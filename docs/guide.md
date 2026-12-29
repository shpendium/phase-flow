# phase-flow guide

Dec 26, 2026 · Shpend Mustafa

phase-flow is a skill for Claude Code that takes a website or app from a review, or from a list of features you want, to a tested release. It works in short phases, keeps a written record inside the project, and shows progress on a tracker page. This guide describes version 1.1.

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
- **Set the model and effort by clicking the model name** in the prompt box. The tracker page says which to choose.

### Update

- **With Git:** run `git pull` in the folder `.claude/skills/phase-flow`.
- **Without Git:** download the new `phase-flow.skill` from the latest release and repeat step 2 or 3. On Windows the script checks the new version before it replaces the old one, and keeps that one in `.claude/phase-flow-previous`.

Update between plans and not in the middle of one, so every phase of a plan runs on the same version.

## 3. How the work flows

1. **Start.** Type `/phase-flow` in the project. It says where things stand and asks what you want to do.
2. **Review or request.** A review reads the project in the scope you choose and writes findings. A request takes features you bring and writes each one up. Neither changes any product file.
3. **Decide.** On the tracker page, choose Approve, Defer, Reject, or Discuss for each item. One button accepts every recommendation, after asking.
4. **Plan.** Approved items become phases. Each phase has a model, an effort level, a scope, a done-when list, an expected time, and a way to undo it.
5. **Run.** Each phase runs in a fresh conversation, by hand or automatically. Read the report on the page before the next one.
6. **Check.** Every change a visitor can see becomes a card on the page. You mark each one as right or ask for a change.
7. **Release.** The last phase tests everything once, states what will go live and how to undo it, and waits for your yes.

### Five habits

- **Answer by number.** A session that needs something from you opens with numbered questions, each with a recommendation. Reply “ok” to accept them all, or “2: no” to change one. The questions are about your product; how the work is organized is settled by the skill and stated in the report.
- **Say “always” or “never” once.** “Never use Fable” or “always run up to the release” is saved on your computer, in `~/.claude/phase-flow-preferences.md`, and holds for every plan. You can edit that file yourself.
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
| `/phase-flow fix <what>` | Makes one small, safe change without a plan, and releases it with your yes |
| `/phase-flow status [plan]` | Copies your new answers, reports where the plan stands, and brings the page up to date |
| `/phase-flow publish [plan]` | Runs the last phase: full test, release with your yes, and live check |

### A small fix without a plan

A spelling mistake or a wrong link does not need a review and a plan. `/phase-flow fix the opening hours on the contact page` makes the change on its own branch, has it checked, shows you the text before and after, and asks for your yes before it goes live. Each fix leaves one line in `docs/plans/fixes.md`.

It refuses anything that is not small: new features, and changes to sign-in, permissions, payments, personal data, stored data, or dependencies. Those become a request, already written up.

### What keeps the use of tokens low

Claude pays again for everything a session has read, each time it takes a step. So the skill keeps that small, without leaving out a check:

- **A session reads only its own phase.** A script prints the part of the plan that the phase needs, so a long plan does not make each phase more expensive.
- **Long output goes to a file.** A session looks at the end of a test run, and at the failures when there are any.
- **One command updates the record.** The plan, the log, and the check of both are one step.
- **Reports are short, lists are separate.** The page shows both; later sessions read only the short part.
- **Phases are small.** At most five things to finish per phase. In an automatic run, a phase that grows long all the same is handed to a fresh helper.

What you can do: start a fresh conversation for each phase, and choose only the review areas you need.

## 5. The tracker page

The page answers two questions first: where the work stands, and what you do next. It is rebuilt from the markdown record by every session, so nobody edits it by hand. A page you have open updates by itself.

| View | What it tells you | What you do there |
| --- | --- | --- |
| Now | The phase that runs or comes next, how far it is, how many things need you, and the latest events | Copy the command for one phase or for an automatic run, or open what needs you |
| For you | Gates, plan changes, questions, checks with before and after in words or pictures, tasks, and your messages | Answer, tick, or write |
| Plan | Phases that are done, the current one in full, and those to come | Click a phase for its scope, report, and commits. Copy its command or its full prompt |
| Findings | Every finding, idea, and request with its evidence and recommendation | Search, filter, and approve, defer, reject, or discuss |
| History | What happened and when, the decisions, and what the review covered | Look something up |

### Answering on the page

- **One at a time.** “Go through all” shows each open item on its own, with large buttons. On a computer the keys 1 to 4 answer, the arrows move, and Z takes the last answer back.
- **Notes save by themselves.** Write in any note field, with or without choosing a button. The page saves it a moment after you stop typing.
- **The message box takes anything else.** An instruction, a correction, or a new wish goes there. A session records it and shows on the page what it did.
- **Each open item says what waits for it.** “Get help from Claude” copies a request you can paste in a conversation: Claude then explains the item, prepares what it can, and guides you through the rest.
- **There is nothing to run afterwards.** Every phase-flow session copies your answers into the record when it starts, with each 30-minute update, and before it ends. The page shows how many are still waiting.
- **To hand them over at once,** press “Send to Claude now”. It works while the conversation that last updated the page is open, and may ask for your permission the first time. With no conversation open, your answers wait safely on the page.
- **The newest decision counts.** If you decide the same item on the page and in a conversation, the later one stands, and the log says so.

“Copy my answers” is a backup for a session that cannot read the page.

### Starting a session from the page

Choose “VS Code or desktop” or “Terminal” once, and the page remembers it. In VS Code you set the model and effort yourself and paste the command. In a terminal, one line does all of it. “Copy full prompt” is for a session where the skill is not installed.

The page also warns you. When a running phase has given no news for two hours, the page says so and offers the command `/phase-flow status`.

## 6. Running phases: by hand or automatic

Every plan can be run both ways, and you choose each time. The plan file is the same, so you can switch in the middle.

|  | By hand | Automatic |
| --- | --- | --- |
| Command | `/phase-flow run <plan> P03`, one new conversation per phase | `/phase-flow auto <plan>`, one conversation for many phases |
| Who does the phase | The session you opened | A helper started for that phase, on the phase’s model and effort |
| Who checks it | You, by reading the report | A second helper that did not write the code, then you |
| Progress on the page | Item by item while the phase runs | Item by item where the helper can report it, and always at the start and the end of each phase |
| Best for | Risky phases, new projects, and anything you want to watch | A run of well-specified phases while you do something else |

### The three levels of an automatic run

An automatic run first shows its plan for that run: each phase, its model, and where it will stop. It then asks how far it may go.

| Level | How far it goes | When to choose it |
| --- | --- | --- |
| A | Until the first point that needs you | When you want to stay close |
| B | Everything up to the release, with your checks collected at the end | Most plans |
| C | Everything including the release | Only when you defined everything and accept going live unseen |

**One waiting phase does not stop the others.** At level B or C, a phase that needs your answer, or that still fails its check after the repairs, is set aside. You get a notification, and the run goes on with every phase that does not depend on it. Answer on the page, and the run takes the phase up again.

The whole run stops when nothing is left that can go on, when a critical problem turns up, when a usage limit is reached, or when something outside the work fails twice. Start an automatic run from a conversation set to the model and effort the page names for it.

### How the work is checked

- **A second helper checks every phase.** It did not write the code. It looks lightly at wording, normally at most work, and hardest at sign-in, payments, personal data, and stored data, where it tries to break the change.
- **A failed check goes back to the helper that did the work,** which still knows the details. After a second failure, a fresh and stronger helper tries once more. Then the phase is set aside for you.
- **A plan of four phases or more is read by a second helper** before you see it, to find gaps and wrong assumptions.
- **Serious findings of a review are doubted** by a helper whose job is to disprove them, so you decide on real problems. A large review is read by several helpers at once.

You are not asked about any of this. Each report says what was used and what it found.

### What a session tells you

- **What matters to you comes first.** Every report starts with where the work stands, what is needed from you, what each item holds up, what can wait, how Claude can help, and the next step. Numbers and details follow below.
- **Every task says who can do it.** Claude does it after your yes, Claude prepares it for you to finish, or only you can do it and Claude gives you the steps. A payment, a sign-in, or a password is always yours.
- **After you answer,** the session confirms what it recorded, what can go on now, and what is left for you.
- **A long phase reports every 30 minutes** in the conversation and on the page: how far it is, how long it has run compared with the plan, and that nothing is needed from you. If nothing has moved, it says that too.
- **Notifications stay rare.** You get one when something needs you, when an automatic run ends, when a release waits for your yes, and once when a phase takes much longer than planned. To change this, say for example “always notify me every hour” or “never send updates”.

### Commits, pushes, tests, and the release

- **One branch per plan.** The branch that is live changes only in the last phase or in a small fix, each time after your yes.
- **One push per phase,** after the phase passed its check. So the automatic tests on GitHub (CI) and the previews of your host run once per phase, and not for every note in the record.
- **A failed test run is repaired first,** before the next phase builds on it. When a project runs its tests twice for every push, the plan offers to change that.
- **The question before the release** says what goes live, how it is undone, and what cannot be undone. You are asked once: when you say yes to that full question and nothing but the record changes before the release, the same yes counts. Your yes also covers undoing it at once when the check of the live product fails. If you prefer to be asked first, say so.
- **Each phase can be taken back alone,** also after the release, because the branch is merged as a whole and never squashed.

### Several rounds

A published plan can go on with a new round: `/phase-flow review` or `/phase-flow request`. The page shows all rounds, and each one has its own branch and its own release.

### Problems found on the way

A session often notices something that is not part of its phase. A serious problem, or one the plan itself caused, is brought to you at once. A small, older one is kept for the next round, so your plan does not grow while it runs. You find these under Findings, marked “Later”, and can approve one sooner.

## 7. When something goes wrong

Most problems have one fix: open a new conversation, run `/phase-flow status`, and follow what it says.

| What you see | What it means | What to do |
| --- | --- | --- |
| `phase-flow` is missing from `/skills` | The skill did not load in this conversation | Reload the window or reinstall with the update script. Until it loads, use “Copy full prompt” on the phase |
| A session says the command is not installed | The same, noticed too late | Let it finish. Then run `/phase-flow status` in a new conversation to bring the page up to date |
| A phase shows “in progress” and nothing is running | The last session ended early | Run the phase again. The session continues from the last checkpoint |
| The page says “No news for” a phase | It has been silent for two hours | Run `/phase-flow status` |
| A phase is “blocked” | The session needs an answer from you | Answer on the page or in a new session, then run the phase again |
| A phase is “partial” | Some done-when items are not met, and the report says why | Read the report, decide, and run the phase again |
| The session lists files with uncommitted changes | The folder holds work that is not saved in git | Choose one of the three options it offers. It never discards them |
| The page is behind the files | A session could not update the page | Run `/phase-flow status` |
| A session did work outside its phase | The rule “only this phase” was ignored | Tell it to undo that work and write a finding instead |

When a session ignores a rule, the fix belongs in the skill, not in a longer prompt. Section 9 lists which file to edit.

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
| The areas offered in a review, and its helpers | `references/review.md` |
| How requests are written up | `references/request.md` |
| Branch names, pushes, CI, and merges | `references/git.md` |
| Commit rules and the closing report | `SKILL.md` |
| What happens once per project: public repositories, a separate folder, no git | `references/git-setup.md` |
| How a phase starts, works, and ends | `references/run.md`, and the prompts in `scripts/build.mjs` |
| How the owner's answers and the page are handled | `references/page.md` |
| What happens at the release | `references/publish.md` |
| Which model and effort each kind of work gets | `references/models-and-effort.md` |
| How phases are cut, where tests go, and how a plan is checked | `references/plan.md` |
| What automatic mode may do | `references/auto.md` |
| How helpers work, and how hard their work is checked | `references/helpers.md`, and the prompts in `scripts/build.mjs` |
| Updates during long phases, and help with an open item | `references/messages.md` |
| What counts as a small fix | `references/fix.md` |
| The look of the tracker page | `assets/page/index.html` |
| A field in the record | The template, `scripts/lib.mjs`, `scripts/record.mjs`, and `scripts/check.mjs`, together, and then the example |

Each rule has one home: change it there, and update the test case in `evals/` that describes it. After any change, run `node tests/selftest.mjs` and `node tests/worktest.mjs` in the repository folder. Both must still pass. Then raise the version in `SKILL.md`, in the `skill:` line of the record files under `assets/`, and at the top of this guide, and add a line to `CHANGELOG.md`.

### What not to share by accident

- **A plan folder** holds the findings of a real review, which can include security problems. Share the skill, not your plans. In a public repository the skill asks first whether to keep the folder on your computer only.
- **A tracker page** is private until you share it. Check what it shows before you do.
- **The example inside the skill** is invented sample data and is safe to pass on.

## 10. Reference

### Files the skill keeps in a project

| Path | Holds |
| --- | --- |
| `docs/plans/<plan>/findings.md` | The scope, what was checked and not run, what to keep, the baseline, and every finding, idea, and request with your decision |
| `docs/plans/<plan>/plan.md` | The current state, repository facts, rules, phases, coverage, decisions, questions, your tasks, your checks, and your messages |
| `docs/plans/<plan>/log.md` | One dated and timed line per event |
| `docs/plans/<plan>/answers.json` | Which of your answers on the page are already in the record |
| `docs/plans/<plan>/reports/` | The long lists that belong to the report of a phase |
| `docs/plans/<plan>/pictures/` | Before and after pictures of visible changes |
| `docs/plans/<plan>/checks/` | Helper scripts the test phases wrote, kept for reuse |
| `docs/plans/.tools/` | A copy of the skill’s scripts, so a session without the skill can still work on the plan and update the page |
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
