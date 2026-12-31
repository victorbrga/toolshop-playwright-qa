[Versão em português](../../decisions/0003-toolshop-as-target.md)

# ADR 0003: Toolshop as the target application

- Status: Accepted
- Date: 2026-12-26 (updated 2026-12-31: use of the version with bugs)

## Context
A portfolio project needs a realistic application to test, with UI,
documented API and business flows (login, cart, checkout).

## Decision
Test the Toolshop (Practice Software Testing), from the official repository
[testsmith-io/practice-software-testing](https://github.com/testsmith-io/practice-software-testing).

## Alternatives considered
- Simple demonstration sites (SauceDemo, CURA): no documented API and few business flows.
- An application of our own: time spent building the application instead of the tests.

## Consequences
- REST API with Swagger, which serves as the contract source for the API tests.
- Test users and test data created by the database seed.
- The version with deliberate bugs (`sprint5-with-bugs`) is not used: it has a different structure of
  screens and API, and the tests would fail for that reason, not because of the bugs. Defect detection is proven
  with manual mutation.
- The project depends on the evolution of the official repository. The version used is pinned
  (see ADR 0004).
