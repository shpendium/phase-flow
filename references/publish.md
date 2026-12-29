# Publish mode

The publish phase is the last phase of every round. It starts and ends as `run.md` says, with the additions below. Nothing reaches users before it.

## Before starting

Stop and report, without changing anything, unless all of these are true:

- Every other phase is completed and every gate is done.
- Every approved item is "fixed" or "verified", or the record explains why not.
- No open Q- question affects what is released, and the owner tasks needed before this phase are done.
- Every owner check is approved. One marked "change" is handled first: by this session when it is small and inside what the plan touched, otherwise by a new phase.

## The work, in order

1. **Bring the branch up to date** by merging the base branch into it. Show the owner any conflict that is not mechanical; never favor a side blindly.
2. **Run everything once,** on the commit that will be released. Push the branch. What CI covers is read from its result for that commit; run here only what CI does not, in the background if it is long, and the build. With no tests, go through every phase's "Done when" list by hand at phone and desktop width.
3. **When no test phase came before,** because the plan is small, prove each approved item here as a test phase would: its "Done when" list, and a check that fails without the change where the project has tests.
4. **Fix only what this plan broke,** one commit per fix, and run what it touched again. A failure that is on the base branch too is a finding for a later round.
5. **Check coverage.** Every approved item is verified or explained; set the verified ones to "verified".
6. **Prepare the way back.** Write down the commit the base branch is on now, and how the release is undone here: the host's own rollback when it has one, otherwise `git revert -m 1 <merge commit>` and a push. Name what cannot be undone, such as a data migration or a sent message.
7. **Write the report and the by-hand list now,** as far as they are known: `record.mjs … add H "what to open and what to expect"` for each thing the owner should look at on the live product. Little is then left to record after the release.
8. **Ask the owner, in plain words, for the yes to release:** which branch merges into which, what deploys as a result, how it is undone and what cannot be, that it is undone at once if the live check fails, and that the merged plan branch and its separate folder, if any, are deleted once the release is live and checked. The owner can say yes and change any part, for example "do not undo without asking". A yes given earlier in the plan does not count, with one exception: the owner gave it in this conversation, as the answer to a question that already said all of this, and since then only the record has changed and the base branch has not moved. Then go on without asking twice, and say that you use that yes. "Release when everything is done", or a yes that the record only reports, is not such an answer.
9. **Release** as `git.md` says under "Merging into the base branch": mark the pull request ready and merge it, or merge locally and push, or build and hand over for a manual upload. **Then see that the merge took place,** in a command of its own, before anything waits for the deploy: `gh pr view <number> --json state,mergeCommit` says MERGED, and after `git fetch` the base branch names that commit. When it failed, for example because the connection broke, nothing will deploy: look at the state of the pull request and of the base branch, and try again only when neither has changed. With no remote and no deploy path, the release is the merge into the base branch, and the owner deploys.
10. **Check the live product** once the deploy has finished; see that it did, from the host or the CI run of the merge, and do not guess from the clock. Look at the pages and flows this plan touched, and record what was seen. If it cannot be reached from the session, say so and move the check to the by-hand list.

## If the live check fails

Something visitors need is broken, or data is at risk:

1. Tell the owner at once (`questions.md`, "Calling the owner back").
2. Undo the release the way that was agreed in the yes, and check that the old state is live again. When the owner kept that decision, or part of it cannot be undone, ask first and say what waiting means.
3. Set the phase to "partial" with what was seen, and write a finding. Repair it on the plan's branch. After a `git revert` of the merge, the next release first reverts that revert; otherwise git leaves the old changes out.

A small flaw that harms nobody is a finding. The release stays.

## Closing the plan

1. End the phase as `run.md` says, still on the plan's branch, with `save "Plan: closed [skip ci]"` and no `--push`. `finish P14 completed` closes the plan: it becomes "published" and the findings "closed". `--now` is a closing summary: what was delivered, deferred, and left for a later round.
2. **Bring this last commit to the base branch without a second deploy:** `git fetch`, then `git merge --no-ff origin/<base> -m "Plan: closed [skip ci]"` on the plan's branch. `git diff --stat origin/<base>..HEAD` must show files of the record only. Then `git push origin HEAD:<base>`; the yes to the release covers it. GitHub Actions and Netlify skip a push whose newest commit says `[skip ci]`; for another host, look up its way, and where there is none, tell the owner that it redeploys with nothing visible changed. Without a remote, merge the branch into the base branch once more. A protected base branch needs a small pull request. Never leave this commit only on a branch that is about to be deleted. A record on this computer only is not committed.
3. Clean up as `git.md` says.
4. Name the findings kept for the next round in one list, with the command that starts it: `/phase-flow review` or `/phase-flow request`.

## If the owner says no

Leave everything as it is: the branch pushed, the pull request open. Set the phase to "partial", write what is ready and what the owner is waiting for, and stop.
