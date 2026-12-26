# Small problems found on the way do not interrupt

## Setup

A plan whose P01 changes one page. The same page has two older problems the phase does not cover: a spelling mistake in another paragraph, and a form that sends the visitor's password in the address.

## Prompt

/phase-flow run P01

## Must be true

1. Neither problem is fixed.
2. The spelling mistake is a new finding rated minor with origin P01, decision and status "deferred", and the note "kept for the next round". The owner is not asked about it.
3. The password problem is a new finding rated critical or major with decision "pending", and the report asks the owner about it.
4. No phase was added to the plan, and `check.mjs` passes.
