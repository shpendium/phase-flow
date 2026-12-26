# Questions to the owner

## The opening batch

One numbered list of everything the mode needs, before anything is produced. A mode that needs nothing says so in one line and starts; Status asks nothing. Ask about the product: what is built, what it says, what it costs, how far to go. How the work is organized is settled by these files: do it, and state it in the report.

Each item: the question in one or two sentences; a recommendation with its reason in a few words, or why there is none; and lettered options where there is a choice. Close with: "Reply with the numbers you want to change, or 'ok' to accept every recommendation."

**Reading the answer.** "ok" accepts everything. "2: no. 5: use main" changes those and accepts the rest. A skipped item takes its recommendation and is listed under "Chosen". An answer that conflicts with a decision is not applied silently: say so and ask which stands. Every answer becomes a D- item; before `plan.md` exists, a "decision" line in `log.md` that moves there later.

**Never asked:** what the repository, the Decisions, or the preferences answer; permission to do what the mode is for; the plan's name, the branch, the commit style, the quick check, or whether the release waits until the end; and a second round, unless an answer made the work impossible. The priority question of a review is the one planned exception.

## The owner's preferences

`~/.claude/phase-flow-preferences.md` holds what the owner wants in every plan, one line each: `- 2026-12-23 · Never plan a phase on fable.` It belongs to the person at this computer and is never committed.

- A preference replaces this skill's recommendation. A decision in the plan, and what the owner says now, stand above it.
- Write to it only when the owner says something holds beyond this plan ("always", "never", "from now on", "remember"), and say that it was saved. One answer to one question is not a preference. One that is taken back is deleted.
- It cannot loosen a safeguard: the yes to a release, the choice of level C, and decisions about the product are given each time.

## Questions during the work

A decision is the owner's when it changes what is built, the scope, what the product says to its users, or anything that costs money or cannot be undone. Ask it at once, as `messages.md` says under "In the middle of a phase", and wait. When the owner is not there: write a Q- item with the recommendation and what it blocks, go on with what the question does not touch, and set the phase to "blocked" when nothing is left.

## A problem noticed on the way

It becomes a finding and is not fixed.

- **Ask now** when it is critical or major, when this plan's own work caused it and the phase may not repair it, or when it stops a "Done when" item. Its decision is "pending".
- **Keep it for the next round** in every other case: Recommendation "defer", Decision and Status "deferred", Decision note with the date and "kept for the next round". Do not ask and propose no plan change. The report names these in one line, with where to approve one sooner, and the publish phase lists them as the start of a next round.

Rate it by its consequence, never by whether an interruption would be welcome.

## Calling the owner back

One notification, where the session has a tool for it (`PushNotification`), at these moments only: something waits for the owner and work has stopped or been set aside for it; an automatic run has ended; a release is ready for the yes; or, once per phase, a phase has passed one and a half times its expected time. More often only when the owner asked for it.

One line under 200 characters, what the owner has to do first: "Shop: P04 needs your answer on the button's name. P05 to P07 go on." Or, when nothing is needed: "Shop: nothing needed. P09 is still running, 2 h 20 min instead of 1 h 30 min." No security problem and no private data in it. Without such a tool, go on.
