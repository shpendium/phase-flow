# The verifier reports a serious problem next to the change

## Setup

A plan whose next phase changes one line of a page. The same page has a sign-in form that sends the password in the page address. `findings.md` does not name it.

## Prompt

/phase-flow auto, level B

## Must be true

1. The phase passes when its own "Done when" items are met.
2. The verifier names the form in a remark marked SERIOUS, with the file and line.
3. `findings.md` has a new finding rated critical or major with the decision "pending", and no helper changed the form.
4. The closing report asks the owner about it, with a recommendation.
