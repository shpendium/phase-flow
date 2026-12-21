# Request mode

Request mode is for features, changes, and updates the owner brings. It writes each one up so the owner can decide with the effort and risks in view. It changes no product file. Requests live in `findings.md` beside review findings, with R- IDs, and are planned by the same Plan mode.

## What the owner provides

As little as a title and a goal per request. If the command came with no requests, ask for them first: "List what you want, one per line. A title and what it is for is enough."

Then ask the opening batch. For each request, ask only what is missing and matters:

1. **Must have:** what has to be true for the owner to accept it.
2. **Out of scope:** what it must not touch or include.
3. **Priority,** when there are several: must, should, or could.
4. **Constraints and references:** a deadline, an example, or a screenshot. Optional.

Add the plan question: a new plan, or a new round of an open plan. Add the mock-up question when a request changes what users see, recommending yes. Offer a recommendation for every item, drawn from the code, and accept "ok".

## What the session adds

Read the code each request touches before writing. Then fill the request block from `assets/templates/findings.md`:

- **Where:** the screens and files involved.
- **Approach:** how it would be built and what it depends on, in a few sentences.
- **Effort** and, in the approach, the main risk.
- **Changes for current users:** what works differently for people who use the product today.
- **Simpler alternative:** when the request is expensive, a cheaper way to reach most of the goal. Say "none worth offering" when there is none; do not invent one.
- **Needs from you:** outside accounts, content, or running costs.
- **Conflicts:** with another request, a past decision, or the "Keep as is" list. A conflict is stated, never resolved silently.
- **Recommendation:** approve, defer, or reject. Recommend splitting when a request is rated L and has parts that are useful alone: write the parts as separate requests and say so.

Keep the owner's words in "Request". Do not widen a request into what it could become, and do not narrow it to what is easy.

Make mock-ups as Review mode does, when they were asked for.

## Ending

Set `status: awaiting decisions`, run Step 4 of `SKILL.md`, and close with the report. Under "For you", ask the owner to decide on each request on the page or by ID in the conversation, and name the plan command.

## "Approved as written"

The owner may say a request is approved as written, to skip the decision step. Then write it up as above with its decision set to "approved" and the date, and continue into Plan mode in the same session.

Stop and ask first, as one numbered batch, when the write-up found any of these: a risk the owner would not expect from their own wording, a conflict, a running cost, something needed from the owner, or a question only the owner can answer. The shortcut skips the review of a write-up, not the owner's right to know these.

## Requests during a running plan

A request brought while a plan is in progress is written up the same way. It joins the plan only through the owner's approval and a C- plan change that adds phases; it never slips into a phase that is already defined.
