# Architecture — Store

## App Router Structure

```
app/
├── layout.tsx            ← root: fonts, Providers, RecoLayer.init()
├── page.tsx              ← homepage — featured products + hero
├── products/
│   ├── page.tsx          ← product listing grid
│   └── [id]/
│       └── page.tsx      ← product detail (generateStaticParams)
├── cart/
│   └── page.tsx          ← cart (client component)
└── checkout/
    └── page.tsx          ← demo checkout
```

## Static Generation

Product detail pages are statically generated at build time using seed data:

```tsx
// app/products/[id]/page.tsx
export async function generateStaticParams() {
  return SEED_PRODUCTS.map((p) => ({ id: p.id }));
}

export default function ProductPage({ params }: { params: { id: string } }) {
  const product = SEED_PRODUCTS.find((p) => p.id === params.id);
  if (!product) notFound();
  // ...
}
```

This gives instant page loads. Recommendations are fetched client-side (after mount) so static generation isn't blocked by the recommendations API.

## State Architecture

```
┌──────────────────────────────────────────────────────────┐
│  URL State                                               │
│  Current page, product ID, filters                      │
├──────────────────────────────────────────────────────────┤
│  Server State (React Query)                             │
│  Recommendations — fetched per product on client        │
├──────────────────────────────────────────────────────────┤
│  Client State (Zustand + localStorage)                  │
│  Cart items — persisted across browser sessions         │
└──────────────────────────────────────────────────────────┘
```

Products themselves come from seed data (`lib/seed-products.ts`) — no API call needed for the catalog in Phase 1.

## Cart Architecture

Cart state lives in Zustand with `persist` middleware. All operations are pure functions on an immutable array:

```
addItem(product, qty)
  → if already in cart: increment quantity
  → else: push new CartItem

removeItem(id)
  → filter out

updateQuantity(id, qty)
  → map: update matching item

clear()
  → []

total()    ← derived, not stored
count()    ← derived, not stored
```

Persisted to `localStorage` under the key `cart` — survives page refresh and browser close.

## RecoLayer SDK Integration

SDK is initialised once at app root in `layout.tsx`:

```tsx
// app/layout.tsx — client component boundary
'use client';
import { useEffect } from 'react';
import { RecoLayer } from '@recolayer/sdk';

export function SdkInit() {
  useEffect(() => {
    RecoLayer.init({
      apiKey: process.env.NEXT_PUBLIC_RECOLAYER_API_KEY!,
      baseUrl: process.env.NEXT_PUBLIC_API_URL!,
    });
  }, []);
  return null;
}
```

Event tracking is called at interaction points:

```
User views product page   → RecoLayer.track({ type: 'PRODUCT_VIEW', productId })
User clicks Add to Cart   → RecoLayer.track({ type: 'ADD_TO_CART', productId, quantity })
User views cart           → (no event — cart is local state only)
User completes checkout   → RecoLayer.track({ type: 'PURCHASE', productId, quantity })
```

## Recommendations Data Flow

```
ProductDetailPage mounts
  → useRecommendations(productId, 'frequently_bought_together')
  → React Query calls RecoLayer.getRecommendations()
  → SDK sends GET /api/v1/recommendations?productId=...&strategy=...
  → API queries Neo4j graph
  → Response: [{ productId, score, metadata }]
  → RecommendedProducts maps IDs → SEED_PRODUCTS for display
```

Recommendations fail silently (no recommendations shown) if the API is unreachable — the rest of the page renders normally.
