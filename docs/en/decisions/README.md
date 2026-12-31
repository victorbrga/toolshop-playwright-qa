[Versão em português](../../decisions/README.md)

# Decision records (ADRs)

An ADR (Architecture Decision Record) records **one** technical decision: the context,
what was decided, the alternatives and the consequences. The goal is that anyone can understand **why** the project is the way
it is, without depending on the memory of whoever decided.

## Rules

- One file per decision, numbered in sequence (`0001-...md`).
- Short: if it goes past one page, it is probably two decisions.
- If the decision changes, create a new ADR that **supersedes** the old one, and mark the old one as
  `Superseded by ADR-XXXX`. Adjustments that keep the decision are made in the ADR itself, with the date.
- Possible statuses: `Proposed`, `Accepted`, `Superseded`, `Discarded`.

## Index

| ADR | Decision | Status |
|---|---|---|
| [0001](0001-typescript-strict.md) | TypeScript in `strict` mode | Accepted |
| [0002](0002-playwright-test.md) | `@playwright/test` as the framework | Accepted |
| [0003](0003-toolshop-as-target.md) | Toolshop as the target application | Accepted |
| [0004](0004-toolshop-in-docker.md) | Toolshop in Docker, locally and in CI | Accepted |
| [0005](0005-node-26-lts.md) | Node.js 26 (active LTS) | Accepted |
| [0006](0006-eslint-prettier.md) | ESLint with `eslint-plugin-playwright` and Prettier | Accepted |
| [0007](0007-reporting.md) | Native HTML report and Allure for history | Accepted |
| [0008](0008-github-actions.md) | GitHub Actions as CI/CD | Accepted |
| [0009](0009-playwright-mcp.md) | Playwright MCP in development | Accepted |
| [0010](0010-test-agents.md) | Playwright Test Agents | Accepted |
| [0011](0011-applitools.md) | Applitools for visual tests | Discarded |

## Template

```markdown
# ADR XXXX: Short title of the decision

- Status: Proposed | Accepted | Superseded by ADR-YYYY | Discarded
- Date: YYYY-MM-DD

## Context
Which problem or force motivated the decision.

## Decision
What was decided, in one or two sentences.

## Alternatives considered
- Option A: why not.

## Consequences
What gets better, what gets worse and what becomes mandatory.
```
