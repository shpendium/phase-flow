# Helpers

A helper is a subagent started with the Agent tool: a fresh context, its own model and effort, and one job. This file holds the builder, the verifier, repairs, and helpers that stop early. The helpers of a plan are in `plan.md`, those of a review in `review.md`.

**Starting a mode that uses helpers is the owner's request for them.** Nobody is asked again; the report says how many ran and what for. Without the Agent tool, Plan, Review, and Fix do the same check themselves as a separate pass and say so. Auto cannot run without it.

## Rules for every helper

- **Everything is in its prompt:** the files to read, the job, the limits, and the exact shape of the answer. It knows nothing of the conversation.
- It cannot ask the owner: what belongs to the owner comes back in its answer. It starts no helpers.
- Its answer is a claim to check, not a fact to pass on.
- **It keeps what it reads small,** as the standing rules of `SKILL.md` say. The two prompts that the script writes hold this; put it into any other.
- One that only reads is told: "Change no file, run nothing that changes a file, a branch, a database, or an outside service." Afterwards confirm that `git status` is as it was.

## The builder

One Agent call per phase, with the phase's `model` and `effort`, and this prompt: "Work in <folder>. Run `node docs/plans/.tools/build.mjs <plan folder> --prompt P03` first. It prints your complete instructions: follow them exactly." The script writes them from the plan, so do not read or repeat them. It pushes nothing, and hands a phase over that has run long (`auto.md`, "The loop"). Add only what this run has to say, such as the owner's answer to a question. For the publish phase, at level C only, add the path of `publish.md` to follow and that the owner chose this release for the run.

Wait for its final report, also when it runs in the background, and change no file until then. Keep its ID: a repair goes back to the same helper.

## The verifier

A second helper that did not write the code. The level follows from what the phase and its commits touched; in doubt, the higher one.

| Level | For | Model, effort | What it does |
|---|---|---|---|
| Light | Wording, styling to a given design, documentation, renames, configuration without effect at run time | `sonnet`, `medium` | Reads the changes, checks each "Done when" item, runs the quick check |
| Standard | Everything else, and every test phase: a test that notices nothing looks like one that passes | `sonnet`, `high` | The same, reads the code around the changes, and tries the behavior where it can be run |
| Strong | Security, sign-in, permissions, payments, personal data, migrating or deleting data, or several users at the same time, also when a test phase covers these | `opus`, `high` | The same, and tries to break it: wrong input, a missing right, two requests at once, an interruption halfway. Proves that a new test fails without the change |

Its prompt, like the builder's: "Work in <folder>. Run `node docs/plans/.tools/build.mjs <plan folder> --verify P03 strong` first. It prints your complete instructions: follow them exactly." It may fail the phase only when a "Done when" item is not met, something that worked is broken, or the change goes outside the scope, each with evidence. Everything else is a remark. For a fix without a plan, write the same in the prompt yourself: the change, the files, what the level asks for, and "End with VERDICT: pass or fail, then one line of evidence per item, then REMARKS or none."

Remarks do not go back to the builder. The orchestrator corrects a wrong number or sentence in the phase's report itself. Another real problem becomes a finding (`questions.md`). The verifier also reads each changed file whole once and marks what could harm visitors or the owner as SERIOUS: check it yourself, write it as a finding, and ask the owner about it.

## After a fail

1. **First fail.** Open the phase again with `record.mjs … resume P03 "what failed"`, and send the evidence to the same builder with SendMessage, so it keeps what it knows: "The verifier failed these items. Repair only these. The other rules of the phase still hold. End with `record.mjs … finish` again." When it cannot be reached, start a new builder with the prompt, the commits so far, and the evidence. Then the same verifier checks the failed items and what the repair touched, not the whole phase again.
2. **Second fail.** When what is left is narrow, clear, and needs no decision of the owner, one fresh builder makes a last attempt, one model step up (`haiku`, `sonnet`, `opus`, `fable`), with both verdicts. A fresh verifier checks the whole phase.
3. **Otherwise, or after a third fail,** `finish` the phase as "partial" with the evidence under "For you" in its report, and set it aside. Its findings then count as planned again, not as fixed.

Log each verdict as a "check" line with the level and the round.

## When a helper stops early

It ended without its closing lines: a crash, a lost connection, a limit. Its work may be half done.

1. Look first: the phase's brief, `git status`, and the commits since the base commit. A step that may already have happened, such as a push, is checked and never repeated blindly.
2. Continue the same helper once with SendMessage: what the record and git show, and to go on from the first unmet item.
3. If that fails, start one new builder with the same facts; it follows `resume.md`. Uncommitted changes are never discarded: kept when they fall inside the scope and the quick check passes, otherwise saved as `resume-<phase>.patch` in the plan folder before the files are restored.
4. If that one stops early too, set the phase aside.

After a usage limit the run stops, and the report says when it can go on, if the message says so.
