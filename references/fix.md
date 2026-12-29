# Fix mode

`/phase-flow fix <what>` is the short route for one small change: one branch, the change, a check, the owner's yes, and one line in the record. No findings, plan, or tracker page.

## What counts as small

All of these are true:

- It is one change, and what the owner wants is clear.
- It touches a handful of files at most and can be taken back by reverting it.
- It touches none of these: sign-in, permissions, payments, personal data, stored data or its structure, dependencies, or what deploys the product.
- It repairs or adjusts something that exists. A new feature is a request.

When one is not true, say which in one line, change nothing, and offer `/phase-flow request` with the owner's words already written up. When it turns out during the work, for example because the cause lies elsewhere, stop, say what was found, and offer the same. Never stretch a fix to fit. Several small changes are done together when they belong together; otherwise offer a request.

## The steps

1. **Look first** (`git.md`): uncommitted changes, the base branch, what deploys, and whether the repository is public. The branch is `fix/<slug>`, cut from the up-to-date base branch, never from a plan branch. When the project's folder is on a plan's branch, or another session is running a phase, work in a folder beside the project, `git worktree add ../<repo-name>-fix-<slug> -b fix/<slug> <base>`, and leave the project's folder as it is. Never use a temporary folder: a cleanup could take the work with it. Install the dependencies there if the quick check needs them.
2. **Ask only what is unclear** about the result. Most fixes need no question.
3. **See the problem before changing it.** Reproduce a bug. If it cannot be reproduced, say so and change nothing.
4. **Make the change** and nothing beside it. Where the project has tests for that area, add one that fails without the change, and run that area's tests. Run the quick check. Something else that looks wrong is named in the report and left alone.
5. **Have it checked** by a verifier (`helpers.md`): light for wording and styling, standard for everything else.
6. **Write one line** at the end of `docs/plans/fixes.md`, newest last, and commit it with the change: `- 2026-12-24 · {what was wrong and what is true now} · Undo: revert "{commit message}"`. A missing file starts with the heading `# Small fixes`. When this is the first file in `docs/plans/`, read "What the product deploys" and "A public repository" in `git-setup.md` first. When git ignores `docs/plans/`, because the record is kept on this computer only, write the line into the file in the project's main folder, do not commit it, and never force it in.
7. **Ask for the yes to release.** Show the change before and after, the files, what goes live, how to undo it, that it is undone at once if the live check fails, and that the branch and the separate folder are then deleted. Nothing is merged or deployed without a clear yes.
8. **Release and look at it live,** as the steps "Release" and "Check the live product" of `publish.md` say, with the CI rules of `git.md`. When it fails there, follow "If the live check fails" in `publish.md`. Then delete the branch and the folder.

On a no, leave the branch as it is and say how to release or drop it later.

## With a plan in progress

A fix is not part of the plan and changes nothing in its record. When it changes a file that a phase to come also works on, say so in the report: the plan branch picks it up in its publish phase, when the base branch is merged in.
