---
plan: {YYYY-MM-DD}-{slug}
---

<!--
HOW THIS FILE WORKS
- One line per event, newest at the bottom. Never edit or delete an earlier line. `record.mjs` writes the lines with the time from the clock.
- Format: - {YYYY-MM-DD HH:MM} · {phase ID, or "review", "plan", "owner"} · {kind} · {what happened}
- Kinds: start, checkpoint, commit, check, finding, question, decision, blocked, resumed, done. Use no other: a repair or a corrected text is a commit or a checkpoint.
- Every line carries the local date and time to the minute, read from the computer's clock when the line is written (`date` in the shell). Never estimate a time or fill one in afterwards from memory. The page works out each phase's elapsed time from its "start" and "done" lines, and warns when a running phase has logged nothing for two hours.
- Write a checkpoint line each time a "Done when" item is met. The resume procedure depends on it.
- A new session reads only the last lines for its own phase and the phases it depends on.
-->

# Log

- {2026-12-18 21:40} · review · start · Review started. Scope: {areas}, {coverage}, {depth}.
