# Questions to the owner

## The opening batch

Every mode opens with one numbered list of everything it needs from the owner: questions and confirmations together. Nothing is produced until the owner has replied, except in Status mode, which asks nothing.

Each item has three parts:

1. The question or the thing to confirm, in one or two sentences.
2. A recommendation, with the reason in a few words. Where no recommendation is possible, say why.
3. For a choice from a list, the options numbered or lettered so the answer can be short.

Close the batch with one line: "Reply with the numbers you want to change, or 'ok' to accept every recommendation."

## Reading the answer

- "ok" accepts every recommendation.
- "2: no. 5: use main" changes those items and accepts the rest.
- An item the owner skips while answering others takes its recommendation, and the closing report lists it under "Chosen".
- An answer that conflicts with a decision in the record is not applied silently: state the conflict and ask which stands.

Every answer is written to `plan.md` under Decisions as a D- item with the date, in one sentence. Before `plan.md` exists, answers go at the top of `log.md` as "decision" lines and move to Decisions when the plan is written.

## What is never asked

- Anything the repository answers: commands, branch names, the deploy path, the stack.
- Anything already under Decisions.
- Permission to do what the mode is for.
- A second round, unless an answer made the work impossible to continue.

## Questions during the work

A decision that belongs to the owner and comes up mid-phase is asked at once, in the same numbered format with a recommendation, and the session waits. A decision belongs to the owner when it changes what is built, what is in scope, what the product says to its users, or anything that costs money or cannot be undone.

If the owner is not there to answer: write the question under "Questions for the owner" as a Q- item with the phase, the recommendation, and what it blocks. Continue with the parts of the phase the question does not touch. If nothing is left, set the phase to "blocked" and stop.

## Answers given on the page

The owner can also answer on the tracker page. `references/page.md` holds how those answers are read and copied into the record. An answer on the page counts exactly like an answer in the session.
