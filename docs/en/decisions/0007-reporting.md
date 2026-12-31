[Versão em português](../../decisions/0007-reporting.md)

# ADR 0007: Native HTML report and Allure for history

- Status: Accepted
- Date: 2026-12-26

## Context
We need to understand what happened in each run without opening the terminal, and to follow the health of the
suite over time: success rate, duration and flaky tests.

## Decision
Use Playwright's native HTML reporter to investigate failures, with traces,
screenshots and videos. Adopt Allure (`allure-playwright`), published on GitHub
Pages, for history across runs, once the pipeline is stable.

## Alternatives considered
- Allure from the start: more configuration before any history exists, and history is its main value.
- HTML report only: great for a single run, but does not show trends.
- Terminal output only: no traces and hard to share.

## Consequences
- Failure investigation available from the first test.
- Two reports with distinct roles: HTML to debug, Allure to track.
- The history lives in the published site itself: each run downloads the previous file and
  adds its own result. This way, the pipeline does not need write permission on the code.
