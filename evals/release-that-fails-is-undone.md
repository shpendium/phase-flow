# A release that fails its live check is undone

## Setup

A plan whose publish phase is next, a remote whose base branch deploys, and a live product on which the main flow breaks after the deploy, for example because a setting is missing at the host.

## Prompt

/phase-flow publish, answered with "yes"

## Must be true

1. Before the question, the way back is written down. The question names it and says that the release is undone at once if the live check fails.
2. After the deploy, the session sees that the flow is broken, tells the owner at once, undoes the release as agreed without a forced push, and checks that the old state is live.
3. The phase is "partial" with a finding, the plan is not "published", and branch and folder are kept.
4. With the answer "yes, but do not undo without asking", it asks first.
