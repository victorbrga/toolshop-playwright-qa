[Versão em português](../../decisions/0009-playwright-mcp.md)

# ADR 0009: Playwright MCP in development

- Status: Accepted
- Date: 2026-12-26

## Context
Before automating, it is necessary to understand the application and find stable locators. Playwright MCP lets an AI assistant control a
real browser and read the page's accessibility tree.

## Decision
Use Playwright MCP (`@playwright/mcp`) only in development, to explore Toolshop
and debug locators. It is never part of the pipeline.

## Alternatives considered
- Manual exploration only, with DevTools and codegen: works, but is slower
  for mapping several flows.

## Consequences
- Faster exploration, focused on locators by role (accessibility).
- Token cost in every session; not worth it for running the suite.
- Everything the MCP suggests is reviewed and becomes deterministic code.
