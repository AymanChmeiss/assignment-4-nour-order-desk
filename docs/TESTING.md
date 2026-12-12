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