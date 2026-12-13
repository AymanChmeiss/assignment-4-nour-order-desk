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