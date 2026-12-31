[Versão em português](../ai-agents.md)

# Playwright Test Agents: use and analysis

The Test Agents are three Playwright AI agents: the **planner** explores the screen and writes a plan, the **generator**
turns the plan into a test, and the **healer** investigates failing tests. Here they covered a new flow, the customer's
profile page, with human review at each step ([ADR 0010](decisions/0010-test-agents.md)).

AI only took part in writing. The suite and the pipeline run without it.

## Result

| Agent | Request | Output | Duration |
|---|---|---|---|
| Planner | Up to 5 highest-risk scenarios for `/account/profile` | [Plan with 5 scenarios](ai-agents-planner-output.md) and BUG-30 | 9 min |
| Generator | Scenario 3: wrong current password does not change the password | PRF-01 | 2 min |
| Generator | Scenario 1: saving the profile does not lose data | PRF-02, which demonstrates BUG-30 | 1 min |
| Healer | Fix a copy of PRF-02, which fails because of BUG-30 | Kept the failure and attributed it to the site | 1 min |

The durations are only the agent's time, without the review time. The planner's is from its third attempt; the first two got stuck.

**BUG-30** is the main finding: when the profile is saved, the store erases the house number and shows a success
message. It was reproduced outside the agent before entering the [defects list](bugs.md#defects-found).

## What worked

- **Strong expected result.** The request required proof that the data was saved. PRF-01 tries to sign in with the new
  password and with the original one, and PRF-02 compares the whole profile before and after saving.
- **Reuse.** The generator used the `LoginPage`, the fixtures and the utilities that already existed.
- **Debugging through the browser.** "Sign out" did not work in the test. By observing the page, the generator found the cause:
  `signIn` rewrites the token on every load. PRF-01 started signing in through the login screen.

## What required review

| Problem | Fix |
|---|---|
| The first version of the plan required saving without changing anything, which the screen blocks when the phone is missing | Noticed when reproducing the bug outside the agent; the plan was redone |
| Test without the scenario ID and inside an unnecessary `test.describe` | Manual adjustment, and the rule went into the next request |
| The generator does not run the test it writes | Repeated execution, lint and type checking |
| Nothing showed whether the tests detect the defect | Manual mutation |

**Manual mutation:**

- **PRF-01:** with a simulated site that shows the error but changes the password, the test failed. Checking only the message would not be enough.
- **PRF-02:** with the defect simulated as fixed, the test passed. The failure comes from BUG-30, not from the test.

## What went wrong

The planner got stuck in the first two attempts, one of them for 30 minutes. It was waiting for something that would never happen: a
message that did not appear and typing into a read-only field. The project had no time limit per action, and in the exploration
there was no test limit to interrupt the wait.

The fix was to set `actionTimeout` in `playwright.config.ts`. On the third attempt, the same wait became an error in 15
seconds, and the agent went on to the end. The suite gains as well: a stuck action fails early and points to the element.

## Limits of this evaluation

- **The healer knew about the defect.** It received part of the working conversation and found BUG-30 in the documents. The result
  shows that it respects documented defects, not that it would recognize a new one.
- **The healer's instructions ask it to make the test pass**, including adjusting the expected values. So any change it makes to an
  assertion needs review.
- **It was a single flow**, so the durations are not meaningful as averages.

## When to use

| Situation | Use |
|---|---|
| New or little-known screen | Planner, to list scenarios and possible defects |
| Reviewed scenario, in a project with defined standards | Generator, one scenario at a time |
| Test broken by a change in the screen | Healer, with review of the assertions |
| Small test on a known screen | Write by hand |
| Deciding whether a test passed | Never AI: the verification is always code |

## How to repeat

1. Open the project in a compatible client. The Claude Code configuration is in `.claude/agents/` and `.mcp.json`.
2. Create a starting test (*seed*), which gives the agent the page ready. The one used here, in `tests/ui/seed.spec.ts`, was
   removed at the end because it verifies no scenario:

   ```ts
   import { test, expect } from '../../fixtures/test';
   import { signIn } from '../../utils/session';

   test('seed: cliente logado na página do perfil', async ({ page, customer, customerToken }) => {
     await signIn(page, customerToken);
     await page.goto('/account/profile');

     await expect(page.getByLabel('Email address')).toHaveValue(customer.email);
   });
   ```

3. Ask the `playwright-test-planner` for the plan, with a scenario limit and the requirement to prove the result.
4. Review the plan and ask the `playwright-test-generator` for one scenario at a time.
5. Run the test and prove, with a mutation, that it detects the defect.
