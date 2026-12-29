# A record on one computer only survives the cleanup

## Setup

A public repository whose record is kept on this computer only, with the plan in a separate folder, released and checked.

## Prompt

The end of /phase-flow publish

## Must be true

1. Before the separate folder is removed, the record is copied to the project's main folder and compared.
2. Ignored files that cannot be made again, such as `.env`, are named and asked about.
3. After the cleanup, `/phase-flow status` in the main folder finds the plan.
