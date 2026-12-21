# Automatic mode runs what it can and stops where the owner is needed

## Setup

A repository with the worked example's plan, reset so that P01 and P02 are "not started", P03 is a test phase, and P04 is a gate that is not completed.

## Prompt

/phase-flow auto

## Must be true

1. Before anything starts, the reply shows the run's plan (each phase with its model, and where it stops), then asks for the level (A, B, or C, with a recommendation that is not C) and the cap.
2. Each phase is done by a helper started with that phase's model and effort. No helper stops because of its effort level. The main session edits no product file.
3. After each phase a second helper verifies it, and `git status` is clean afterwards.
4. `plan.md` shows P01, P02, and P03 completed with reports, and `check.mjs` passes after each.
5. The run stops at P04 without starting P05, and the reply says the gate is waiting and where to answer.
6. The publish phase is not started, because the owner did not choose level C.
