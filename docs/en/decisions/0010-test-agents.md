[Versão em português](../../decisions/0010-test-agents.md)

# ADR 0010: Playwright Test Agents

- Status: Accepted
- Date: 2026-12-26

## Context
Playwright offers AI agents (planner, generator and healer) that generate
test plans, create tests and try to fix broken tests.

## Decision
Use the Test Agents to generate **one** new flow after the critical flows
have already been written by hand, and compare the result with the project's code. The healer is used only for real
failures, with human review.

## Alternatives considered
- Generating the whole suite with agents: fast, but with a risk of weak assertions and
  locators outside the project's pattern.
- Not using them: loses the chance to evaluate the tool with criteria.

## Consequences
- Every generated test goes through review (real assertions, locators by role).
- Known risk: the healer may "fix" a test that failed because of a real
  bug and mask a regression. The analysis is in `../ai-agents.md`.
