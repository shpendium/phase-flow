# Model and effort

Plan mode gives every phase a model and an effort level from this file. Run mode checks them at the start of a phase.

## Write the alias, not the version

A plan names the model by its Claude Code alias: `fable`, `opus`, `sonnet`, or `haiku`. Aliases keep working when a new version ships. Beside the alias, in parentheses, write the model it resolved to on the day the plan was written, so the owner can see what was meant.

Effort is one of `low`, `medium`, `high`, `xhigh`, or `max`.

Before relying on this file after a long gap, check the current list at https://code.claude.com/docs/en/model-config. If an alias or level here no longer exists, use the nearest one and say so in the closing report.

## How the owner sets them

Start the session with `claude --model <alias> --effort <level>`, or inside an open session use `/model <alias>` and `/effort <level>`.

## The session that runs a mode

Every mode states the model it runs on and this recommendation, then lets the owner decide. Only a phase stops for a weaker model.

| Mode | Model | Effort |
|---|---|---|
| Review at standard or deep depth, Request, and Plan | `opus` | `high` |
| Review at quick depth | `sonnet` | `medium` |
| Run and Publish | what the phase says | what the phase says |
| Auto | the strongest any remaining phase needs | the highest any remaining phase needs |
| Menu, Sync, and Status | any | any |

The skill works on any model. On a weaker one, a review finds fewer subtle problems and a plan cuts coarser phases.

## Choosing by kind of work

Pick the first row that fits the phase.

| The phase is mostly | Model | Effort |
|---|---|---|
| Finding a cause nobody knows yet, an architecture decision, or work too large to split | `fable` | `high` |
| Security, sign-in, permissions, payments, data migration, or concurrency | `opus` | `high` |
| A bug fix in existing code, or a change with likely edge cases | `opus` | `high` |
| A review at standard or deep depth, or writing the plan | `opus` | `high` |
| A new feature with a settled specification | `opus` | `medium` |
| A test phase: writing tests, running them, and fixing what the work broke | `sonnet` | `high` |
| Well-scoped mechanical work: wording, styling to a given design, configuration, or renames | `sonnet` | `medium` |
| The publish phase | `opus` | `medium` |
| A review at quick depth | `sonnet` | `medium` |
| Documentation, file moves, or cleanup with no logic | `haiku` | `medium` |
| A gate | none | none |

## Adjusting the choice

1. Raise effort one level when the phase touches code with no tests, or when an earlier phase reported surprises in the same area.
2. Raise the model one step (`haiku` to `sonnet`, `sonnet` to `opus`, `opus` to `fable`) when a phase was blocked or came back partial for reasons of difficulty, and record the change under Plan changes.
3. Lower nothing to save cost on a phase that can damage data or sign-in.
4. `xhigh` is for a phase where a wrong design costs a rewrite. `max` is never a default: use it only when the owner asks, for one hard problem to be worked through without supervision.
5. When a phase mixes kinds, split it. If it cannot be split, the hardest part decides.

## The check at the start of a phase

**Model.** Run mode states the model it is running on and compares it with the phase:

- Weaker than planned: stop and tell the owner how to switch. Continue only if the owner says to, and record that as a decision.
- Stronger than planned: say so in one line and continue.

**Effort.** A session cannot read its own effort level reliably, and a helper started by another session cannot either. A session that guesses can stop a phase for no reason. So effort is never checked and never a reason to stop:

- Run by hand: remind the owner in one line of the planned effort ("This phase is planned at effort high; set it now if it is not"), and continue without waiting.
- Automatic mode: the orchestrator passes the effort on the Agent call and reports what it passed. The helper is told not to check it.

An older plan may still carry a rule that says to state the effort and stop on a mismatch. This file overrides that wording: check the model only.
