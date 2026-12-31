[Versão em português](../../decisions/0002-playwright-test.md)

# ADR 0002: @playwright/test as the test framework

- Status: Accepted
- Date: 2026-12-26 (updated 2026-12-31: browsers)

## Context
The project covers UI and API. We need a runner,
assertions, parallelism, fixtures and failure diagnostics (trace) without assembling
everything from separate libraries.

## Decision
Use `@playwright/test`, in the latest stable version, as the runner,
assertion library and HTTP client for the API tests (`request`).

## Alternatives considered
- Cypress: already known, but runs inside the browser, does not control multiple
  tabs, does not support WebKit stably, and parallelization depends on Cypress Cloud.
- Playwright as a library + Jest/Mocha: more parts to integrate and no fixtures, trace or the built-in auto-waiting assertions.

## Consequences
- A single framework for UI and API, with fixtures and web-first assertions.
- Trace Viewer available to analyze CI failures.
- The suite runs on Chromium; other browsers can be added through the configuration, without changing tools.
- Some concepts change for someone coming from Cypress (explicit async/await,
  locators instead of chained commands).
