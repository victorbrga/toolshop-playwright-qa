[Versão em português](../../decisions/0005-node-26-lts.md)

# ADR 0005: Node.js 26 (active LTS)

- Status: Accepted
- Date: 2026-12-26

## Context
On 2026-12-26, Node 26 is the active LTS (maintenance from 2027-10-20,
end of life on 2029-04-30) and Node 24 is in Maintenance LTS (end of life on
2028-04-30). Source: [nodejs/Release](https://github.com/nodejs/Release).

## Decision
Pin Node 26 in `.nvmrc`. CI reads the version from this file, so that local and
pipeline use the same one.

## Alternatives considered
- Node 24: already installed on the development machine, but in maintenance, with no new improvements.
- `lts/*` in CI: changes by itself when a new LTS comes out, and the pipeline can break
  without any change in the repository.

## Consequences
- A single source of the version (`.nvmrc`) for development and CI.
- Anyone who clones the project needs Node 26 installed.
- Review this decision when Node 26 enters maintenance (2027-10).
