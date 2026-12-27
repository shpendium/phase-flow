# Plan mode

Plan mode turns approved findings into phases. It writes `plan.md` and changes no product file.

## Before planning

1. **Copy the owner's decisions** from the page (`page.md`), and those from the conversation with `set F-007 Decision approved "Decision note" "date · note"`.
2. **Settle what is not decided.** Items "pending" or marked "discuss" go into the opening batch: decide now, or leave out of this plan. For "discuss", answer the owner's question first. Nothing pending is planned.
3. **Learn the repository.** Fill "Repository facts" from the repository itself: stack, install, build, the quick check, test commands and how long the full suite takes, what deploys the product, commit style, platform, and existing records. Ask only for what cannot be found.

## The opening batch

1. **Undecided items:** decide now, or leave out.
2. **Product choices the approved items leave open:** a rule the product follows, wording users read, which mock-up option, a running cost, data that may change. These matter most. Collect them by reading every approved item against the code, so that no phase has to stop for one later.
3. **The draft pull request,** where `git.md` calls for one, and CI that runs twice (`git-setup.md`).
4. **What the repository leaves open** and the work cannot do without.

How the work is delivered is not asked. Write one **delivery line** under Decisions, as chosen by the session, and repeat it in the report: "One branch `plan/x`; small commits; one push per phase, which starts CI for about 4 minutes; merging to main deploys through Netlify, and only in the last phase, after your yes."

## Cutting the work into phases

- **One fresh session each, and a short one:** one concern, a handful of files, at most six findings, and at most five "Done when" items beside the quick check. Size is what costs most: everything a session has read is paid for again with every later step, and in measured plans the third of the helpers that grew largest made two thirds of the price. Split a phase that would touch many files or run many long commands. Join very small ones that belong together, because each phase also costs a start and a check.
- **Order** by dependency, then risk: what others build on, and what could force a redesign, comes early.
- **"Depends on" holds real dependencies only:** the phase needs the other's result, or both change the same files. Coming later is not a dependency, and neither is a test phase in between, unless what it finds could change this phase's work. An automatic run goes on with whatever does not depend on a waiting phase, so a needless dependency can stop a night's work.
- **Group by files.** Two phases should not rework the same files. If they must, the later depends on the earlier.
- **One kind per phase:** build, test, gate, or publish. Split a risky change from mechanical work, so each gets the right model.
- **Scope is explicit.** "In scope" lists concrete work and names the files, so the session does not search for them. "Not in this phase" names what a session would be tempted to do, also work of a later phase. It is never empty.
- **"Done when" can be checked** by a later session or the owner; it describes no effort. Every build phase includes "The quick check passes."
- **Unconfirmed findings are reproduced first:** that is then the first "Done when" item, with a failing check where the project has tests.
- **It works by hand and automatically.** The owner chooses each time a phase is run, so the brief stands alone and nothing in the middle waits for the owner. A decision needed before or during the work becomes a gate before the phase, or a question in the opening batch.

## Testing

- **Build phases** run the quick check only.
- **A small plan needs none.** With up to three build phases, none of them risky (sign-in, permissions, payments, personal data, stored data, many users at once), the publish phase proves them: "Tested in" names it, and its "Done when" list says what is proved.
- **Test phases** otherwise come after two to four build phases, or straight after a single risky one. A test phase names the phases it covers, writes the missing checks, runs those areas, and fixes only what those phases broke.
- **The full suite runs once,** in the publish phase.
- **A project with no tests** still gets test phases: by hand against each "Done when" list, at phone and desktop width where the work is visible, with a record of what was checked. Propose adding checks as a finding; add no test framework unasked.

## Owner checks and gates

A phase that changes what users read or see writes owner checks as it works. The publish phase never releases while one is open or marked "change". Where the owner's judgment decides the next phase, such as wording that later phases build on, put a gate after the phase. Otherwise let checks collect, and add one gate before the publish phase: "You go through your checks on the page."

A **gate** is a step of the owner that blocks later work: choosing a mock-up option, approving content, doing something in an outside account. It says what the owner does and where, and later phases depend on it. It has no model, effort, or prompt.

