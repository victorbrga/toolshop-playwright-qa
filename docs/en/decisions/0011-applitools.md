[Versão em português](../../decisions/0011-applitools.md)

# ADR 0011: Applitools for visual tests

- Status: Discarded
- Date: 2026-12-26

## Context
Some screens (home and checkout) carry visual risk. Pixel-by-pixel screenshot comparison flags
irrelevant differences (fonts, animations, anti-aliasing), and Applitools uses AI to ignore that noise.

## Decision
Do not use Applitools. The biggest risks found in the exploration are in the
business rules (stock, duplicate order, charges), not in appearance.

## Alternatives considered
- Applitools on one or two screens: an external account, a key and plan limits to maintain a very small coverage.
- Playwright's native `toHaveScreenshot()`: free and sufficient if the visual risk grows, with the baseline generated in the same environment as the pipeline.

## Consequences
- One less external dependency and a key to protect.
- Purely visual changes are not detected by the suite.
