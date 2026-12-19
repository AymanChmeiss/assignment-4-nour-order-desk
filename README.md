# Nour's Order Desk

**Author:** Ayman Chmeiss

## Summary

An internal order dashboard for Nour, a small handmade-candle business in
Beirut. Nour can add an order, view its details, change its quantity or status,
and delete an accidental entry. Every action goes through a REST API built with
Next.js Route Handlers. The server owns `id` and `total`, validates all input,
and never changes a stored order when a request is rejected.

Stack: Next.js 16, TypeScript, Tailwind CSS.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Checks:

```bash
npm run lint
npm run build
```

## Branch

`assignment-4-nour-order-desk`

## Storage limitation

Orders are stored in server memory. They reset when the server restarts (only
the three seed orders remain) and are not shared across multiple server
instances. This is a learning limitation, not a persistence solution.

All customer data in this project is fictional.

## Documentation

- [Plan](docs/PLAN.md)
- [API reference](docs/API.md)
- [Testing](docs/TESTING.md)
- [Review answers](docs/REVIEW.md)
- Evidence screenshots: (docs/evidence)