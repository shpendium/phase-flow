# Resuming an interrupted phase

A phase is "in progress" only while a session works on it. Finding one at the start of a session means the last one ended early: a closed laptop, a usage limit, a crash.

**Status mode** reports it and changes nothing. **Run mode** first looks at the time of the phase's last log line and `live` report. Less than two hours old: ask whether another session is still working on this phase, and go on only on a clear no, because two sessions on one phase damage each other's work. Older: say since when it has been silent, and go on.

## What to read

The phase's brief (`brief.mjs … P03`): its base commit, the "Done when" list with what is ticked, and its last log lines. Then git: the branch, `git status`, and the commits since the base commit.

## What to do

- **Nothing changed since the base commit:** run the phase from the top.
- **Commits, and a clean folder:** compare the commits with the checkpoint lines, tick what they prove, run the quick check, and go on from the first item not met. Do not redo committed work.
- **Uncommitted changes:** never discard them. Show the files and ask, with a recommendation:
  1. Keep them and go on, when they fall inside the scope and the quick check passes. Usually recommended.
  2. Set them aside and restart the unfinished item: save them as `resume-P03.patch` in the plan folder, restore the files to the last commit, and go on. For changes that are half-made or fail the quick check.
  3. Stop, when they are outside the scope: they may belong to other work.
- **The log shows a push or a deploy with no result:** check the remote. Never repeat a step that may already have happened.

Then `record.mjs … resume P03 "what was found and chosen" --page`, publish the page, and go on as `run.md` says. It keeps the base commit and the start date. Name the resume date in the report. The phase goes on and ends under the normal rules.

## States that look similar

- **Blocked:** stopped on purpose. Look for the owner's answer under Decisions and on the page, and go on only when it is there.
- **Partial:** ended on purpose with items unmet and the reason given. The next run goes on from the first unmet item.
- **A gate that waits:** nothing to resume. Status reminds the owner what is waiting and where to answer.
