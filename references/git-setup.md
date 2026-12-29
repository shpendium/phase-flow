# Setting up in a repository

Needed once per project: by a review, a request, or a plan that creates the plan folder.

## What the product deploys

The record holds findings in full, also security problems. Before creating the plan folder, find out what is deployed: the folder the host publishes, and how the build fills it.

- **`docs/plans/` would be published:** do not ask. Write it as the first finding, rated major, with keeping `docs/plans/` out of the build as its fix, planned in the first phase. Repeat the warning in every report until it is fixed.
- **The owner uploads by hand and nothing says which files:** say in the report, in one line, that `docs/` must not be uploaded. Write no finding.

## A public repository

Check with `gh repo view --json visibility`. When the remote is public or this cannot be found out, a security problem in the plan would be public before it is fixed. Say so in the opening batch, before anything is committed, and ask where the record should live:

1. **On this computer only.** Create `docs/plans/.gitignore` with the single line `*` before any other file, and confirm with `git status` that git does not see the folder. Skip every step that commits or pushes the record, and say in the reports that it is not backed up. Recommended whenever security, privacy, or go-live readiness is in the scope.
2. **In the repository,** like everything else. Fine for a plan that holds nothing sensitive.

Write the answer under Record in "Repository facts", and until `plan.md` exists into `log.md`. Either way, the rule of `git.md` on commit messages holds. When a critical security finding comes up while the record is public, keep its details out, tell the owner in the session, and ask again.

## The separate working folder

Only for uncommitted changes that stay where they are. After `git fetch`: `git worktree add ../<repo-name>-<plan-slug> -b plan/<slug> origin/<base>`. Every session then works only there; its absolute path is `workdir` in `plan.md`. The original folder is never switched, staged, committed, or edited. A record that is kept on this computer only lives in this folder alone, so it is copied back before the folder goes (`git.md`, "Cleanup after publishing").

## No git

Ask once whether to start using git, and recommend yes: without it, phases cannot be undone or resumed safely. On yes: `git init`, a `.gitignore` that fits the stack, and the current state as the first commit on the base branch, before the plan branch. On no: each report lists the files it changed, and an interrupted phase can only be started again.

## CI that runs twice

Look at the workflow files once. When one starts on every push and on pull requests as well, each push to a branch with an open pull request runs everything twice. When runs of an older push are not cancelled, they go on for nothing. Say so in the opening batch of the plan, with the numbers from `gh run list`, and offer the change; it is a change to the project, so it is planned only with the owner's yes, as a finding in the first phase:

```yaml
on:
  push:
    branches: [main]
  pull_request:
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}
```

With this, a branch is tested only through its pull request, so the plan needs the draft pull request. Leave a workflow that deploys or that others rely on as it is, and ask.

## Existing records and ignored files

- One pointer line in `CLAUDE.md`, if there is one: "Phased plans live in `docs/plans/`; run `/phase-flow status` to see where one stands." Copy nothing into older progress or decisions files.
- `docs/plans/.tools/` is the plan's own copy of the scripts, refreshed by every build. Commit it with the record.
- Add `.phase-flow/` to `.gitignore`: it holds the built page for a few seconds.

## Platform rules

Write those that apply under Platform in "Repository facts", so every phase follows them.

- **Windows:** keep LF line endings where files have them; no `sed -i`; quote every path; in Git Bash, put `MSYS_NO_PATHCONV=1` before a command that passes a path starting with `/`; keep browser test profiles out of folders a cloud drive syncs.
- **All systems:** stop only processes this session started; run long commands in the background; pick a free port instead of assuming one.
