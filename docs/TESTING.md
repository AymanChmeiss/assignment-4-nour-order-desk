## Build checks

- `npm run lint`: passed with no errors or warnings (ESLint printed nothing
  after the command header).
- `npm run build`: compiled successfully, TypeScript passed, all routes built.

```text
> assignment-4-nour-order-desk@0.1.0 build
> next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 50ms
- Cache Components enabled
- Partial Prefetching enabled

  Creating an optimized production build ...
✓ Compiled successfully in 5.4s
  Running TypeScript ...
  Finished TypeScript in 3.0s ...
  Collecting page data using 7 workers ...
✓ Collecting page data using 7 workers in 1719ms
  Generating static pages using 7 workers (0/5) ...
  Generating static pages using 7 workers (1/5)
  Generating static pages using 7 workers (2/5)
  Generating static pages using 7 workers (3/5)
✓ Generating static pages using 7 workers (5/5) in 1376ms
  Finalizing page optimization ...
✓ Finalizing page optimization in 16ms

Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/orders
└ ƒ /api/orders/[id]

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

## API tests (Thunder Client)

All results below were observed while the server ran locally. Screenshots are in `docs/evidence/`.

| # | Test | Expected | Actual | Evidence |
|---|------|----------|--------|----------|
| 1 | GET /api/orders | 200, array | 200, array of orders | 01 |
| 2 | GET /api/orders/{id} | 200, one order | 200, one order | 02 |
| 3 | GET unknown id | 404 | 404 `Order not found` | 03 |
| 4 | POST valid order | 201, server id, total 24, Pending | 201, as expected | 04 |
| 5 | GET list after POST | new order visible | visible | 05 |
| 6 | PATCH quantity 4, status Preparing | 200, total 32 | 200, total 32 | 06 |
| 7 | PATCH quantity -2 | 400, order unchanged | 400, unchanged | 07 |
| 8 | DELETE existing order | 204, no body | 204, empty body | 08 |
| 9 | GET deleted order | 404 | 404 | 09 |


## API error cases (Thunder Client)

| # | Test | Expected | Actual | Evidence |
|---|------|----------|--------|----------|
| 10 | POST without customerName | 400, useful message | 400 `Customer name is required and cannot be blank` | 10 |
| 11 | POST blank phone (spaces only) | 400 | 400 `Phone is required and cannot be blank` | 11 |
| 12 | POST quantity 0 | 400 | 400 `Quantity must be a positive integer` | 12 |
| 13 | POST quantity -1 | 400 | 400, same message | 13 |
| 14 | POST quantity 1.5 | 400 | 400, same message | 14 |
| 15 | POST unitPrice -5 | 400 | 400 `Unit price must be a number of 0 or more` | 15 |
| 16 | PATCH status `Flying` | 400 | 400 `Status must be one of: Pending, Preparing, Delivered` | 16 |
| 17 | POST malformed JSON | 400, not 500 | 400 `Malformed JSON in request body` | 17 |
| 18 | PATCH empty body `{}` | 400 | 400 `Provide at least one editable field to update` | 18 |
| 19 | PATCH with `id: "hacked-id"` and quantity 2 | id unchanged | 200, id unchanged, total recalculated | 19 |
| 20 | GET `hacked-id` afterwards | 404 | 404 `Order not found` | 20 |
| 21 | POST with `total: 0` | server ignores it | 201, total 24 | 21 |


## Maya's acceptance scenario

| # | Step | Result | Evidence |
|---|------|--------|----------|
| 1 | Add 3 Vanilla Candles at $8 (UI) | total 24.00, Pending | 33 |
| 2 | Change quantity to 4 (UI) | total 32.00 | 34 |
| 3 | Change status to Delivered (UI) | Pending count down, Delivered count up | 35 |
| 4 | PATCH quantity -2 (Thunder Client) | 400, order unchanged | 07 |
| 5 | POST with `total: 0` (Thunder Client) | server returned total 24 | 21 |
| 6 | Create an accidental order and delete it (UI) | row removed, counters updated | 29, 30 |
| 7 | GET the deleted order (Thunder Client) | 404 | 09 |

Note: steps 1-3 were run together in one session. Steps 4, 5 and 7 are proven
by Thunder Client screenshots taken earlier (07, 21, 09), on data that no
longer exists because orders reset when the server restarts. They were not
re-run in the same session as steps 1-3.

## What I could not verify

These were not tested during this assignment:

- `unitPrice` as non-numeric text (for example `"abc"`) and with more than two
  decimals (for example `8.255`). The code rejects them in `checkUnitPrice`,
  but I did not send these requests.
- `DELETE` on an unknown id. I tested `GET` and `PATCH` on unknown ids only.
- `PATCH` with quantity `0`, `-1` or `1.5`. I tested `-2` only (POST was tested
  with `0`, `-1` and `1.5`).
- Whitespace-only `customerName` or `productName`. I tested a blank phone only.
- UI behavior when the server goes down during a delete or an update.
- The layout on a real phone. I only used the browser device emulator.
- Screen readers. I tested keyboard use (Tab and Enter) only.
- Behavior with multiple server instances.

## Known limitation

Orders live in server memory. They reset when the server restarts and are
not shared across instances. This is a learning limitation, not persistence.