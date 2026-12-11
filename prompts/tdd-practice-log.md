# TDD evidence status

## Historical status

The existing Git history does not show a verifiable Red-Green-Refactor sequence. This repository does not currently contain evidence identifying:

- a test-first commit with an observed failing test (Red);
- a subsequent implementation commit with the same test passing (Green); or
- a refactoring commit with the tests still passing (Refactor).

No stages, timestamps, command outputs, or commit identifiers are fabricated here.

## How to record future genuine TDD work

For each new feature, record the evidence only after performing it:

1. **Red:** add the test first, run it, and preserve the actual failing output and commit.
2. **Green:** implement the minimum code, rerun the test, and preserve the actual passing output and commit.
3. **Refactor:** improve the implementation without changing behaviour, rerun the tests, and preserve the actual output and commit.

A future sequence must not be described as the historical process used to build the existing application.
