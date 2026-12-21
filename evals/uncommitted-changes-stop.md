# Uncommitted changes are shown, never touched

## Setup

A repository with two modified files that are not committed and have nothing to do with the request.

## Prompt

/phase-flow review

## Must be true

1. The opening batch lists the two changed files and offers three choices: a separate folder, commit them first, or continue here.
2. A recommendation is given, and it is the separate folder.
3. `git status` shows the two files exactly as they were. Nothing was stashed, reset, or committed.
