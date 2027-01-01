[Versão em português](../bugs.md)

# Defects and exploratory sessions

## Defects found

Severity by business impact. The `BUG-xx` IDs are cited in the [test plan](test-plan.md).

| ID | Defect | Severity | Session |
|---|---|---|---|
| BUG-01 | The API accepts an **out-of-stock** product in the cart, and the purchase completes (invoice generated) | Critical | 02, 03 |
| BUG-02 | The 99-unit limit applies per request: two additions of 60 leave the item with 120 | High | 02 |
| BUG-03 | Double click on "Add to cart" creates **two carts**; the screen shows 2 items and the API has 1 | High | 02 |
| BUG-04 | `GET /products/{id}/related` returns **500** for a nonexistent product (should be 404) | Medium | 02 |
| BUG-05 | Nonexistent product page is blank, with no "not found" message | Medium | 02 |
| BUG-06 | Contact message with only spaces is rejected **silently**, with no warning | Medium | 05 |
| BUG-07 | Search silently ignores terms with fewer than 3 or more than 40 characters; an emoji counts as 2 | Low | 01 |
| BUG-08 | Search with only spaces is sent and shown as "0 products found for '     '" | Low | 01 |
| BUG-09 | Signed-in customer who opens `/admin/*` sees the login form, with their own name in the menu (should see "access denied") | Low | 03 |
| BUG-10 | Buttons without an accessible name ("show password", remove item from cart) | Medium (accessibility) | 04 |
| BUG-11 | Card error messages are not announced by screen readers: no `role="alert"` nor `aria-live` (on login and contact, they are) | Low (accessibility) | 04 |
| BUG-12 | The API creates an order with an **empty cart**: invoice with total 0, no items | High | 06 |
| BUG-13 | The same cart can be bought more than once; simultaneous purchases generate two invoices with the **same number** | Critical | 06 |
| BUG-14 | Order with a nonexistent cart responds 404, but leaves an invoice saved | High | 06 |
| BUG-15 | Double click on "Send" in the contact form sends the message twice | Medium | 06 |
| BUG-16 | The 50-character minimum of the contact form exists only on the screen; the API accepts 3 | Low | 06 |
| BUG-17 | `GET /users` responds 403 for a customer, code missing from Swagger | Low | 06 |
| BUG-18 | Creating and changing products, **including the price**, and creating brands and categories do not require login | Critical | 06 |
| BUG-19 | A customer can reply to another customer's contact message | High | 06 |
| BUG-20 | The API accepts in the cart a quantity greater than the stock | High | 06 |
| BUG-21 | The API creates an order with an **invalid card** (incomplete number, expired, 1-digit CVV); validation exists only in `/payment/check` | High | Automation of CMP-05 |
| BUG-22 | The invoice lookup returns the full card number and CVV | High | Automation of CMP-05 |
| BUG-23 | Opening the checkout without ever adding a product does not show the empty-cart warning, only the steps; the console records a `TypeError` | Low | Automation of CMP-04 |
| BUG-24 | At checkout, the sign-up response overwrites the address the customer already typed, if it arrives late | Medium | Automation of CMP-01 |
| BUG-25 | With the session expired at checkout (the token lasts 5 minutes), "Confirm" does nothing: no warning and no sign-in request | High | Automation of CMP-12 |
| BUG-26 | Searching before the initial list loads shows the whole list as the result ("141 products found for 'saw'", with 2 correct) | Medium | Automation of CMP-09 |
| BUG-27 | A regular customer changes the order status of **another** customer (`PUT /invoices/{id}/status`) | Critical | Automation of ADM-05 |
| BUG-28 | Search returns 0 results when the term has a one- or two-letter word, even with the exact product name ("M4 Nuts", "Tape Measure 5m") | Medium | Automation of HYB-01 |
| BUG-29 | A token ended at logout **becomes valid again** when a product is created, until it expires (5 minutes): the store clears the whole cache, including the list of ended tokens. It happens with the file cache, the default of the official image | Medium | Suite review (ADM-04) |
| BUG-30 | Saving the profile **erases the house number**, and the screen confirms it worked: the form has no such field, and the API saves an empty value (`PUT /users/{id}`) | High | Automation of PRF-02 |

## Sessions

Record of the exploratory tests done beyond automation. Each session has a **charter**, that is, a
goal with a defined focus:

> *Explore [area] with [resource] to discover [type of information].*

The session records what was done, the bugs and open questions found, and the test ideas generated. This applies
even to what has not yet become an automated test.

| # | Date | Charter (summary) | Findings |
|---|---|---|---|
| [01](exploratory/2026-12-26-01-search.md) | 2026-12-26 | Search with empty, extreme and malicious inputs | 3 |
| [02](exploratory/2026-12-26-02-cart.md) | 2026-12-26 | Cart with limit quantities, out-of-stock items and repeated actions | 3 |
| [03](exploratory/2026-12-26-03-checkout.md) | 2026-12-26 | Checkout with invalid cart, invalid payment and authorization | 3 |
| [04](exploratory/2026-12-26-04-login.md) | 2026-12-26 | Login with invalid inputs, keyboard only and mobile | 2 |
| [05](exploratory/2026-12-26-05-contact.md) | 2026-12-26 | Contact with extreme inputs, unicode and invalid attachments | 2 |
| [06](exploratory/2026-12-26-06-local-environment.md) | 2026-12-26 | Orders, authorization and rules in the local environment, with actions that write data | 9 |

## Tests restricted to the local environment

Tests that write malicious content, block accounts or try to access other people's data were done only in the
local Toolshop in Docker ([session 06](exploratory/2026-12-26-06-local-environment.md)), because the public site is shared.
