# Error Handling — Store

## Principles

1. Recommendations **never break the page** — always degrade gracefully
2. Cart operations are local — they can't fail (except localStorage quota, handled by Zustand's persist middleware silently)
3. Show loading states; never blank

## Recommendation Fallback

If the recommendations API is unreachable, show nothing (not an error message):

```tsx
'use client';

import { useRecommendations } from '@/hooks/useRecommendations';
import { ProductCard } from './ProductCard';
import { SEED_PRODUCTS } from '@/lib/seed-products';

interface Props {
  productId: string;
}

export function RecommendedProducts({ productId }: Props) {
  const { data: recs, isLoading } = useRecommendations(productId);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {Array(4).fill(0).map((_, i) => (
          <div key={i} className="bg-gray-100 rounded-xl aspect-[3/4] animate-pulse" />
        ))}
      </div>
    );
  }

  // isError or empty — don't render the section at all
  if (!recs?.length) return null;

  const products = recs
    .map((r) => SEED_PRODUCTS.find((p) => p.id === r.productId))
    .filter(Boolean);

  if (!products.length) return null;

  return (
    <section className="mt-12">
      <h2 className="text-lg font-semibold mb-4">Frequently Bought Together</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {products.map((p) => (
          <ProductCard key={p!.id} product={p!} />
        ))}
      </div>
    </section>
  );
}
```

## SDK Track Errors (Fire-and-Forget)

Event tracking should never interrupt the user experience. Always swallow errors silently:

```typescript
// Always use .catch(() => {}) — never await without a try/catch
RecoLayer.track({ type: 'PRODUCT_VIEW', productId }).catch(() => {});

// Or:
void RecoLayer.track({ type: 'ADD_TO_CART', productId, quantity });
```

Never block a user interaction waiting for a tracking call to complete.

## Not Found

Product detail pages use Next.js `notFound()` for missing products:

```tsx
// app/products/[id]/page.tsx
import { notFound } from 'next/navigation';

export default function ProductPage({ params }: { params: { id: string } }) {
  const product = SEED_PRODUCTS.find((p) => p.id === params.id);

  if (!product) {
    notFound(); // renders the closest not-found.tsx (or Next.js default 404)
  }

  return <ProductDetail product={product} />;
}
```

Add a custom `app/not-found.tsx` for a branded 404 page:

```tsx
// app/not-found.tsx
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <h1 className="text-6xl font-bold text-gray-200">404</h1>
      <p className="text-gray-600 mt-4">Product not found.</p>
      <Link href="/products" className="mt-6 text-sm text-gray-900 underline">
        Browse all products
      </Link>
    </div>
  );
}
```

## Error Boundary

Wraps the recommendations section so a rendering error doesn't crash the product page:

```tsx
// app/products/[id]/page.tsx
import { ErrorBoundary } from '@/components/ErrorBoundary';

export default function ProductPage({ params }) {
  // ...
  return (
    <div>
      <ProductDetail product={product} />
      <ErrorBoundary fallback={null}>  {/* null = silent failure */}
        <RecommendedProducts productId={params.id} />
      </ErrorBoundary>
    </div>
  );
}
```
