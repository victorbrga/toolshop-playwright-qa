[Versão em português](../../decisions/0008-github-actions.md)

# ADR 0008: GitHub Actions as CI/CD

- Status: Accepted
- Date: 2026-12-26 (updated 2026-12-30: tests that run in the pipeline)

## Context
The suite must run on every push and pull request, automatically and without
depending on any AI tool.

## Decision
Use GitHub Actions, with lint and type checking jobs, tests against Toolshop
in Docker, and upload of reports and traces even when a failure occurs.
Action versions are pinned.

The pipeline runs the whole main suite of the [test plan](../test-plan.md). The tests that
demonstrate known defects fail on purpose, so they live in a separate workflow,
started manually.

## Alternatives considered
- GitLab CI, Jenkins, CircleCI: would require another platform or server,
  while the code is already on GitHub.
- Running only the most critical scenarios: would save little, because the main suite takes
  only a few minutes, and a regression in the others would only appear in a local run.
- Known defects in the same workflow: every commit would have expected failures, and a
  new regression would go unnoticed among them.

## Consequences
- Pipeline versioned together with the code and visible to anyone who visits the repository.
- A red result in the pipeline always indicates a new problem.
- Free for public repositories, within GitHub's limits.
- The pipeline passes or fails only on deterministic code; AI jobs, if
  they exist, are optional and do not block the merge.
