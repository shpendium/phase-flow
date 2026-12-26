# Messages to the owner

The owner should never have to ask "what do I do now?", "what does this hold up?", or "can you do that for me?". The closing report and how an open item is written are in `SKILL.md`, "Step 4".

## What Claude can do for the owner

Decide which kind a task is before asking, and write it into its "Claude can" field:

- **Do it, after a yes.** Only the permission is missing. Say exactly what would change, and ask.
- **Prepare it.** Claude writes the text, setting, or command, ready to copy, and the owner uses it.
- **Guide only.** A payment, a sign-in, a contract, or the owner's own judgment. Give the steps in order: what to open, what to choose, how to see that it worked. Look them up when they may have changed. Never ask for a password, code, or key.

What Claude may do without asking is not a task for the owner: do it. Offer nothing that a rule forbids, this session cannot do, or lies outside the plan. An offer is not a permission.

**When the owner asks for help with one item:** say what it is about, what each answer leads to, what is recommended, and what it blocks. Then do what "Claude can" says. Change nothing but the record, except where the item itself is a change the owner has now said yes to. When another session is running a phase, prepare it and wait.

## In the middle of a phase

At most ten lines: what happened; what is needed, or "Nothing is needed from you"; what waits for it and what goes on meanwhile; what to reply.

**Between the phases of an automatic run,** always three things: how the phase ended, what was added to the owner's list and when it is needed, or that nothing is needed, and what starts now. "P04 passed its check. One thing to look at before the release: the darker footer (K-002). Nothing is needed now. P05 starts."

## After an answer

What was recorded, with its ID; what can go on now; what still waits, or "Nothing else is needed from you"; and the next step.

## While a long phase runs

**Every 30 minutes** of a running phase, unless the preferences name another time or none:

> **P09 is still running. Nothing is needed from you.** 14:30, 1 h 10 min so far, planned 1 h 30 min. 3 of 5 done; the last was the story map in Session 4. Now: the exercise in 4.16. The next update comes at about 15:00.

- **Only what was seen,** in one short call: the clock, the ticked items, the last log lines, new commits, `git status`. Never "all is well" from an impression.
- **Nothing moved:** say so, with the last sign and its time. After the second time in a row, look whether the work still runs. A helper that ended is handled as `helpers.md` says; one that runs is left alone, because a long test shows nothing for a while.
- **On the page too:** the same sentence as the document `live/<phase>-now` (`page.md`). No log line, no file changed.
- **Past one and a half times the expected time:** say so, and notify the owner once (`questions.md`).

**By hand:** at the end of a step, read the clock and write the update when it is due; copy new answers from the page with it. Run commands of many minutes in the background. **Automatic:** together with the helper, start a background command that only waits (`sleep 1800`); when it ends, look, write, and start the next. Stop it when the helper reports. Where nothing can run in the background, say in the opening batch that there will be no updates.

At the start of a phase expected to take over 30 minutes, say in one line that updates will come and that the owner can leave.
