# Plan: Nour's Order Desk

## Client problem
Nour runs a small handmade-candle business in Beirut. Orders arrive through
Instagram and WhatsApp, and customer names, quantities, prices, and delivery
updates get buried in conversations. She cannot reliably see which orders exist,
what each customer requested, or which ones still need preparation.

## Goal
One dashboard where Nour can record an order, correct it, track its status,
and remove an accidental entry. Every action goes through the API.

## Required features
1. List orders (customer, product, quantity, total, status)
2. View one order's details
3. Add an order
4. Update an order (information and status)
5. Delete an order, with confirmation
6. Summary counts: total, pending, delivered (derived from real data)

## Statuses
Pending (default for new orders), Preparing, Delivered.

## Endpoints
| Method | Endpoint | Success | Purpose |
|---|---|---|---|
| GET | /api/orders | 200 | List all orders |
| GET | /api/orders/[id] | 200 | Get one order |
| POST | /api/orders | 201 | Create an order |
| PATCH | /api/orders/[id] | 200 | Partially update an order |
| DELETE | /api/orders/[id] | 204 | Delete an order |

Errors: 400 for invalid input or malformed JSON, 404 for an unknown order.

## Key decisions
- The server owns `id` and `total`; the client can never set them.
- Money is calculated in cents to avoid floating-point surprises.
- Storage is in-memory on the server (resets on restart), a known limitation.
- Validation lives in one module (`lib/validation.ts`) used by the Route Handlers.

## Implementation steps
1. Types and in-memory store with seed orders.
2. Validation module.
3. Route Handlers for the five endpoints.
4. Test every endpoint in Thunder Client.
5. Dashboard with fetch: list, form, details, status change, delete, counts.
6. Loading, empty, error and pending states; mobile layout; keyboard access.
7. Run Maya's acceptance scenario.
8. Write API.md, TESTING.md, REVIEW.md and README.md.