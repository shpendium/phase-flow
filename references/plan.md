# Plan mode

Plan mode turns approved findings into phases. It writes `plan.md` and changes no product file.

## Before planning

1. **Copy the owner's decisions into the record.** Read the answers on the page as `references/page.md` says, and any given in the conversation. Write each into its finding: Decision, and the date and note in "Decision note".
2. **Settle what is not decided.** Items still "pending" or marked "discuss" go into the opening batch, each with its recommendation: decide now, or leave out of this plan. For a "discuss" item, answer the owner's question first. Planning continues with the approved items; nothing pending is planned.
3. **Learn the repository.** Fill "Repository facts" in `plan.md` from the repository itself: stack, install, build, the quick check, test commands and how long the full suite takes, what deploys the product, commit style, platform, and existing records. Ask only for what cannot be found.

## The opening batch

Besides undecided items, ask for confirmation of one **delivery line**, written from what the repository shows, for example: "One branch `plan/x`; small commits per phase; a push after every session; one draft pull request; CI runs on each push and takes about 4 minutes; merging to main deploys through Netlify, and only in the last phase." The owner answers "ok" or corrects a part. Ask separately only for what the repository leaves open. Also ask for confirmation of: the quick check that build phases will run; what deploys the product and that nothing may deploy before the publish phase; and anything from `references/git.md` that applies (a separate working folder, a draft pull request). State the recommendation for each.

## Cutting the work into phases

- **One fresh session each.** A phase fits comfortably in one session: roughly one concern, a handful of files, and at most six findings. Split anything larger.
- **Order** by dependency first, then risk: work that other phases build on, and work that could force a redesign, comes early.
- **Group by files.** Two phases should not rework the same files. If they must, the later one depends on the earlier.
- **One kind per phase.** A phase is build, test, gate, or publish. A phase that mixes a risky change with mechanical work is split, so each gets the right model.
- **Scope is explicit.** "In scope" lists concrete work. "Not in this phase" names what a session would be tempted to do and must leave alone, including work that belongs to a later phase. It is never empty.
- **"Done when" can be checked.** Each item is a condition a later session or the owner can verify, not a description of effort. Every build phase includes "The quick check passes."
- **Unconfirmed findings are reproduced first.** For a finding whose evidence is not "confirmed", the phase's first "Done when" item is that it was reproduced, with a failing check where the project has tests.

## One plan, two ways to run it

A plan is never written for by-hand or automatic running; the owner chooses each time a phase is run. So every phase must work in both: its brief stands alone, and nothing in the middle of a phase waits for the owner. A decision the owner must make before or during the work becomes a gate before the phase, or a question in the plan's opening batch.

## Testing

- **Build phases do not run the test suite.** They run the quick check only.
- **Test phases are phases of their own,** placed after a group of two to four build phases, or straight after a single risky one. A test phase names the phases it covers, writes the missing checks, runs the checks for those areas, and fixes only what those phases broke.
- **The full suite runs once,** in the publish phase.
- **A project with no tests** still gets test phases: they verify by hand against each "Done when" list, at phone and desktop width where the work is visible, and record what was checked. Propose adding checks as a finding; do not add a test framework unasked.

## Owner checks

A phase that changes what users read or see writes owner checks as it works (`references/run.md`). Plan for them:

- The publish phase never releases while a check is open or marked "change".
- Where the owner's judgment decides the next phase, for example wording that later phases build on, put a gate after the phase so the owner checks before work continues.
- Otherwise let checks collect, and add one gate before the publish phase: "You go through your checks on the page."

## Expected time and undo

Give every phase except gates an expected session time, from the effort of its findings and how similar phases went in this repository's log, and one line on how to take it back: usually "revert this phase's commits", plus anything that cannot be reverted, such as a data migration or a sent message. A phase that cannot be undone is said so plainly and comes with a gate before it.

## Gates

A step that belongs to the owner and blocks later work is a phase of kind "gate": choosing a mock-up option, approving drafted content, doing something in an outside account. It says what the owner does and where, and later phases depend on it. A gate has no model, effort, or prompt.

## The last phase

Every plan ends with exactly one publish phase. `references/publish.md` holds what it contains.

## Model and effort

Give every phase except gates a model and an effort from `references/models-and-effort.md`. Write the alias and, in parentheses, what it resolves to today.

## Coverage

Fill the Coverage table: one row per approved item with its phase and the test phase that verifies it. List deferred and rejected IDs beneath it. Write each approved finding's phase into `findings.md` and set its status to "planned". Every approved item appears; nothing approved may be missing.

## Finishing the plan

1. Write "Now": what the plan is, the first phase, and what waits for the owner. Add owner tasks as T- items with the phase that needs each.
2. Set `status: planned` in both files.
3. Run the check until it passes and decide each review point. Build and publish the page. Commit the record.
4. Where `references/git.md` calls for it, open the draft pull request.
5. Close with the report. Under "Numbers", give the phase count by kind and the total expected time. Under "Next", give the start line and command for the first phase.

## Changing a plan later

The owner may change anything at any time; apply it, renumber nothing, and record a D- item. A session that finds a later phase is wrong proposes a C- item under "Plan changes" with the reason and waits for the owner's approval before the affected phase starts. A new phase added mid-plan takes the next free number and states where it runs through "Depends on"; phase numbers are names, not an order.
