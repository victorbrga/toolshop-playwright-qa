[Versão em português](../test-plan.md)

# Test plan

This plan defines what is tested in Toolshop, at which layer, with which priority, and which result proves the behavior is
correct. The scenarios came from the [exploration](exploration.md) and the [exploratory sessions](bugs.md#sessions).

## How to read this plan

| Abbreviation or term | Meaning |
|---|---|
| CMP, LOG, CTT, ADM, REG, HYB, PRF, ACC | Scenario prefix: purchase, login, contact, administration, sign-up, hybrid, profile and accessibility |
| BUG-xx | Defect found in the store, described in [bugs.md](bugs.md) |
| P1 and P2 | Priority. P1 causes financial loss, exposes data or blocks a critical flow; P2 hurts the customer with a smaller impact |
| Delivery 1 and 2 | Essential (the P1 scenarios and the negative cases of the critical flows) and Expansion (the other P2 scenarios) |
| UI, API and Hybrid | The layer that verifies the scenario: the screen, the API, or both together |
| EP | Equivalence partitioning: inputs that should behave the same form a group, and one value from each group is tested |
| BVA | Boundary value analysis: testing at the limits, such as 99 and 100 |
| Decision table | Combinations of conditions and the result of each one |
| State transition | Testing the passage between states, such as cart → order |
| Mutation | Breaking a rule on purpose to check that the test fails |
| Oracle | What proves the result is correct, not only that the page loaded |
| KLM | Time model for manual tasks, used in the estimate in section 12 |

## 1. Goal

Give confidence to change the store without breaking what keeps the business running: **selling and charging correctly**,
**protecting accounts and data**, and **receiving customer contact messages**.

## 2. Product risks

Priority comes from risk: probability of failure × business impact.

| Risk | Probability | Impact | Main scenarios |
|---|---|---|---|
| R1. Selling a product that is out of stock or above the limit | High (defects found) | High | CMP-02, CMP-03, CMP-07, CMP-08, CMP-25 |
| R2. Charging a wrong amount | High (defects found) | High | CMP-01, CMP-19, ADM-06 |
| R3. Creating a duplicate, empty, orphan or unpaid order | High (defects found) | High | CMP-10, CMP-11, CMP-20, CMP-21, CMP-22, CMP-26 |
| R4. Exposing another user's data or functions | High (defects found) | High | CMP-15, LOG-08, LOG-09, ADM-01 to ADM-04, ADM-06, ADM-07, CMP-27, CTT-14, REG-04, LOG-15 |
| R5. Blocking the customer from signing in, or making break-ins easier | Medium | High | LOG-01, LOG-02, LOG-03, LOG-10, PRF-01 |
| R6. Losing customer messages without warning | Medium | Medium | CTT-01, CTT-07, CTT-08 |
| R7. Losing sign-up data without warning | High (defect found) | Medium | PRF-02 |

## 3. Scope

**Critical flows:** purchase, login and session, contact.
**Support:** authorization of the admin area and sign-up rules, through the API, and customer profile, through the UI.

| Out of scope | Reason |
|---|---|
| Performance and load | Requires another tool and a sized environment |
| Firefox and WebKit | The risk is in business rules, not rendering; Chromium covers the flows |
| Google sign-in and 2FA | Depend on an external provider or on dedicated infrastructure |
| Sign-up through the UI | The rules are checked through the API, at lower cost |
| Filters, sorting, favorites, language and chat | Low impact on revenue and security |
| Order of status changes | The API accepts any change between valid statuses, and there is no documented rule to use as reference |
| XSS in search (CMP-14) and injection at login (LOG-11) | Protection comes from Angular and Laravel; the effort goes to the store's own rules. The IDs were withdrawn and not reused |
| 5% eco discount, given when more than half of the items have a CO₂ rating of A or B | The rule was found in the store's code, with no documentation to use as reference; CMP-19 uses products outside it, to measure only the 15% |

## 4. Strategy

### 4.1 Layers

| Layer | What it verifies |
|---|---|
| **API** | Business rules, limits, authorization and errors |
| **UI** | Customer journey, messages on the screen, keyboard and mobile |
| **Hybrid** | Consistency: the API prepares the state and the screen shows it, or the reverse |

Each rule is tested at the lowest layer that can prove it. The screen comes in when the risk is there: blocking an
out-of-stock product, for example, exists on the screen (CMP-02) and is missing in the API (CMP-03), so both are tested.

### 4.2 Priorities and deliveries

**P1** covers what causes financial loss, exposes data or blocks a critical flow. **P2** covers what hurts the customer but
has a smaller impact or another way around it.

| Delivery | Content | API | UI | Hybrid | Total |
|---|---|---|---|---|---|
| **1. Essential** | All P1 scenarios and the negative cases that complete the critical flows | 29 | 10 | 1 | 40 |
| **2. Expansion** | Remaining P2: accessibility, mobile, validations and consistency | 7 | 23 | 3 | 33 |

**The main suite, with both deliveries, runs in the pipeline** (`npm run test:ci`) on every pull request. The tests that
demonstrate known defects are in a separate workflow (section 10). The `@extended` tag identifies Delivery 2.

### 4.3 Test design techniques

| Technique | Application |
|---|---|
| Equivalence partitioning (EP) | Credentials, user roles, input formats |
| Boundary value analysis (BVA) | Quantity 0/1/99/100, message 49/50 and 250/251, password 7/8, 3rd and 4th login attempt |
| Decision table | Adding items to the cart and the discount (section 5) |
| State transition | Cart → order, signed in ↔ signed out, active account → blocked |
| Error and recovery | Payment failure, expired session, double click |

### 4.4 Oracles

Every P1 scenario proves the **business result**, not only the change on the screen. In a purchase, the message "Thanks for your
order!" is not enough: the invoice must exist in the API with the right item, quantity and total. In negative scenarios, the
test also confirms that **nothing was saved**.

## 5. Purchase

| ID | Scenario | Technique | Layer | Priority | Delivery | Expected result |
|---|---|---|---|---|---|---|
| CMP-01 | Signed-in customer completes a purchase | State transition | UI | P1 | 1 | Invoice number on the screen, empty cart, and the invoice in the API with the right item, quantity and total |
| CMP-02 | Screen prevents adding an out-of-stock product | EP | UI | P1 | 1 | "Out of stock" visible and "Add to cart" disabled |
| CMP-03 | API refuses an out-of-stock product `BUG-01` | Decision table | API | P1 | 1 | 422 and the item absent from the cart |
| CMP-04 | Screen does not advance with an empty cart | State transition | UI | P2 | 2 | No option to advance and no call to `/invoices` |
| CMP-05 | Invalid card data is refused | EP | API | P1 | 1 | 422 with one error for each invalid field |
| CMP-06 | Negative or decimal quantity is refused | EP | API | P1 | 1 | 422 and the cart unchanged |
| CMP-07 | Quantity limits for a product with plenty of stock: 0, 1, 99 and 100 | BVA | API | P1 | 1 | 1 and 99 accepted; 0 and 100 refused with 422 |
| CMP-08 | Repeated additions respect the 99 limit `BUG-02` | BVA | API | P1 | 1 | After 60 + 60, the second addition is refused and the item stays at 60 |
| CMP-09 | Search with 2, 3, 40 and 41 characters guides the user `BUG-07` | BVA | UI | P2 | 2 | 3 and 40 search; 2 and 41 show a warning |
| CMP-10 | Double click on "Add to cart" creates a single cart `BUG-03` | Error and recovery | UI | P1 | 1 | A single `POST /carts` and the screen counter equal to the quantity in the API |
| CMP-11 | Payment failure does not create an order | Error and recovery | UI | P1 | 1 | Visible error, no call to `/invoices`, and the cart preserved |
| CMP-12 | Expired session at checkout preserves the cart `BUG-25` | State transition | UI | P2 | 2 | Asks for a new sign-in, keeps the items and creates no order |
| CMP-13 | Double click on "Confirm" generates one invoice `BUG-13` | Error and recovery | UI | P2 | 2 | Exactly one new invoice in the API |
| CMP-15 | Customer cannot access another customer's invoice | EP | API | P1 | 1 | 404 and no invoice data in the response |
| CMP-16 | Screen total equals the total calculated with the API prices | EP | Hybrid | P2 | 2 | Equal values, down to the cent |
| CMP-17 | Nonexistent product shows "not found" `BUG-05` | EP | UI | P2 | 2 | Message visible, no blank page |
| CMP-18 | Full purchase in a mobile viewport | State transition | UI | P2 | 2 | Same result as CMP-01 |
| CMP-19 | 15% discount when combining a product and a rental | Decision table | API | P1 | 1 | Invoice total = subtotal − 15%, rounded to the cent |
| CMP-20 | API refuses an order with an empty cart `BUG-12` | State transition | API | P1 | 1 | 422 and no invoice created |
| CMP-21 | One cart generates a single order `BUG-13` | State transition | API | P1 | 1 | The second purchase is refused and a single invoice is created |
| CMP-22 | Nonexistent cart leaves no invoice saved `BUG-14` | Error and recovery | API | P1 | 1 | 404 and the invoice total unchanged |
| CMP-23 | Only one "Thor Hammer" per cart | BVA | API | P2 | 2 | The second unit is refused with 400 |
| CMP-24 | Related products of a nonexistent product `BUG-04` | EP | API | P2 | 2 | 404, with no internal details in the response |
| CMP-25 | The quantity cannot exceed stock `BUG-20` | BVA | API | P1 | 1 | Stock of 3: accepts 3 and refuses 4 with 422 |
| CMP-26 | API refuses an order with an invalid card `BUG-21` | EP | API | P1 | 1 | 422 and no invoice created |
| CMP-27 | The invoice does not return full card data `BUG-22` | EP | API | P1 | 1 | Response without the full card number and without the CVV |
| CMP-28 | Checkout opened with no cart warns that it is empty `BUG-23` | State transition | UI | P2 | 2 | "The cart is empty." visible |
| CMP-29 | Address typed at checkout is not overwritten `BUG-24` | Error and recovery | UI | P2 | 2 | With the sign-up response delayed, the field keeps what the customer typed |
| CMP-30 | Search made before the list loads shows only the result `BUG-26` | Error and recovery | UI | P2 | 2 | With the initial list delayed, the screen shows only the search results |
| CMP-31 | Search with a short word from the name finds the product `BUG-28` | EP | API | P2 | 2 | The created product appears with and without the 2-letter word |

**Decision: adding items to the cart**

| In stock? | Quantity from 1 to 99? | Item total ≤ 99? | Result | Scenario |
|---|---|---|---|---|
| Yes | Yes | Yes | Adds | CMP-07 |
| Yes | Yes | No | Refuses | CMP-08 |
| Yes | No | – | Refuses | CMP-06, CMP-07 |
| No | – | – | Refuses | CMP-03 |

**Decision: cart discount (CMP-19)**

| Has a product? | Has a rental? | Discount |
|---|---|---|
| Yes | No | None |
| No | Yes | None |
| Yes | Yes | 15% |

## 6. Login and session

| ID | Scenario | Technique | Layer | Priority | Delivery | Expected result |
|---|---|---|---|---|---|---|
| LOG-01 | Valid credentials lead to the account area | EP | UI | P1 | 1 | "My account" heading and the customer's name in the menu |
| LOG-02 | Invalid password is refused | EP | UI | P1 | 1 | "Invalid email or password" and no token saved |
| LOG-03 | The response does not reveal whether the email exists | EP | API | P1 | 1 | Same status (401) and same message for a wrong password and a nonexistent email |
| LOG-04 | Empty fields are flagged | EP | UI | P2 | 1 | Message on each field and `aria-invalid="true"` |
| LOG-05 | Invalidly formatted email is not sent | EP | UI | P2 | 2 | "Email format is invalid" and no call to `/users/login` |
| LOG-06 | Spaces around the email are ignored | EP | UI | P2 | 2 | Sign-in completed |
| LOG-07 | Email and password of 300 characters cause no internal error | BVA | API | P2 | 2 | 401 |
| LOG-08 | Protected routes require a valid token | EP | API | P1 | 1 | 401 without a token and with an invalid token |
| LOG-09 | The token stops working after logout | State transition | API | P1 | 1 | 401 when the token is reused |
| LOG-10 | Three wrong passwords block the account | BVA | API | P1 | 1 | 401 up to the 3rd attempt; 423 from the 4th, even with the correct password |
| LOG-12 | Logout ends the session on the screen | State transition | UI | P2 | 2 | The browser's "Back" does not show account data |
| LOG-13 | Sign-in using only the keyboard | EP | UI | P2 | 2 | Sign-in completed with Tab and Enter |
| LOG-14 | Sign-in in a mobile viewport | EP | UI | P2 | 2 | Same result as LOG-01 |
| LOG-15 | The ended token stays invalid after a product is created `BUG-29` | State transition | API | P2 | 2 | 401 after logout and also after a product is created |

## 7. Contact

| ID | Scenario | Technique | Layer | Priority | Delivery | Expected result |
|---|---|---|---|---|---|---|
| CTT-01 | Signed-in customer sends a message | EP | UI | P1 | 1 | Confirmation on the screen and the message in the customer's list, through the API |
| CTT-02 | Visitor sends a message | EP | UI | P2 | 2 | Confirmation on the screen |
| CTT-03 | Empty required fields are flagged | EP | UI | P2 | 2 | One alert for each required field |
| CTT-04 | Visitor's invalid email is refused | EP | UI | P2 | 2 | "Email format is invalid" and nothing sent |
| CTT-05 | Attachment that is not `.txt` is refused | EP | UI | P2 | 2 | "File should have a txt extension." |
| CTT-06 | `.txt` attachment with content is refused | EP | UI | P2 | 2 | "File should be empty." |
| CTT-07 | Message with only spaces shows an error `BUG-06` | EP | UI | P2 | 1 | Alert visible to the user |
| CTT-08 | Minimum limit on the screen: 49 and 50 characters | BVA | UI | P1 | 1 | 49 shows the minimum alert; 50 is sent |
| CTT-09 | Maximum limit in the API: 250 and 251 characters | BVA | API | P1 | 1 | 250 accepted; 251 refused with 422 |
| CTT-10 | Accents and emoji in the name are preserved | EP | Hybrid | P2 | 2 | Saved name identical to the one typed |
| CTT-11 | HTML in the message appears as text to the administrator | EP | Hybrid | P2 | 2 | Literal text, with no element injected into the page |
| CTT-12 | Double click on "Send" sends a single message `BUG-15` | Error and recovery | UI | P2 | 2 | Exactly one new message in the API |
| CTT-13 | The API applies the 50-character minimum `BUG-16` | BVA | API | P1 | 1 | 49 refused with 422; 50 accepted |
| CTT-14 | Customer does not reply to another customer's message `BUG-19` | EP | API | P1 | 1 | 403 or 404 and no reply saved |

## 8. Authorization, sign-up, profile, consistency and accessibility

| ID | Scenario | Technique | Layer | Priority | Delivery | Expected result |
|---|---|---|---|---|---|---|
| ADM-01 | User list without a token | EP | API | P1 | 1 | 401 |
| ADM-02 | User list with a customer token | EP | API | P1 | 1 | 403 |
| ADM-03 | User list with an administrator token | EP | API | P1 | 1 | 200 with the list |
| ADM-04 | Customer sees only their own invoices | EP | API | P1 | 1 | All invoices with the customer's `user_id` |
| ADM-05 | Unknown order status is refused | EP | API | P2 | 2 | 422 and the previous status kept |
| ADM-06 | Only the administrator changes the catalog and prices `BUG-18` | EP | API | P1 | 1 | 401 without a token, 403 as a customer, and the price unchanged |
| ADM-07 | Customer does not change another customer's order status `BUG-27` | EP | API | P1 | 1 | 403 or 404 and the status unchanged |
| REG-01 | Password rules at sign-up | BVA and EP | API | P1 | 1 | 422 with the rule broken: 7 characters, no uppercase, no number, no symbol; 8 valid characters accepted |
| REG-02 | Already registered email is refused | EP | API | P1 | 1 | 409 |
| REG-03 | Required fields missing at sign-up | EP | API | P2 | 2 | 422 with one error per field |
| REG-04 | Sign-up with `role: admin` grants no privilege | EP | API | P1 | 1 | The created user gets 403 on `GET /users` |
| HYB-01 | Product created through the API appears in the store's search | EP | Hybrid | P1 | 1 | Same name and same price on the screen |
| PRF-01 | Wrong current password does not change the password | EP | UI | P2 | 2 | Error on the screen, sign-in refused with the new password and accepted with the original |
| PRF-02 | Saving the profile does not lose customer data `BUG-30` | EP | UI | P2 | 2 | Phone and city saved, and all other data equal, through the API |
| ACC-01 | Icon-only buttons have an accessible name `BUG-10` | EP | UI | P2 | 2 | "Show password" and remove-item-from-cart found by role and name |

## 9. Environment and data

- **Environment:** local Toolshop in Docker, version 2.5 (`sprint5`). The public site was used only for exploration.
- **Data:** each test creates, through the API, the data it changes, and does not depend on another test. Some tests only read
  accounts and products that come with the store. IDs are never hardcoded.
- **Dedicated user** for the account-blocking test, because the block would affect the other tests.
- **Credentials** in environment variables.

## 10. Known defects

The scenarios marked with `BUG-xx` ([full list](bugs.md#defects-found)) describe the **correct** behavior, so they fail while the
defect exists. The failure is neither hidden nor inverted:

- the tests get the `@known-defect` tag and run in their own workflow (`known-defects.yml`), started manually;
- the main suite does not include them, so a red result there always indicates a new regression;
- when the defect is fixed, the test passes, loses the tag and joins the main suite.

Four low-severity defects are recorded, but have no automated test:

| Defect | Reason |
|---|---|
| BUG-08. Search with only spaces is sent | Visual effect only, with no harm to the customer; the search limits are covered by CMP-09 |
| BUG-09. Customer on `/admin/*` sees the login form | The risk is access to the data, and ADM-02 proves the block in the API |
| BUG-11. Card error is not announced by screen readers | Low priority; refusal of an invalid card is covered by CMP-05 |
| BUG-17. 403 response missing from Swagger | The defect is in the documentation; the behavior is correct and is verified in ADM-02 |

## 11. Suite reliability

A flaky test passes and fails with no change in the code, and it undermines the credibility of the whole suite.

| Practice | How |
|---|---|
| **Prevent** | No fixed waits, locators by role and own data, with lint rules that block the anti-patterns |
| **Detect before merge** | New or changed tests run repeatedly, with `--repeat-each` |
| **Detect in the pipeline** | Retry exists to record the trace; with `--fail-on-flaky-tests`, passing only on a retry fails the run |
| **Track** | History across runs in the Allure report |
| **Prove the test detects failures** | Manual mutation: a rule is broken on purpose, and the P1 test must fail |

### Recorded mutations

In tests that pass, a store rule was broken and the test had to fail:

| Test | What was broken |
|---|---|
| LOG-01 | Login starts answering 401; sign-up returns another name |
| LOG-02 | The API accepts the wrong password |
| LOG-03 | The message changes when the email does not exist |
| LOG-08 | The invoices route stops requiring login |
| LOG-09 | Logout does not end the token |
| LOG-10 | The block starts requiring four errors |
| CTT-01 | The API answers success without saving the message |
| CTT-05 and CTT-06 | The attachment validation is removed |
| CTT-08 and CTT-09 | The limits change by one character: minimum 49 and 51, maximum 251 |
| CTT-10 | The accents in the name are lost |
| CTT-11 | The message's HTML is interpreted by the page |
| ADM-04 | The invoice list stops filtering by customer |
| PRF-01 | The screen refuses the change, but the password changes |

In tests that demonstrate defects, the proof is the reverse: with the defect temporarily fixed, the test had to pass. This was
done, among others, for CMP-03, CMP-08, CMP-20 to CMP-22, CMP-24, CMP-25, CMP-27 to CMP-30, CTT-07, CTT-12 to CTT-14, ADM-06,
ADM-07, LOG-15, ACC-01 and PRF-02.

### Cost of repeating the suite manually

This is an **estimate**, not a measurement. The counts come from one run of the main suite (65 tests); the seconds per action
are assumptions.

| Action | Quantity | Assumed time | Total |
|---|---|---|---|
| Screen action (click, fill, navigate) | 144 | 5 s | 12 min |
| Checking a result | 172 | 5 s | 14 min |
| API request, with the collection already ready in Postman | 159 to 260 | 30 s | 80 to 130 min |
| **One round** | | | **1h45 to 2h35** |

The lower value reuses accounts and products across tests; the higher one creates new data for each test, as the suite does. The
5 seconds per screen action are close to the KLM model (*Keystroke-Level Model*, by Card, Moran and Newell), which adds up the time
to think, point, click and type. The API item weighs the most: at 15 seconds per request, the lowest estimate drops to about
1h05.

In the pipeline, the same suite takes 30 to 46 seconds. The calculation does not include the time to write and maintain the tests,
which is the cost of automation. The gain shows up in repetition.

## 12. Traceability and report

The scenario ID opens the test name. In long journeys (CMP-01 and CMP-04), the steps use `test.step` in business language,
so the report shows at which point a failure happened:

```ts
test('CMP-01: cliente logado conclui uma compra', async ({ page }) => {
  await test.step('Dado um cliente logado com um produto no carrinho', async () => { /* ... */ });
  await test.step('Quando conclui o checkout', async () => { /* ... */ });
  await test.step('Então a fatura existe com o total correto', async () => { /* ... */ });
});
```

The example is copied from the test code, so it keeps the Portuguese names used in the project: the code, the test names
and the commits are in Portuguese, and only the documentation is in English.

## 13. Exit criteria

- All Delivery 1 scenarios automated.
- Each P1 test in the main suite proven by manual mutation.
- Five consecutive runs of the main suite, with no failure and no flaky test.
- Main suite green in GitHub Actions, with the report published.
- Known defects recorded with severity and linked to the scenario that demonstrates them, or to the reason there is none.
