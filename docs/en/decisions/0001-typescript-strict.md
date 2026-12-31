[Versão em português](../../decisions/0001-typescript-strict.md)

# ADR 0001: TypeScript in strict mode

- Status: Accepted
- Date: 2026-12-26

## Context
Tests are also code and need maintenance. Mistakes such as passing a wrong
argument to a Page Object or accessing a nonexistent field of an API response only appear at runtime in plain JavaScript.

## Decision
Write the whole project in TypeScript with `strict: true` in `tsconfig.json`
and run `typecheck` in CI.

## Alternatives considered
- JavaScript: less initial friction, but no type checking and worse autocomplete.
- TypeScript without `strict`: accepts implicit `any` and unhandled `null`, which cancels much of the benefit.

## Consequences
- Contract errors appear in the editor and in CI, before the tests run.
- Types document Page Objects, fixtures and API responses.
- Requires typing test data and responses, which takes a bit more work.
