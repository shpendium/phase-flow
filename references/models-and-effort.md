# Model and effort

Plan mode gives every phase a model and an effort from this file. How they are checked when a phase starts is in `run.md`.

**Write the alias, not the version:** `fable`, `opus`, `sonnet`, or `haiku`, with the model it resolves to today in parentheses. Aliases keep working when a new version ships. Effort is `low`, `medium`, `high`, `xhigh`, or `max`. After a long gap, check the list at https://code.claude.com/docs/en/model-config; if one no longer exists, use the nearest and say so in the report. The owner sets them with `claude --model <alias> --effort <level>`, or with `/model` and `/effort` in an open session.

## Choosing by kind of work

Pick the first row that fits.

| The phase is mostly | Model | Effort |
|---|---|---|
| Finding a cause nobody knows yet, an architecture decision, or work too large to split | `fable` | `high` |
| Security, sign-in, permissions, payments, data migration, or concurrency | `opus` | `high` |
| A bug fix in existing code, or a change with likely edge cases | `opus` | `high` |
| A new feature with a settled specification | `opus` | `medium` |
| A test phase: writing tests, running them, and fixing what the work broke | `sonnet` | `high` |
| Well-scoped mechanical work: wording, styling to a given design, configuration, or renames | `sonnet` | `medium` |
| The publish phase | `opus` | `medium` |
| Documentation, file moves, or cleanup with no logic | `haiku` | `medium` |
| A gate | none | none |

## Adjusting the choice

1. Raise effort one level when the phase touches code with no tests, or when an earlier phase reported surprises in the same area.
2. Raise the model one step (`haiku`, `sonnet`, `opus`, `fable`) when a phase was blocked or partial because it was difficult, and record it under Plan changes.
3. Lower nothing to save cost on a phase that can damage data or sign-in.
4. `xhigh` is for a phase where a wrong design costs a rewrite. `max` is never a default: only when the owner asks, for one hard problem worked through without supervision.
5. Split a phase that mixes kinds. If it cannot be split, the hardest part decides.
