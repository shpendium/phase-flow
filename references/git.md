# Repository, branches, commits, and deploys

## What to look at first

Before any question, find out:

1. Is this a git repository? If not, see "No git" below.
2. Is there a remote, and is it GitHub with a working `gh` command?
3. The base branch: the one that deploys, usually `main` or `master`.
4. The current branch, and `git status`.
5. The operating system and shell.
6. Records the repository already keeps: `CLAUDE.md`, a progress or decisions file, earlier plan folders.

## What the product deploys

The record holds findings in full, which can include security problems. Before creating the plan folder, work out what is deployed: the folder the host publishes, and how the build fills it. If `docs/plans/` would be published (the host serves the repository root, or the build copies every folder), say so in the opening batch and recommend excluding `docs/` from the build or the publish folder as the first change of the plan. Until that is fixed, write it as the first finding, rated major, and repeat the warning in every closing report.

## Uncommitted changes

If `git status` shows changes that this plan did not make, stop before touching anything. Show the changed files and ask, in the opening batch:

1. **Work in a separate folder** beside this one and leave these changes alone. Recommended whenever the changes look unfinished or unrelated.
2. **Commit them first,** if the owner says they are finished. The owner names the message; the commit goes on their current branch, not the plan branch.
3. **Continue here,** if the owner says the changes belong to this work.

Never stash, reset, or overwrite them.

## The separate working folder

Create it with `git worktree add ../<repo-name>-<plan-slug> -b plan/<slug> origin/<base>` after a `git fetch`. From then on every session works only in that folder; write its absolute path as `workdir` in `plan.md`. The original folder is never switched, staged, committed, or edited.

## The plan branch

One branch per plan, `plan/<slug>`, cut from the up-to-date base branch when the review starts. The record and every phase's work are committed there. Nothing is committed to the base branch before the publish phase.

## Commits

- Small commits, one per finished piece of work, in the repository's own message style.
- Stage files by name. Never `git add .` or a whole folder.
- Generated files go in the same commit as the change that produced them.
- The record is committed separately from product changes, with a message such as "Plan: P03 completed".
- Never commit secrets or `.env` files. Never read them into the conversation.

## Pushes and the pull request

- With a remote: push the plan branch at the end of each session. Never push to the base branch. Never force-push.
- With GitHub and a working `gh`: open one draft pull request when the plan is written, titled with the plan's title and linking the tracker page. Later phases only push to it. The publish phase marks it ready.
- Without a remote: commit locally and say in each report that nothing is backed up outside this computer.

## CI

Find out what runs automatically on a push or a pull request, how long it takes, and how its result is read (for GitHub, `gh run list` and `gh run watch`). Write it under "CI" in Repository facts.

- A build phase pushes and does not wait for CI.
- A test phase and the publish phase wait for the CI result of their last push and treat a failure as their own work when the plan caused it. A failure that also occurs on the base branch is a finding.
- Never merge while CI for the head commit is failing or still running.

## Deploys

Nothing deploys before the publish phase. Where merging to the base branch is what deploys, that merge happens once, in the publish phase, after the owner's yes. A preview deploy of the plan branch may be used by test phases when the host creates one automatically.

## No git

Ask once whether to start using git here, and recommend yes: without it, phases cannot be undone or resumed safely. On yes, run `git init`, add a `.gitignore` that fits the stack, and commit the current state as the baseline on the base branch before creating the plan branch. On no, work without commits: each phase's report lists the files it changed, and the resume procedure can only restart a phase, not continue it.

## Existing records and ignored files

- Add one pointer line to `CLAUDE.md` if the repository has one: "Phased plans live in `docs/plans/`; run `/phase-flow status` to see where one stands." Copy nothing into older progress or decisions files.
- `docs/plans/.tools/` holds the plan's own copy of the check and build scripts and the page template, refreshed by every build. Commit it with the record.
- Add `.phase-flow/` to `.gitignore`. It holds the built tracker page for a few seconds and is deleted after publishing.

## Platform rules

Write the rules that apply into "Repository facts" under Platform, so every phase follows them.

- **Windows:** keep LF line endings in files that have them; do not use `sed -i`; quote every path, since folders often contain spaces; in Git Bash, prefix a command that passes a path starting with `/` with `MSYS_NO_PATHCONV=1`; keep browser test profiles out of folders synced by a cloud drive.
- **All systems:** stop only the processes this session started; start long-running commands in the background and do not wait on a foreground timeout; pick a free port instead of assuming one.

## Cleanup after publishing

On the owner's yes: `git worktree remove` the separate folder, and delete the merged plan branch locally and on the remote. Leave both in place if the release was declined.
