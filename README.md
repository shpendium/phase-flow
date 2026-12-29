# phase-flow

[![Check](https://github.com/shpendium/phase-flow/actions/workflows/check.yml/badge.svg)](https://github.com/shpendium/phase-flow/actions/workflows/check.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A skill for [Claude Code](https://claude.com/claude-code) that takes a website or app from a review, or from a list of features you want, to a tested release. It works in short phases, keeps a written record inside your project, and shows progress on a tracker page.

You direct the work. The skill finds or writes up the items, you approve or reject each one, it plans the approved items as phases, each phase runs in a fresh session, and nothing goes live without your yes.

![The tracker page, shown with the sample data that ships with the skill](docs/tracker.png)

## Contents

- [What you get](#what-you-get)
- [How the work flows](#how-the-work-flows)
- [What you need](#what-you-need)
- [Install](#install)
- [Update](#update)
- [First use](#first-use)
- [Commands](#commands)
- [What the skill adds to your project](#what-the-skill-adds-to-your-project)
- [What is in this repository](#what-is-in-this-repository)
- [Changing the skill](#changing-the-skill)
- [License](#license)

## What you get

- **A review you can act on.** Findings with a severity, the evidence, and a recommendation, written for the person who decides and not only for the person who builds.
- **A plan cut into phases.** Each phase has a scope, a done-when list, a model and effort level, an expected time, and a way to undo it.
- **A record in your repository.** Three markdown files hold the findings, the plan, and the log. They are the truth; everything else is built from them.
- **A tracker page.** It shows where the plan stands, what is waiting for you, and the exact line to start the next session. You answer on the page, and every session picks your answers up by itself.
- **Few interruptions.** The skill asks about your product, not about its own process. In an automatic run, a phase that needs you is set aside while the others go on, and small problems found on the way wait for the next round.
- **Work that is checked by someone else.** In an automatic run, a second helper that did not write the code checks every phase, and looks harder where sign-in, money, or data is touched. Plans and serious findings get a second look too.
- **Times you can plan with.** Expected times come from how long finished phases in your project really took.
- **Careful with tokens.** A session reads only the part of the plan its phase needs, long output stays in files, and one command keeps the record up to date.
- **Testing where it belongs.** Tests are planned as their own phases after the work they cover, with one full run before the release, in place of a full run after every phase.
- **A release that waits for you.** The last phase states what will go live and how to undo it, and then asks.

## How the work flows

1. **Start.** Type `/phase-flow` in the project. It says where things stand and asks what you want to do.
2. **Review or request.** A review reads the project in the scope you choose. A request takes the features you bring and writes each one up. Neither changes a product file.
3. **Decide.** On the tracker page, choose Approve, Defer, Reject, or Discuss for each item.
4. **Plan.** Approved items become phases.
5. **Run.** Each phase runs in a fresh conversation, by hand or automatically.
6. **Check.** Every change a visitor can see becomes a card on the page for you to confirm.
7. **Release.** The last phase tests everything once and waits for your yes.

The full description is in the [guide](docs/guide.md).

## What you need

- **Claude Code**, in a terminal or in the VS Code extension.
- **Node 18 or later**, for the scripts that check the record and build the page.
- **A project folder.** Git is recommended; the skill also works without it.

## Install

Choose one of three ways, and only one, so that no session finds two copies.

### In your Claude account, with automatic updates

On claude.ai or in the Claude app, open **Customize**, then **Plugins**, and choose **Add marketplace**. Enter `shpendium/phase-flow`, turn on **Sync automatically**, and install phase-flow from the list. New versions then arrive by themselves, and the plugin is also available in Claude Code.

In Claude Code alone, without the account, one line does the same:

```
/plugin install phase-flow --marketplace shpendium/phase-flow
```

Installed this way, the command is `/phase-flow:phase-flow` instead of `/phase-flow`.

The two ways below put the skill into the `.claude/skills/phase-flow` folder inside your user folder. It is then available in every project on that computer.

### With Git

Updating is one command.

**Windows (PowerShell):**

```powershell
git clone https://github.com/shpendium/phase-flow "$HOME\.claude\skills\phase-flow"
```

**macOS or Linux:**

```bash
git clone https://github.com/shpendium/phase-flow ~/.claude/skills/phase-flow
```

If the folder already exists from an earlier install, delete it first.

### Without Git

1. Open the [latest release](https://github.com/shpendium/phase-flow/releases/latest) and download `phase-flow.skill` and `update-phase-flow.ps1` into your Downloads folder.
2. **Windows:** open PowerShell and run

   ```powershell
   powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\update-phase-flow.ps1"
   ```

3. **macOS or Linux:** open a terminal and run

   ```bash
   mkdir -p ~/.claude/skills && unzip -o ~/Downloads/phase-flow.skill -d ~/.claude/skills/
   ```

### Confirm it loaded

Restart Claude Code, open a new conversation, and type `/skills`. The list must include `phase-flow`.

In VS Code, press Ctrl+Shift+P, choose "Developer: Reload Window", and then open a new conversation. A conversation that was open before the install does not see the skill.

## Update

**From your Claude account:** nothing to do with **Sync automatically**; otherwise choose **Check for updates** on the marketplace.

**With Git:**

```bash
git -C ~/.claude/skills/phase-flow pull
```

On Windows PowerShell, use `git -C "$HOME\.claude\skills\phase-flow" pull`.

**Without Git:** download the new `phase-flow.skill` from the latest release and repeat the install step. On Windows the script checks the new version before it replaces the old one, and keeps that one in `.claude/phase-flow-previous`.

Update between plans and not in the middle of one, so that every phase of a plan runs on the same version. The version is written near the end of `SKILL.md`, and the changes of each version are in [CHANGELOG.md](CHANGELOG.md).

## First use

Open your project in Claude Code and type:

```
/phase-flow
```

It asks what you want to do. For a first run, choose a review. It asks which areas to look at, how deep to go, and what matters most in this round, each with a recommendation. Reply `ok` to accept them all, or by number to change one, for example `2: no`.

When the review ends you get a link to the tracker page. Decide on each item there, then start a new conversation and type `/phase-flow plan`.

## Commands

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

## What the skill adds to your project

| Path | What it is | Committed? |
| --- | --- | --- |
| `docs/plans/<date>-<name>/findings.md` | The findings, ideas, and requests, with your decisions | Yes |
| `docs/plans/<date>-<name>/plan.md` | The phases, the coverage table, and the decisions | Yes |
| `docs/plans/<date>-<name>/log.md` | What each session did, with times | Yes |
| `docs/plans/<date>-<name>/answers.json` | Which of your answers on the page are already in the record | Yes |
| `docs/plans/<date>-<name>/reports/` | Long lists that belong to the report of a phase | Yes |
| `docs/plans/<date>-<name>/pictures/` | Before and after pictures of visible changes, when a session took them | Yes |
| `docs/plans/fixes.md` | One line for each small fix made without a plan | Yes |
| `docs/plans/.tools/` | A copy of the scripts, for a session where the skill did not load | Yes |
| `.phase-flow/` | The built tracker page. It is deleted after each publish | No, it is added to `.gitignore` |

Two cautions:

- **A plan folder holds the findings of a real review, which can include security problems.** If your project's repository is public, the skill asks before the first commit whether to keep the plan folder on your computer only.
- **The tracker page is private until you share it.** Check what it shows before you do.

## What is in this repository

| Path | What it holds |
| --- | --- |
| `SKILL.md` | The entry file Claude Code reads: the modes, the steps, and the standing rules |
| `references/` | The detailed instructions for each mode, read only when that mode runs |
| `assets/templates/` | The empty record files |
| `assets/example/` | A complete worked record. The data is invented and is marked as a sample |
| `assets/page/index.html` | The tracker page template |
| `scripts/` | `check.mjs` validates a record, `record.mjs` changes it, `brief.mjs` prints the part one phase needs, `build.mjs` builds the page and the prompts of the helpers, `answers.mjs` tells which of your answers are new, `times.mjs` compares planned with real times, and `lib.mjs` reads the markdown |
| `evals/` | Written test cases that describe what the skill must do in a given situation |
| `tests/` | The automated self-test, the test in a git repository, and the browser test of the tracker page, described below |
| `docs/guide.md` | The full guide for day-to-day use |
| `update-phase-flow.ps1` | The Windows installer for the release file |

## Changing the skill

The guide lists [which file to edit for which change](docs/guide.md#what-to-change-and-where). After any change, run the self-test from the repository folder:

```bash
node tests/selftest.mjs
node tests/worktest.mjs
```

The first confirms that the example record passes the checker, that the checker still rejects broken records, that text in the record is read in full, that the page builds, and that the version is the same in every file. The second takes copies of the example through a git repository: starting, saving and pushing, a failed check, the release, and a second round.

After a change to the tracker page, also run the browser test. It needs Chrome or Edge, and nothing else:

```bash
node tests/pagetest.mjs
```

All of them run on GitHub for every push and pull request, on Linux and on Windows.

To publish a new version:

1. Raise the version in `SKILL.md`, in the `skill:` line of the four record files under `assets/`, and in the first paragraph of `docs/guide.md`, and add an entry to `CHANGELOG.md`: one line, with the details indented below it. The self-test fails if they differ.
2. Commit and push to `main`.
3. Tag the commit and push the tag:

   ```bash
   git tag v1.1
   git push origin v1.1
   ```

The tag starts a workflow that builds `phase-flow.skill` and publishes it as a release.

Problems and ideas are welcome as [issues](https://github.com/shpendium/phase-flow/issues).

## License

[MIT](LICENSE). You may use, change, and share the skill, provided the license text stays with it.
