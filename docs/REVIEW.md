# Review answers

## 1. Tracing "Add order"

When Nour clicks "Add order", the `handleSubmit` function in `app/page.tsx`
runs. It first calls `e.preventDefault()` to stop the browser from reloading
the page, which is the default behavior when a form is submitted. It then builds
a `payload` and converts `quantity` and `unitPrice` to numbers with `Number()`,
because form inputs always give text. It sends a `POST` request with `fetch` to
`/api/orders`.

In `app/api/orders/route.ts`, the `POST` function reads the body. If the JSON is
malformed, it returns a `400` response with "Malformed JSON in request body".
Otherwise it calls `validateCreate` in `lib/validation.ts`. If validation fails,
it returns `400` with the error message and stops, so the store is never
touched. If validation succeeds, it calls `createOrder`, which generates the
`id`, calculates the `total`, and sets the status to `"Pending"`. The server
responds with `201` and the full order.

Back in the page, `setOrders` adds the new order to the `orders` state. The
table and the summary cards are derived from `orders`, so they update
automatically, and the form is cleared.

## 2. Where is `total` calculated?

`total` is calculated on the server by `calculateTotal` in
`lib/orders-store.ts`. It is called by `createOrder` when an order is created
and by `updateOrder` when the quantity or price changes.

This matters because the client cannot be trusted. When I sent `total: 0`
with Thunder Client, the server ignored it and returned `201` with `total: 24`.
If only the page calculated it, anyone could bypass the page and store a wrong
amount. The function also works in cents, so decimal errors such as
`0.1 * 3` do not appear in money values.

## 3. A rejected request

I sent `PATCH /api/orders/{id}` with the body `{ "quantity": -2 }`. The server
replied `400` with `{ "error": "Quantity must be a positive integer" }`
(screenshot 07).

The request was rejected by `checkQuantity` in `lib/validation.ts`, which
`validateUpdate` calls. `-2` is below 1, so it fails. The `PATCH` handler then
returns `400` immediately, before it reaches `updateOrder`, which is the only
function that writes to the store.

So the stored order stayed unchanged. When I fetched it again with
`GET /api/orders/{id}`, it still had `quantity: 4` and `total: 32`.
A similar case is a `POST` without `customerName`, which also returned `400`
and added nothing to the list (screenshot 10).

## 4. PATCH versus replacing the whole object

`PATCH` changes only the fields I send. When I sent `{ "quantity": 4 }`, only
`quantity` changed. `customerName`, `phone` and the other fields kept their old
values, and `total` was recalculated by the server.

This works because `updateOrder` in `lib/orders-store.ts` copies the old order
with `{ ...orders[index], ...changes }` and then writes the new fields on top.

If I replaced the whole object, the new body would take the place of the old
order. Sending only `{ "quantity": 4 }` would delete every field I did not
include. That is why `PATCH` is safer for small edits.

## 5. What happens after a server restart

Orders are stored in server memory only. When the server restarts, the process
starts again, the array is created from scratch, and only the three seed orders
remain. Any order I added or edited, such as `Maya Demo`, is lost, and the seed
orders get new ids.

Reloading a file during development does not reset the data, because the array
is kept on `globalThis`. A full restart does. This is a known limitation of the
assignment: in-memory storage is not persistence, and it would not work across
multiple server instances either.

## 6. An AI suggestion I verified

The AI first suggested moving the fetch outside `useEffect` and removing one
`setStatus("loading")` call. I applied it and ran `npm run lint`, but ESLint
still reported the synchronous `setState` error, so the suggestion was
incomplete.

The next suggestion was to keep the fetch inside `useEffect` and use an
`attempt` counter for the retry button. After I applied it, `npm run lint`
passed with no errors (see the build checks in `docs/TESTING.md`).