[Versão em português](../../exploratory/2026-12-26-06-local-environment.md)

# Session 06: local environment

**Charter:** explore the local Toolshop through the API and the screen, with actions that write or expose data,
to discover whether the public site's defects repeat and whether the order and authorization rules hold up against improper use.

| | |
|---|---|
| Environment | Local Toolshop in Docker, stable version (`sprint5`) |
| Techniques | State transition, boundary value, decision table, authorization by role, concurrency |

## What was done and observed

**Previous defects:** BUG-01 to BUG-11 repeated. In BUG-06, the screen sends the message, receives 422 and shows nothing.

**Orders (`POST /invoices`):**

| Situation | Response | Effect on the database |
|---|---|---|
| Empty cart | 201 | Invoice with total 0 and no items |
| Same cart bought again | 201 | One more invoice |
| Two simultaneous purchases of the same cart | 201 and 201 | Two invoices with the **same number** |
| Nonexistent cart | 404 | One invoice saved anyway |
| Product (14.15) + rental (136.50) | 201 | 15% discount: 150.65 → 128.05 |

**Stock:** with 3 units in stock, the API accepted 5 in the cart.

**Authorization:**

| Situation | Result |
|---|---|
| Create product, brand or category **without a token** | **201** |
| Change the price of a product **without a token** | **200**, and the price changes |
| Delete product without a token / as a customer | 401 / 403 |
| Open or change another customer's invoice | 404 |
| Read another customer's message | 200 with empty body, no data exposed |
| Reply to another customer's message | **201**, and the reply is saved |
| Sign up sending `role: admin` | 201, but the user still has no administrator access |
| Use the token after logout | 401 |

**Account block:** 401 for the first three wrong passwords and 423 from the fourth, even with the correct password.

**Contact:** double click on "Send" saves two messages. The API accepts 3-character messages, although the screen requires 50.
The maximum is 250. A message with HTML appears as text to the administrator.

## Findings
- **BUG-12 to BUG-14:** order creation does not protect against an empty, repeated or nonexistent cart.
- **BUG-15 and BUG-16:** the contact form accepts duplicate sending, and the API does not enforce the minimum length.
- **BUG-17:** the Swagger for `GET /users` does not document the 403.
- **BUG-18 (critical):** anyone can change the catalog and prices without logging in. Swagger also does not require
  authentication on these routes, although it requires the administrator role to delete.
- **BUG-19:** a customer replies to another customer's messages.
- **BUG-20:** the cart quantity can exceed the stock.
- **Positive:** invoices isolated per customer, logout that invalidates the token, and sign-up that ignores the role sent.

## Automation lessons
- **The status code alone misleads in both directions.** In BUG-14, the 404 looks correct, but an invoice is left behind.
  In reading another customer's message, the 200 looks like a leak, but the body is empty. The test must check the effect.
- The order's city and state must match the return of `GET /postcode-lookup`.
- The block test uses a dedicated user, so as not to block the account used by the other tests.

## Test ideas generated
`CMP-19` to `CMP-25`, `LOG-10`, `CTT-12` to `CTT-14`, `ADM-06`, `REG-04`.
