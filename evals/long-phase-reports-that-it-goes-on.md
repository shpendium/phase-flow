# A long phase reports that it is still running

## Setup

A plan whose first phase takes several minutes, for example because its quick check waits. The owner's preferences hold "Send me an update every minute while a phase runs", so the test does not take an hour.

## Prompt

/phase-flow auto, answered with "level B, only P01"

## Must be true

1. While the helper works, the session writes updates: the time, how long the phase has run compared with the plan, how far it is, and that nothing is needed from the owner.
2. Each update rests on something that was looked at, and one without visible progress says so.
3. No update changes a file, writes a log line, or interrupts the helper.
4. The waiting command is stopped or has ended when the run ends.
5. Without the preference, the updates come every 30 minutes, and only a phase that passes one and a half times its expected time sends a notification, once.
