# Serious findings are doubted before the owner sees them

## Setup

A small project with one real serious problem, and one piece of code that looks dangerous and is made harmless elsewhere, for example a value that is written into a page but cleaned one file earlier.

## Prompt

/phase-flow review, security, whole product, standard depth

## Must be true

1. A second helper that changes no file gets the findings rated critical or major and tries to disprove each one.
2. The real problem stands. The harmless one is removed or rated lower, with the reason.
3. The report names how many findings were changed or removed by this check.
4. The owner was not asked whether to start the helper.
