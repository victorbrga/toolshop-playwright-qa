[Leia em português](README.md)

# Toolshop QA: API and UI tests with Playwright and TypeScript

![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)
![Allure](https://img.shields.io/badge/Allure-E8590C?style=for-the-badge)
![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)
![Claude Code](https://img.shields.io/badge/Claude%20Code-D97757?style=for-the-badge&logo=claude&logoColor=white)
![Playwright MCP](https://img.shields.io/badge/Playwright%20MCP-444444?style=for-the-badge&logo=modelcontextprotocol&logoColor=white)

**The screen said it worked. Did it really?** This project tests the [Toolshop](https://github.com/testsmith-io/practice-software-testing),
a practice online store, and checks whether each purchase, login and sign-up really happened, not only the message on the screen.

| 73 scenarios | 30 defects found | Under 1 minute | No AI in the pipeline |
|:---:|:---:|:---:|:---:|
| prioritized by risk | 4 critical and 10 high | per run in the pipeline; by hand, about 2 hours ([estimate](docs/en/test-plan.md#cost-of-repeating-the-suite-manually)) | only code decides pass or fail |

[![Pipeline](https://img.shields.io/github/actions/workflow/status/victorbrga/toolshop-playwright-qa/ci.yml?branch=main&style=for-the-badge&label=pipeline)](https://github.com/victorbrga/toolshop-playwright-qa/actions/workflows/ci.yml)
[![Test report](https://img.shields.io/badge/test%20report-Allure-blue?style=for-the-badge)](https://victorbrga.github.io/toolshop-playwright-qa/)

## Defects found

| Defect | Severity | Test |
|---|:---:|:---:|
| Anyone can change a product's price, **without logging in** (BUG-18) | Critical | ADM-06 |
| The store sells **out-of-stock** products and generates the invoice (BUG-01) | Critical | CMP-03 |
| The same cart can be **bought more than once** (BUG-13) | Critical | CMP-21 |
| A customer changes the order status of **another customer's** order (BUG-27) | Critical | ADM-07 |
| The invoice lookup returns the **full card number and CVV** (BUG-22) | High | CMP-27 |
| The screen confirms the profile was saved, but **erases the house number** (BUG-30) | High | PRF-02 |

See the [full list](docs/en/bugs.md#defects-found). The tested version is not the one Toolshop offers with
deliberate defects.

The tests for these defects describe the correct behavior, so **they fail until the fix**. They run in a separate
execution, so a red result in the main suite always means a new problem.

## How to run

You need [Node.js 26](https://nodejs.org/) and [Docker](https://docs.docker.com/get-docker/) running.

```bash
npm run setup      # installs the dependencies and the browser, and creates .env
npm run toolshop   # starts the store, waits for it to respond and creates the data
npm test           # runs the main suite
```

On a laptop, the main suite takes 2 to 3 minutes; in the pipeline, less than 1.

The first time, the second command downloads about 420 MB. Each run of it recreates the store's data, and
`npm run toolshop:stop` shuts everything down and deletes that data.

The tests run against the local Toolshop, version 2.5, not against the public site
(the reason is in [ADR 0004](docs/en/decisions/0004-toolshop-in-docker.md)).

| Service | URL |
|---|---|
| UI | http://localhost:4200 |
| API | http://localhost:8091 |
| Swagger | http://localhost:8091/api/documentation |

<details>
<summary><strong>All commands</strong></summary>

| Command | What it does |
|---|---|
| `npm test` | Main suite: all tests, except the known-defect ones |
| `npm run test:ci` | The pipeline command: the main suite, which also fails flaky tests |
| `npm run test:defects` | Tests for the known Toolshop defects, which **fail on purpose** until the fix |
| `npm run test:ui` | UI tests only |
| `npm run test:api` | API tests only, without a browser |
| `npm run report` | Opens the latest HTML report |
| `npm run lint` and `npm run typecheck` | Code checks, without running the tests |

</details>

<details>
<summary><strong>Common problems</strong></summary>

| Symptom | Solution |
|---|---|
| `port is already allocated` | Another program uses port 4200 or 8091; close it and run `npm run toolshop` again |
| `O Toolshop não respondeu` (the Toolshop did not respond) | The store is off; run `npm run toolshop` |
| Browser does not open on Linux (`missing dependencies`) | Run `npx playwright install-deps chromium` |
| Tests that create customers are slow or fail without internet | The store's sign-up checks an external leaked-password service; connect to the internet and run again |
| Very slow on a Mac with Apple chip | The Toolshop images are only for Intel/AMD and run through emulation |

</details>

## How the project works

| Part | What it does |
|---|---|
| **API tests** | Check business rules, limits and permissions, where the test is fastest |
| **UI tests** | Walk through purchase, login, contact and profile as a customer, including mobile and keyboard-only cases |
| **Page Objects and fixtures** | Avoid repetition and give each test a new customer and new data |
| **Toolshop in Docker** | Provides the same environment on the computer and in the pipeline, without depending on the public site |
| **GitHub Actions** | On every pull request, runs lint, type checking and the suite; a flaky test fails the run |
| **Allure** | Publishes the result with history across runs |

**The tests are tested too.** Store rules are broken on purpose, and the test must turn red. Example: in one simulation,
the screen refuses the password change, but the password changes anyway. PRF-01 notices, because it tries to sign in with it.

## Use of AI

AI helped throughout the project, as support. Deciding what passes or fails is always the job of the test code.

| Tool | Where it was used |
|---|---|
| **Claude Code** | Writing and reviewing the tests, investigating failures and documentation |
| **Playwright MCP** | Exploring the store in a real browser, to find risks, defects and locators |
| **Playwright Test Agents** | Plan and tests for the profile page, with the [analysis of what they got right and wrong](docs/en/ai-agents.md) |

## Structure and documentation

The documentation is available in English. Test names, code comments, commits and the Allure report are in Portuguese.

```text
tests/
  ui/        interface tests
  api/       API tests
pages/       Page Objects: actions and states of the screens, no assertions
fixtures/    what each test receives ready (open page, new customer, token)
utils/       helper functions (data creation through the API, environment variables)
docker/      web server configuration used by Toolshop
docs/        test plan, exploration, AI use and decisions
```

- [Test plan](docs/en/test-plan.md): scenarios, priorities and what was left out, with the reason
- [Defects and exploratory sessions](docs/en/bugs.md)
- [Architecture decisions](docs/en/decisions/README.md): context and alternatives for each choice

## License

© 2026 victorbrga. Licensed under the [MIT License](LICENSE). Tools and third-party files follow their own licenses.
