[Versão em português](../../decisions/0006-eslint-prettier.md)

# ADR 0006: ESLint with eslint-plugin-playwright and Prettier

- Status: Accepted
- Date: 2026-12-26

## Context
Common anti-patterns in tests (`waitForTimeout`, `expect` without `await`, tests
without assertions, a forgotten `test.only`) go unnoticed in manual review.

## Decision
Use ESLint with `eslint-plugin-playwright` for test-specific rules and
Prettier for formatting. Both run in CI.

## Alternatives considered
- Manual review only: depends on human attention and does not scale.
- ESLint for formatting too: mixes style with quality and causes conflicts;
  Prettier handles formatting without discussion.

## Consequences
- Anti-patterns are blocked before the merge.
- Consistent formatting, with no style discussions in review.
- Disabled rules need a justification in a comment.
