# Repository, branches, commits, and CI

`references/git-setup.md` holds what is needed once per project: what deploys, a public repository, a folder without git, the separate working folder, and the rules of the platform.

## What to look at first

One call, before any question: is this a git repository (if not, `git-setup.md`); the remote, and whether `gh` works; the base branch, the one that deploys; the current branch; `git status`; the operating system; and the records it keeps, such as `CLAUDE.md` and earlier plan folders. When a plan exists, its "Repository facts" answer most of this.

**Before a phase:** the folder is the plan's `workdir`, the branch is the plan's, and nothing is uncommitted.

## Uncommitted changes

When `git status` shows changes this plan did not make, stop before touching anything. Show the files and ask in the opening batch:

1. **Work in a separate folder** (`git-setup.md`) and leave these changes alone. Recommended whenever they look unfinished or unrelated.
2. **Commit them first,** if the owner says they are finished. The owner names the message; the commit goes on their current branch, not the plan branch.
3. **Continue here,** if the owner says they belong to this work.

Never stash, reset, or overwrite them.

## Branch and commits

- One branch per plan, `plan/<slug>`, cut from the up-to-date base branch when the review starts. The record and every phase are committed there. Nothing is committed to the base branch before the publish phase. A small fix has its own branch (`fix.md`).
- Small commits, one per finished piece, in the repository's message style. Generated files go with the change that produced them. The record is committed separately, for example "Plan: P03 completed".
- Stage files by name. Never `git add .` or a whole folder.
- Never commit secrets or `.env` files, and never read them into the conversation.
- In a public repository, no commit message, branch name, or pull request describes a security problem that is not yet released: "Tighten the sign-in check", not how to get past it.

## Pushes and the pull request

- With a remote: push the plan branch at the end of each session. Never push to the base branch, never force-push.
- With GitHub and a working `gh`: one draft pull request when the plan is written, if the owner agreed, titled like the plan and linking the tracker page. Later phases only push. The publish phase marks it ready.
- Without a remote: commit locally, and say in each report that nothing is backed up outside this computer.

## CI

Find out once what runs on a push or a pull request, how long it takes, and how to read its result (`gh run list`, `gh run watch`), and write it into "Repository facts".

- A build phase pushes and does not wait.
- A test phase and the publish phase wait for the result of their last push. A failure the plan caused is their work; one that also occurs on the base branch is a finding.
- Never merge while CI for the head commit is failing or running.

## Deploys

Nothing deploys before the publish phase. Where merging deploys, that merge happens once, there, after the owner's yes. A test phase may use a preview deploy the host makes by itself.

## Cleanup after publishing

Once the release is live and checked, and every commit of the branch is in the base branch: `git worktree remove` the separate folder, and delete the merged plan branch here and on the remote. Leave both when the release was declined or the owner wants to keep them.
