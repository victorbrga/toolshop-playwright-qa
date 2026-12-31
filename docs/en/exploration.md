[Versão em português](../exploration.md)

# Toolshop exploration

Record of the exploration done before automating. It shows what was observed in the application, the risks
found and where the [test plan](test-plan.md) scenarios came from. The in-depth exploration (limits,
security, concurrency and accessibility) is in the [exploratory sessions](bugs.md#sessions).

| | |
|---|---|
| **Date** | 2026-12-26 |
| **Environment** | Public site ([practicesoftwaretesting.com](https://practicesoftwaretesting.com)), "Toolshop v5.0" |
| **Tool** | Playwright MCP, which read the accessibility tree of the pages (see [ADR 0009](decisions/0009-playwright-mcp.md)) |
| **Users** | Demonstration accounts from the official seed (customer and admin) |

> The automation runs against the local Toolshop in Docker ([ADR 0004](decisions/0004-toolshop-in-docker.md)).

---

## 1. Areas explored

| Area | What was done | Main observation |
|---|---|---|
| Search | Search for "pliers" | Title "Searched for: pliers" and counter "4 products found" |
| Product | Product detail and "Add to cart" | `alert` toast "Product added to shopping cart." and counter on the cart icon |
| Checkout | Full purchase as customer, paying with "Cash on Delivery" | 4 steps (Cart → Sign in → Billing Address → Payment); invoice `INV-…` generated |
| Login | Valid, invalid and admin login | Generic error "Invalid email or password"; admin goes to `/admin/dashboard` |
| Contact | Submitting the empty form | Validation with `role="alert"` ("Subject is required", "Message is required") |
| Sign-up | Reading the form, without submitting | 12 fields, address filled from the postcode, 4 password rules |
| Admin | Dashboard and menu | 9 areas; the order placed as a customer appears with status `AWAITING_FULFILLMENT` |

## 2. Locators

### Stable (by role and accessible name)
| Element | Locator |
|---|---|
| Search field | `getByRole('textbox', { name: 'Search' })` |
| Product card | `getByRole('heading', { name: 'Combination Pliers', level: 5 })` |
| Add to cart | `getByRole('button', { name: 'Add to cart' })` |
| Login fields | `getByRole('textbox', { name: 'Email address *' })`, `getByRole('textbox', { name: 'Password *' })` |
| Address fields | `getByRole('textbox', { name: 'Street' })`, `getByRole('combobox', { name: 'Country' })` |
| Payment method | `getByRole('combobox', { name: 'Payment Method' })` |
| Contact messages | `getByRole('alert')` |

### Unstable or ambiguous
| Element | Problem | Alternative |
|---|---|---|
| Trash icon of the cart item | No accessible name | `data-test` attribute |
| "Show password" | Button with no accessible name | `data-test` attribute |
| "Sign out" (admin) | Text with no button or link role | `getByText('Sign out')` |
| "Confirm" at payment | The first click validates the payment; the second closes the order | `getByRole('button', { name: 'Confirm' })`, with the payment message checked between the clicks |
| "Edit" links in the orders table | Several with the same name | Filter by row: `getByRole('row').filter({ hasText })` |
| Product IDs and invoice numbers | Generated on each run (`01MAREZ…`, `INV-…`) | Assertion by pattern (`/INV-\d+/`) |

Toolshop also has `data-test` attributes on almost every element. They are the plan B, according to the project's locator priority.

## 3. Risks for the automation

| Risk | Impact on the test | Mitigation |
|---|---|---|
| The postcode lookup overwrites street, city and state after the user types | Race condition: typed values are erased | Fill country, postcode and number, and wait for the automatic fill |
| The "Testing Guide" panel opened by itself once, over the page | May intercept clicks intermittently | Monitor it in the runs and handle it explicitly if it appears |
| Invalid login attempts may block the account | A negative test would break other tests that use the same user | Use a dedicated user for the negative tests |
| The SPA (Angular) loads in stages | Interacting before the page is ready | Web-first assertions; no fixed waits |

## 4. Findings

The defects confirmed in the exploratory sessions are consolidated, with severity, in
[bugs.md](bugs.md#defects-found) (BUG-01 to BUG-30). Observations from this first pass that did not become defects:

| # | Observation | Status |
|---|---|---|
| 1 | The "Subject" combobox of the contact form shows "Customer service", but the validation says the field is required | Expected behavior: the initial option is "Select a subject", and choosing one is mandatory |
| 2 | The postcode lookup returns an address that does not match the postcode entered (1011AB → "Groningen") | Fictitious data from the demonstration environment |
| 3 | The data on the public site is recreated periodically: product IDs and invoice numbers change | Reinforces: never fix IDs in the tests |

## 5. API used by the UI

Requests observed during a purchase. They are the basis of the API and hybrid tests.

| Action | Request | Status |
|---|---|---|
| Login | `POST /users/login` | 200 |
| Signed-in user | `GET /users/me` | 200 (401 without login) |
| List and search products | `QUERY /products`, `QUERY /products/search` | 200 |
| Product detail | `GET /products/{id}` | 200 |
| Create cart and add item | `POST /carts`, `POST /carts/{id}` | 201, 200 |
| Postcode lookup | `GET /postcode-lookup?country=&postcode=&house_number=` | 200 |
| Check payment | `POST /payment/check` | 200 |
| Generate invoice | `POST /invoices` | 201 |
| Clear cart | `DELETE /carts/{id}` | 204 |

`/products` and `/products/search` use the uncommon HTTP method `QUERY`, observed in the network requests.

**Other endpoints observed in the exploratory sessions:**
| Endpoint | Behavior |
|---|---|
| `GET /users` (admin) | 401 without a token, 403 with a customer token |
| `GET /invoices`, `GET /messages` | 200, restricted to the user's own records |
| `POST /payment/check` | 422 with an error per field for an invalid card |
| `POST /carts/{id}` | 422 for quantity < 1, decimal or > 99, and for a nonexistent product |
| `GET /products/{id}` nonexistent | 404 "Requested item not found" |

**Practical rule:** without the `Accept: application/json` header, a validation error becomes a redirect (HTML) instead of
a 422. The API tests always send this header.
