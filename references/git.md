# Repository, branches, pushes, CI, and merges

The commit rules are in `SKILL.md`, "Standing rules". `references/git-setup.md` holds what is needed once per project: what deploys, a public repository, a folder without git, the separate working folder, CI that runs twice, and the rules of the platform.

## What to look at first

One call, before any question: is this a git repository (if not, `git-setup.md`); the remote, and whether `gh` works; the base branch, the one that deploys; the current branch; `git status`; the operating system; and the records it keeps, such as `CLAUDE.md` and earlier plan folders. When a plan exists, its "Repository facts" answer most of this.

## Uncommitted changes

When `git status` shows changes this plan did not make, stop before touching anything. Show the files and ask in the opening batch:

1. **Work in a separate folder** (`git-setup.md`) and leave these changes alone. Recommended whenever they look unfinished or unrelated.
2. **Commit them first,** if the owner says they are finished. The owner names the message; the commit goes on their current branch, not the plan branch.
3. **Continue here,** if the owner says they belong to this work: `record.mjs … start P03 --allow "what the owner said"`.

Never stash, reset, or overwrite them.

## Branches

One branch per plan, `plan/<slug>`, cut from the up-to-date base branch when the review starts. The record and every phase are committed there. A later round of the same plan has a new branch, `plan/<slug>-round-2`, cut from the base branch after the earlier round was released; its name goes into `branch` in both files. A small fix has its own branch (`fix.md`).

**The base branch is changed in two places only:** the publish phase and a small fix, each after the owner's yes (`publish.md`, step 8; `fix.md`). Nothing else commits to it, merges into it, or pushes it.

## The record in git

`record.mjs … save "Plan: P03 completed"` commits it, apart from the product. Two commits per phase are enough: when it starts and when it ends. Answers and ticks in between go with the next one.

## Pushes and the pull request

- **One push per phase:** at its end by hand; in an automatic run by the main session, after the phase passed its check. Every push can start CI and a preview build, so a tick, an answer, or a corrected sentence is never pushed alone.
- **At the end of every session** nothing is left unpushed when there is a remote.
- **With GitHub and a working `gh`:** one draft pull request when the plan is written, if the owner agreed, titled like the plan and linking the tracker page. The publish phase marks it ready.
- **Without a remote:** say in each report that nothing is backed up outside this computer.

## CI

Find out once what runs on a push or a pull request, how long it takes, which tests it covers, and how to read its result, and write it into "Repository facts".

- **Before a phase starts,** look at the last result (`run.md`, "Starting"). Red is repaired before new work is built on it.
- **After its push,** a build phase does not wait. A test phase and the publish phase do, as `run.md` says under "Ending".
- **What CI runs is not run here a second time** in the publish phase, when the result for the same commit can be read.
- A failure that also occurs on the base branch is a finding. A test that fails once and passes unchanged is named in the report, not hidden by running it again.
- Never merge while CI for the head commit is failing or running.
- Never write `[skip ci]` into a commit while the plan runs: it would also skip the product changes pushed with it. Only the closing record carries it (`publish.md`).

## Merging into the base branch

- **Always a merge commit,** never squash or rebase: the record names the commits of each phase, and each phase can still be taken back alone. `gh pr merge <number> --merge --match-head-commit <commit that was tested>`, or without a pull request `git merge --no-ff <branch>` and a push. When the repository allows only squash merges, say so in the question to the owner: the release can then only be taken back as a whole.
- **Exactly what was tested.** When the base branch moved after the last test run, bring it in and test again.
- Where the base branch is protected, follow its rules. Never go around them, also not with the owner's own rights.

## Deploys

Nothing deploys before the publish phase, except a small fix with the owner's yes. Where merging deploys, that merge happens once. A test phase may use a preview deploy the host makes by itself.

## Cleanup after publishing

Once the release is live and checked, and `git branch --merged <base>` names the plan's branch:

1. **When the record is on this computer only and the plan has a separate folder,** that folder holds the only copy. First run `record.mjs <plan folder> keep <main folder>`. It copies the record to the main folder and compares every file. Go on only when it says so.
2. Look at `git status --ignored` in the separate folder. `git worktree remove` deletes ignored files without a word. Ask about anything that cannot be made again, such as an `.env` file.
3. `git worktree remove` the separate folder. In the folder that stays, bring the base branch up to date: `git switch <base>` and `git merge --ff-only origin/<base>`.
4. Delete the merged branch **on the remote first,** then here: `git push origin --delete <branch>`, `git fetch --prune`, `git branch -d <branch>`. The other way round git refuses, because the remote copy lacks the closing record. A branch the platform has already deleted needs only the last two. Never use `-D`.

Leave folder and branch when the release was declined, the live check failed, or the owner wants to keep them.
