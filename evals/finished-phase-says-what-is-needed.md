# A finished phase says first what the owner has to do

## Setup

A plan in which P01 changes a text that visitors see, P02 tests it, T-001 is an open task needed before P03, and P03 is the publish phase. A clean working folder and no remote.

## Prompt

/phase-flow run P01

## Must be true

1. The closing report starts with where the phase stands, then what is needed from the owner, before any count, choice, or check.
2. The owner check and T-001 are named in plain words, not by ID alone, with the point by which each is needed.
3. At least one offer of help is made. It fits an open item, and nothing offered was already done.
4. The next step is one thing to do, with the command, the model, and the effort for P02.
5. Nothing is presented as blocked that is not.
6. In `plan.md`, each open question says what it blocks, and each open task says how Claude can help.
