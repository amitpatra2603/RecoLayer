# Integration Guide — SDK

## React (Next.js / CRA / Vite)

### 1. Install

```bash
npm install @recolayer/sdk
```

### 2. Initialise once at app root

```tsx
// app/layout.tsx (Next.js) or src/index.tsx (CRA/Vite)
'use client';

import { useEffect } from 'react';
import { RecoLayer } from '@recolayer/sdk';

export function SdkProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    RecoLayer.init({
      apiKey: process.env.NEXT_PUBLIC_RECOLAYER_API_KEY!,
    });
  }, []);

  return <>{children}</>;
}
```

### 3. Track events in components

```tsx
'use client';

import { useEffect } from 'react';
import { RecoLayer } from '@recolayer/sdk';

export function ProductDetailPage({ productId }: { productId: string }) {
  // Track page view on mount
  useEffect(() => {
    RecoLayer.track({ type: 'PRODUCT_VIEW', productId }).catch(() => {});
  }, [productId]);

  // Track add to cart
  const handleAddToCart = () => {
    addToCart(productId);
    RecoLayer.track({ type: 'ADD_TO_CART', productId, quantity: 1 }).catch(() => {});
  };

  return (
    <div>
      <button onClick={handleAddToCart}>Add to Cart</button>
    </div>
  );
}
```

### 4. Fetch recommendations

```tsx
'use client';

import { useState, useEffect } from 'react';
import { RecoLayer } from '@recolayer/sdk';
import type { RecommendedProduct } from '@recolayer/sdk';

export function Recommendations({ productId }: { productId: string }) {
  const [recs, setRecs] = useState<RecommendedProduct[]>([]);

  useEffect(() => {
    RecoLayer.getRecommendations({ productId, strategy: 'frequently_bought_together', limit: 4 })
      .then(setRecs)
      .catch(() => {});
  }, [productId]);

  if (!recs.length) return null;

  return (
    <div>
      <h3>Customers also bought</h3>
      {recs.map((r) => (
        <div key={r.productId}>{r.metadata?.name}</div>
      ))}
    </div>
  );
}
```

---

## Vue 3

```typescript
// src/plugins/recolayer.ts
import { RecoLayer } from '@recolayer/sdk';

export const recolayerPlugin = {
  install() {
    RecoLayer.init({ apiKey: import.meta.env.VITE_RECOLAYER_API_KEY });
  },
};

// src/main.ts
app.use(recolayerPlugin);
```

```vue
<!-- ProductPage.vue -->
<script setup lang="ts">
import { onMounted } from 'vue';
import { RecoLayer } from '@recolayer/sdk';

const props = defineProps<{ productId: string }>();

onMounted(() => {
  RecoLayer.track({ type: 'PRODUCT_VIEW', productId: props.productId }).catch(() => {});
});
</script>
```

---

## Vanilla HTML / Plain JavaScript

```html
<script type="module">
  import { RecoLayer } from 'https://cdn.recolayer.ai/sdk/latest/index.mjs';

  RecoLayer.init({ apiKey: 'rl_live_abc123' });

  // Track page view
  const productId = document.querySelector('[data-product-id]').dataset.productId;
  RecoLayer.track({ type: 'PRODUCT_VIEW', productId });

  // Fetch and display recommendations
  RecoLayer.getRecommendations({ productId, limit: 4 }).then((recs) => {
    const container = document.querySelector('#recommendations');
    recs.forEach((r) => {
      const el = document.createElement('div');
      el.textContent = r.metadata?.name ?? r.productId;
      container.appendChild(el);
    });
  });
</script>
```

---

## Shopify (Liquid + Script Tag)

```liquid
<!-- snippets/recolayer.liquid -->
<script src="{{ 'recolayer-sdk.min.js' | asset_url }}" defer></script>
<script>
  document.addEventListener('DOMContentLoaded', function () {
    RecoLayer.init({ apiKey: '{{ shop.metafields.recolayer.api_key | escape }}' });

    {% if product %}
    RecoLayer.track({
      type: 'PRODUCT_VIEW',
      productId: '{{ product.id }}',
    });
    {% endif %}

    {% if customer %}
    RecoLayer.identify('{{ customer.id }}');
    {% endif %}
  });
</script>
```

Include the snippet in your theme's `theme.liquid`:

```liquid
{% render 'recolayer' %}
```

---

## Identify on Login

Always call `identify()` after a successful login to link anonymous events to the user:

```typescript
async function onLoginSuccess(userId: string, token: string) {
  localStorage.setItem('access_token', token);
  RecoLayer.identify(userId);  // link session to user
}
```

Events tracked before `identify()` are associated with the session ID. After `identify()`, both the session ID and userId are sent, enabling cross-session personalisation.
