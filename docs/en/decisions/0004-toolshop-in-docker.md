[Versão em português](../../decisions/0004-toolshop-in-docker.md)

# ADR 0004: Toolshop in Docker, locally and in CI

- Status: Accepted
- Date: 2026-12-26 (updated 2026-12-30: version and how it starts)

## Context
Toolshop has a public version at practicesoftwaretesting.com, shared
with anyone. It may go offline, change without notice or limit requests, and its data is changed by other users at the same time.

## Decision
The tests and the pipeline run against Toolshop started with Docker Compose, on
`localhost` (UI on port 4200, API on 8091). This project's `docker-compose.yml`
uses the official images of version 2.5, with the command `npm run toolshop`.
The public site is used only for manual exploration and, optionally, by a
smoke job that does not block the merge.

## Alternatives considered
- Only the public site: zero setup, but the pipeline would fail for reasons outside our control (infrastructure flakiness) and the tests would pollute shared data.
- Cloning the official repository and building the images from the code: requires a second repository, and the code changes without notice. On Windows, the API was also about 10 times slower (0.35 s per call, against 0.04 s), because it reads the code from a Windows folder.
- Manual installation (PHP, Node, MariaDB): hard to reproduce in CI and on other machines.

## Consequences
- Reproducible environment: the same setup on the local machine and on the runner.
- Database recreated at each `npm run toolshop`, with predictable data.
- Fixed version: a change in Toolshop does not break the tests without notice. Updating
  requires changing the version in `docker-compose.yml` and running the suite again.
- The images are only for Intel/AMD processors; on a Mac with Apple chip, they run
  through emulation, more slowly.
- Requires Docker installed to run the project.
