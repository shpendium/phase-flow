# Messages to the owner

The owner should never have to ask "what do I do now?", "what does this hold up?", or "can you do that for me?". Write in plain words. An ID never stands alone: not "K-014 to K-024" but "the 11 changed texts (K-014 to K-024)".

## The closing report

Every mode ends with it. What the owner has to act on comes first and fits on one screen. Leave out empty parts, except the first two.

1. **Where it stands.** One or two sentences: "P20 is partly done, 8 of 9. It needs two answers from you."
2. **What I need from you.** Numbered, the item that holds up most first, each as "One open item" says. Or: "Nothing is needed from you."
3. **Can wait.** What is open and blocks nothing yet, grouped in one or two lines, with when it is needed: "The 20 changed texts to check, before the release (P14)."
4. **What waits, and what goes on.** Only when something is held up.
5. **How I can help.** Up to three offers that fit the items above and that this session may really do.
6. **Next step.** One thing. When an answer comes first, say what to reply and what happens then. Then the command that follows, with the model and effort, and whether it needs a new session.

Below a line, the details, short:

7. **Done.** One to three sentences, or one line per phase after an automatic run.
8. **Numbers.** Measured, never estimated.
9. **Chosen.** Every value chosen and not given, with the alternative.
10. **Deviations.** Every departure from this skill or the scope, with the reason. One the owner may want to undo is also named above.
11. **Check.** One line: `check.mjs` passed, review points kept and why, tracker page updated yes or no, and how many helpers ran for what.

When the message asks for an approval, its last paragraph is that question, naming each thing in plain words.

## One open item

Two to four lines: **what** is asked, with its ID, and where to do it; **the recommendation** and why, for a decision; **what it blocks**, from the record, where "Nothing, but …" is a valid answer; and **who can do it**, when it is more than an answer. An owner check blocks the release. With more than five items, list the five that hold up most and say where the others are.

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

**By hand:** at the end of a step, read the clock and write the update when it is due. Run commands of many minutes in the background. **Automatic:** together with the helper, start a background command that only waits (`sleep 1800`); when it ends, look, write, and start the next. Stop it when the helper reports. Where nothing can run in the background, say in the opening batch that there will be no updates.

At the start of a phase expected to take over 30 minutes, say in one line that updates will come and that the owner can leave.
