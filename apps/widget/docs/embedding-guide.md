# Embedding Guide — Widget

This guide is for **merchants** integrating the RecoLayer widget into their storefront.

## Prerequisites

- A RecoLayer account with a live API key (`rl_live_...`)
- A product ID from your catalog (the product currently being viewed)

## Option 1 — Script Tag (Any HTML Page)

Add the container div where you want the widget to appear. Then load the script and call `mount`:

```html
<!-- 1. Container where the widget renders -->
<div id="reco-widget"></div>

<!-- 2. Load the widget script (from CDN) -->
<script src="https://cdn.recolayer.ai/widget/latest/recolayer-widget.umd.js"></script>

<!-- 3. Mount the widget -->
<script>
  RecoLayerWidget.mount('#reco-widget', {
    apiKey: 'rl_live_YOUR_API_KEY',
    productId: 'CURRENT_PRODUCT_ID',   // the product on the current page
    strategy: 'frequently_bought_together',
    limit: 5,
    theme: 'light',   // 'light' | 'dark'
  });
</script>
```

If your template engine renders the product ID server-side:

```html
<!-- Shopify Liquid example -->
<div id="reco-widget"></div>
<script>
  RecoLayerWidget.mount('#reco-widget', {
    apiKey: '{{ shop.metafields.recolayer.api_key }}',
    productId: '{{ product.id }}',
  });
</script>
```

## Option 2 — ES Module (Bundled Storefront)

```typescript
import { mount, unmount } from '@recolayer/widget';

// On product page load
mount('#reco-widget', {
  apiKey: process.env.RECOLAYER_API_KEY,
  productId: currentProductId,
  theme: 'light',
});

// On page navigation (SPA)
unmount('#reco-widget');
```

## Option 3 — React Component

If your store runs on React (e.g., Hydrogen/Next.js):

```tsx
import { useEffect, useRef } from 'react';
import { mount, unmount } from '@recolayer/widget';

interface Props {
  productId: string;
}

export function RecommendationsWidget({ productId }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const id = `reco-${productId}`;
    ref.current.id = id;

    mount(`#${id}`, {
      apiKey: process.env.NEXT_PUBLIC_RECOLAYER_API_KEY!,
      productId,
      theme: 'light',
    });

    return () => unmount(`#${id}`);
  }, [productId]);

  return <div ref={ref} />;
}
```

## Configuration Options

| Option | Type | Default | Description |
|---|---|---|---|
| `apiKey` | `string` | required | Your live API key (`rl_live_...`) |
| `productId` | `string` | required | The product currently being viewed |
| `strategy` | `string` | `'frequently_bought_together'` | `'frequently_bought_together'` or `'similar_users'` |
| `limit` | `number` | `5` | How many recommendations to show |
| `theme` | `string` | `'light'` | `'light'` or `'dark'` |
| `title` | `string` | `'You may also like'` | Section heading |
| `onProductClick` | `function` | `undefined` | Called with `productId` when user clicks a recommendation |

## Handling Product Clicks

By default, clicking a recommended product does nothing — add an `onProductClick` handler to navigate:

```javascript
RecoLayerWidget.mount('#reco-widget', {
  apiKey: 'rl_live_...',
  productId: 'prod_123',
  onProductClick: (productId) => {
    window.location.href = `/products/${productId}`;
  },
});
```

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Widget shows nothing | API key invalid or inactive | Check key in RecoLayer dashboard → Settings |
| Widget shows "Loading..." indefinitely | CORS blocked | Ensure your domain is added to allowed origins in Settings |
| Widget appears but no products show | No interaction data yet | Seed some events via SDK first, or wait 24h for data |
| `window.RecoLayerWidget is undefined` | Script not loaded yet | Move script tag above the `mount()` call, or use `defer` + DOMContentLoaded |
