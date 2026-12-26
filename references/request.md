# Request mode

For features, changes, and updates the owner brings. It writes each one up so the owner can decide with effort and risks in view, and changes no product file. Requests live in `findings.md` with R- IDs and are planned by the same Plan mode.

## What the owner provides

As little as a title and a goal per request. If the command came with none, ask first: "List what you want, one per line. A title and what it is for is enough."

Then the opening batch. Read the owner's text and the code first, and ask only what they leave unclear and what would change the result; a clear request gets no question. What may need asking, per request:

1. **Must have:** what has to be true for the owner to accept it.
2. **Out of scope:** what it must not touch or include.
3. **Priority,** when there are several: must, should, or could.
4. **Constraints and references:** a deadline, an example, a screenshot. Optional.

When a plan exists, ask whether this is a new plan or a new round of that one. A value you chose instead of asking is written in the request block, so the owner sees it before deciding.

## What the session adds

Read the code each request touches, create the branch and folder if there is none (`git.md`), then fill the request block of `assets/templates/findings.md`:

- **Where:** the screens and files involved.
- **Approach:** how it would be built, what it depends on, and the main risk, in a few sentences. **Effort** beside it.
- **Changes for current users:** what works differently for people who use the product today.
- **Simpler alternative:** for an expensive request, a cheaper way to most of the goal. "none worth offering" when there is none; do not invent one.
- **Needs from you:** outside accounts, content, or running costs.
- **Conflicts** with another request, a past decision, or the "Keep as is" list: stated, never resolved silently.
- **Recommendation:** approve, defer, or reject. When a request rated L has parts that are useful alone, write them as separate requests and say so.

Keep the owner's words in "Request". Do not widen it into what it could become, or narrow it to what is easy. A request that changes what users see gets mock-ups as in `review.md` ("Ideas for new functionality"), without asking, unless the owner already gave the design.

## Ending

Set `status: awaiting decisions`, run the check, build and publish the page, `save "Plan: requests written" --push`, and close with the report. "What I need from you": decide on each request, on the page or here by ID. Name the plan command.

## "Approved as written"

The owner may say this to skip the decision step. Write the request up as above with its decision "approved" and the date, and go on into Plan mode in the same session.

Even then, stop and ask first, in one numbered batch, when the write-up found any of these: a risk the owner would not expect from their own wording, a conflict, a running cost, something needed from the owner, or a question only the owner can answer. The shortcut skips the review of a write-up, not the owner's right to know these.

## During a running plan

A request is written up the same way and joins the plan only through the owner's approval, as `plan.md` says under "Changing a plan later".
