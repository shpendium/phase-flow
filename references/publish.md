# Publish mode

The publish phase is the last phase of every plan. It starts and ends as `run.md` says, with the additions below. Nothing reaches users before it.

## Before starting

Stop and report, without changing anything, unless all of these are true:

- Every other phase is completed and every gate is done.
- Every approved item is "fixed" or "verified", or the record explains why not.
- No open Q- question affects what is released, and the owner tasks needed before this phase are done.
- Every owner check is approved. One marked "change" is handled first: by this session when it is small and inside what the plan touched, otherwise by a new phase.

## The work, in order

1. **Bring the branch up to date** by merging the base branch into it. Show the owner any conflict that is not mechanical; never favor a side blindly.
2. **Run everything once:** the full test suite, in the background if it is long, and the build. With no tests, go through every phase's "Done when" list by hand at phone and desktop width.
3. **Fix only what this plan broke,** one commit per fix. A failure that is on the base branch too is a finding for a later round.
4. **Check coverage.** Every approved item is verified or explained; set the verified ones to "verified".
5. **Ask the owner, in plain words, for the yes to release:** which branch merges into which, what deploys as a result, whether it can be undone, and that the merged plan branch and its separate folder, if any, are deleted once the release is live and checked. The owner can say yes and keep the branch. A yes given earlier in the plan does not count.
6. **Release** as "Repository facts" describes: mark the pull request ready and merge it, or merge locally and push, or build and hand over for a manual upload. Never force-push. With no remote and no deploy path, the release is the merge into the base branch, and the owner deploys.
7. **Check the live product** once the deploy has finished: the pages and flows this plan touched. Record what was seen. If it cannot be reached from the session, say so and move the check to the by-hand list.
8. **Write the by-hand list:** H- items for what the owner should look at on the live product, each with what to open and what to expect.

## Closing the plan

1. `record.mjs … set plan status published` and `… set findings status closed`. Rewrite "Now" as a closing summary: what was delivered, deferred, and left for a later round.
2. End the phase as `run.md` says, so the page shows the final state.
3. Clean up as `git.md` says; the yes to the release covered it, unless the owner keeps the branch.
4. Name the findings kept for the next round in one list, with the command that starts it: `/phase-flow review` or `/phase-flow request`.

This closing record is written after the release, so the base branch does not have it yet. Where the host can skip a deploy for a commit, merge it that way; otherwise merge it as a record-only change and tell the owner that it redeploys with nothing visible changed. Never leave it only on a branch that is about to be deleted.

## If the owner says no

Leave everything as it is: the branch pushed, the pull request open. Set the phase to "partial", write what is ready and what the owner is waiting for, and stop.
