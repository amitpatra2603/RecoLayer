# RecoLayer Store

Next.js 14 demo e-commerce storefront — shows RecoLayer recommendations in a real shopping context and serves as the integration reference for SDK/widget customers.

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 (strict) |
| Styling | Tailwind CSS 3 |
| State | Zustand (cart) |
| Server state | TanStack React Query v5 |
| SDK | `@recolayer/sdk` |
| Tests | Jest + React Testing Library |

## Local Setup

```bash
# Start API first (recommendations depend on it)
pnpm dev:api

# Then store
pnpm dev:store
# → http://localhost:3002
```

## Route Map

```
/                             → homepage with featured + recommended products
/products                     → product listing
/products/[id]                → product detail + recommendations widget
/cart                         → cart page
/checkout                     → checkout (demo — no real payment)
```

## Folder Structure

```
src/
├── app/
│   ├── layout.tsx            ← root layout, fonts, Providers, RecoLayer init
│   ├── page.tsx              ← homepage
│   ├── products/
│   │   ├── page.tsx          ← listing
│   │   └── [id]/
│   │       └── page.tsx      ← detail (generateStaticParams)
│   ├── cart/
│   │   └── page.tsx
│   └── checkout/
│       └── page.tsx
├── components/
│   ├── product/              ← ProductCard, ProductGrid, RecommendedProducts
│   └── cart/                 ← CartItem, CartSummary
├── lib/
│   ├── seed-products.ts      ← 8 seeded demo products
│   └── reco.ts               ← RecoLayer SDK wrapper (singleton)
├── store/
│   └── cart.store.ts         ← Zustand cart state
└── hooks/
    └── useRecommendations.ts ← React Query hook for recommendations
```

## Docs

| File | What it covers |
|---|---|
| [architecture.md](./architecture.md) | App Router, cart state, SDK integration |
| [developer-guide.md](./developer-guide.md) | Functional component patterns, cart hooks, product pages |
| [testing.md](./testing.md) | Component tests, cart store tests, mock SDK |
| [error-handling.md](./error-handling.md) | Recommendation fallbacks, cart errors |
