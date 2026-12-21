# Publish mode

The publish phase is the last phase of every plan. It is run like any phase (`references/run.md` holds the start and end steps) with the additions below. Nothing reaches users before this phase.

## Before starting

Stop and report, without changing anything, if any of these is not true:

- Every other phase is completed, and every gate is done.
- Every approved item is "fixed" or "verified", or the record explains why not.
- No Q- question is open that affects what is released.
- Owner tasks marked as needed before this phase are done.
- Every owner check is approved. A check marked "change" is handled first, by this session when the change is small and inside what the plan touched, and otherwise by a new phase.

## The work, in order

1. **Bring the branch up to date** with the base branch, by merging the base into the plan branch. Resolve conflicts in favor of neither side blindly: show the owner any conflict that is not mechanical.
2. **Run everything once.** The full test suite, in the background if it is long, and the build. For a project with no tests, go through every phase's "Done when" list by hand at phone and desktop width.
3. **Fix only what this plan broke,** one commit per fix. A failure that exists on the base branch too is a finding for a later round.
4. **Check coverage.** Every approved item is verified or explained. Set verified items to "verified".
5. **Ask the owner, in plain words, for the yes to release.** State exactly what will happen: which branch merges into which, what deploys as a result, and whether it can be undone. Wait for a clear yes. A yes given earlier in the plan does not count.
6. **Release** the way "Repository facts" describes: mark the pull request ready and merge it, or merge locally and push, or build and hand over for a manual upload. Never force-push. Where the project has no remote and no deploy path, the release is the merge into the base branch, and the owner deploys.
7. **Check the live product** once the deploy has finished: the pages and flows this plan touched. Record what was seen. If the deploy cannot be reached from the session, say so and move the check to the by-hand list.
8. **Write the by-hand list:** H- items for what the owner should look at on the live product, each saying what to open and what to expect.

## Closing the plan

The closing record is written after the release, so it is a commit the base branch does not have yet. Handle it in one of two ways and say which: where the host has a way to skip a deploy for a commit, merge the closing commit with it; otherwise merge it as a record-only change and tell the owner that it redeploys with nothing visible changed. Never leave the closing record only on a branch that is about to be deleted.

1. Set `status: published` in `plan.md` and `status: closed` in `findings.md`. Rewrite "Now" as a closing summary: what was delivered, what was deferred, and what was left for a later round.
2. End the phase as `references/run.md` says, so the page shows the final state.
3. Offer the cleanup from `references/git.md`: remove the separate working folder and delete the merged branch. Do it only on the owner's yes.
4. Ask one last question: "What should change in the phase-flow skill after this plan?" Write the answer as the last line of `log.md`, so the skill can be improved from it.

## If the owner says no to the release

Leave everything as it is: the branch pushed, the pull request open. Set the phase to "partial", write what is ready and what the owner is waiting for, and stop.