## Expected time and undo

Every phase except gates has both.

**The time** runs from the start of the phase to its last check, with testing, repairs, and the verifier. Estimates from the work alone are usually several times too low. Run `node scripts/times.mjs docs/plans`: it compares planned with real times of the finished phases here. Take the usual time of similar phases, and the factor where nothing similar was done. With no finished phase, count at least 45 minutes for a build phase and 60 for a test phase, unless the work is one or two lines. Say in the report what the times rest on.

**The undo** is one line: usually "revert this phase's commits", plus what cannot be reverted, such as a data migration or a sent message. A phase that cannot be undone says so plainly and has a gate before it.

## The rest of the plan

- **The last phase** of a round is exactly one publish phase; `publish.md` holds what it contains.
- **A later round** of a published plan goes on in the same `plan.md`: `set plan round 2`, status "planned", the new branch (`git.md`, "Branches"), and the new phases after the last one, with their own publish phase at the end. The finished phases stay as they are.
- **Model and effort** come from `models-and-effort.md`: the alias and, in parentheses, what it resolves to today.
- **Coverage:** one row per approved item with its phase and the test phase that verifies it; deferred and rejected IDs beneath. Write each finding's phase into `findings.md` and set its status to "planned". Nothing approved may be missing.

## Finishing the plan

1. Findings that came up while planning go into `findings.md` before `plan.md` is written, so that their numbers are settled.
2. Write "Now": what the plan is, the first phase, and what waits for the owner. Add owner tasks as T- items with the phase that needs each.
3. Set `status: planned` in both files.
4. Run the check until it passes and decide each review point. Start the plan checker where it is called for, and correct the plan. Build and publish the page, then `save "Plan: written" --push`.
5. Open the draft pull request, where `git.md` calls for it.
6. Close with the report. "Numbers" has the phase count by kind and the total expected time; "Next step" the start line and command of the first phase.

## The plan checker

A second helper, `opus` at `high`, that did not write the plan (rules for every helper: `helpers.md`). Use it when the plan has four or more build and test phases, or when a phase touches security, sign-in, permissions, payments, personal data, a data migration, deleting data, or work done by several users at once. Give it the plan folder and this job:

"You did not write this plan. Read findings.md and plan.md, and the code the phases name. For each phase, answer as a session that knows only the brief: could you do it? Report only what would stop or mislead that session: a file or fact that is wrong or missing; a dependency that is missing, or listed and not needed; two phases that change the same files without depending on each other; a decision of the owner that a phase would run into; a Done-when item nobody could check; work in an approved item that no phase covers; an expected time or a model that does not fit the work. Change no file. End with one line per problem: phase, problem, evidence, and what to change. If there is none, say NONE."

Check each point against the code and correct the plan where it is right. A decision of the owner that it uncovers is asked with the plan's questions or becomes a Q- item. One round is enough. The report says how many points were found and how many were taken.

## Changing a plan later

The owner may change anything at any time: apply it, renumber nothing, and record a D- item.

**An item approved after the plan was written** needs a place in it, and its approval covers that: do not ask a second time. Whichever session copies the approval, Status included, gives it one, unless another session is running a phase:

- Choose a phase that has not started and already changes the same files, if that phase stays small enough. Otherwise write one new phase before the publish phase. When more than three such phases follow the last test phase, add a test phase after them.
- `record.mjs … place F-007 P05 P07 --approved "the owner's words"` records the approval and names its phase and the one that tests it in every place, with the approved C- item. Then write its work into "In scope" and "Done when" of the phase with `replace`. The report says where it went.
- Propose the C- item as "pending" instead, naming the item's ID, when the item needs more than one phase, would undo or repeat finished work, or conflicts with a decision. The check accepts an approved item without a phase only while such a proposal waits.

A session that finds a later phase is wrong proposes a C- item with the reason and waits for the owner's approval before that phase starts. A new phase takes the next free number and says where it runs through "Depends on": numbers are names, not an order.
