# Developer Guide — Widget

## Language Rules

- **TypeScript strict mode** — no `any`
- **Functional components only** — no class components
- **Inline styles only** — no Tailwind, no CSS modules, no external stylesheets
- Keep the bundle small — every dependency you add gets shipped to every merchant's customer

## Adding a Widget Feature

### 1. Extend WidgetOptions

```typescript
// src/types.ts
export interface WidgetOptions {
  apiKey: string;
  productId: string;
  strategy?: 'frequently_bought_together' | 'similar_users';
  limit?: number;
  theme?: 'light' | 'dark';
  title?: string;         // ← new optional prop
  onProductClick?: (productId: string) => void;  // ← new callback
}
```

### 2. Update the component

```tsx
// src/components/RecommendationWidget.tsx
'use client';

import { useState, useEffect } from 'react';
import type { WidgetOptions, RecommendedProduct } from '../types';

interface Props extends WidgetOptions {}

export function RecommendationWidget({
  apiKey,
  productId,
  strategy = 'frequently_bought_together',
  limit = 5,
  theme = 'light',
  title = 'You may also like',
  onProductClick,
}: Props) {
  const [products, setProducts] = useState<RecommendedProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const url = new URL(`${process.env.VITE_API_URL}/recommendations`);
        url.searchParams.set('productId', productId);
        url.searchParams.set('strategy', strategy);
        url.searchParams.set('limit', String(limit));

        const res = await fetch(url.toString(), {
          headers: { 'x-api-key': apiKey },
        });

        if (!res.ok) return;

        const data = await res.json();
        if (!cancelled) setProducts(data);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [apiKey, productId, strategy, limit]);

  const bg = theme === 'dark' ? '#1a1a1a' : '#ffffff';
  const text = theme === 'dark' ? '#f5f5f5' : '#111111';
  const subtext = theme === 'dark' ? '#999999' : '#6b7280';

  if (loading) {
    return (
      <div style={{ padding: '16px', fontFamily: 'system-ui, sans-serif', color: subtext }}>
        Loading recommendations...
      </div>
    );
  }

  if (!products.length) return null;

  return (
    <div style={{ backgroundColor: bg, color: text, padding: '16px', borderRadius: '12px', fontFamily: 'system-ui, sans-serif' }}>
      <p style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>{title}</p>
      <div style={{ display: 'flex', gap: '12px', overflowX: 'auto' }}>
        {products.map((p) => (
          <ProductCard
            key={p.productId}
            product={p}
            theme={theme}
            onClick={onProductClick}
          />
        ))}
      </div>
    </div>
  );
}
```

### 3. Add a sub-component

Keep sub-components in `src/components/`. Always use inline styles:

```tsx
// src/components/ProductCard.tsx
import type { RecommendedProduct, WidgetOptions } from '../types';

interface Props {
  product: RecommendedProduct;
  theme: WidgetOptions['theme'];
  onClick?: (id: string) => void;
}

export function ProductCard({ product, theme, onClick }: Props) {
  const border = theme === 'dark' ? '#333' : '#e5e7eb';
  const text = theme === 'dark' ? '#f5f5f5' : '#111';
  const sub = theme === 'dark' ? '#aaa' : '#6b7280';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onClick?.(product.productId)}
      style={{
        minWidth: '120px',
        padding: '12px',
        border: `1px solid ${border}`,
        borderRadius: '8px',
        cursor: 'pointer',
        flexShrink: 0,
      }}
    >
      {product.metadata?.imageUrl && (
        <img
          src={product.metadata.imageUrl}
          alt={product.metadata.name ?? ''}
          style={{ width: '100%', aspectRatio: '1', objectFit: 'contain' }}
        />
      )}
      <p style={{ fontSize: '13px', fontWeight: 500, color: text, marginTop: '8px' }}>
        {product.metadata?.name}
      </p>
      {product.metadata?.price != null && (
        <p style={{ fontSize: '12px', color: sub, marginTop: '2px' }}>
          {(product.metadata.price / 100).toFixed(2)}
        </p>
      )}
    </div>
  );
}
```

## Cancellation Pattern

Always cancel async operations in `useEffect` cleanup — prevents state updates on unmounted widgets:

```typescript
useEffect(() => {
  let cancelled = false;

  async function load() {
    const data = await fetchSomething();
    if (!cancelled) setState(data);    // guard before every setState
  }

  load();
  return () => { cancelled = true; };  // cleanup sets the flag
}, [dep]);
```

## Building

```bash
pnpm nx build widget
# Output: apps/widget/dist/
```

## Testing the Widget Locally

```html
<!-- test/index.html -->
<div id="reco-widget" style="max-width: 600px; margin: 40px auto;"></div>

<script type="module">
  import { mount } from '../dist/recolayer-widget.mjs';
  mount('#reco-widget', {
    apiKey: 'rl_test_key',
    productId: 'prod_001',
    theme: 'light',
  });
</script>
```

Open with `pnpm nx preview widget` or any static file server.
