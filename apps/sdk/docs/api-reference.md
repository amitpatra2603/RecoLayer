# API Reference — SDK

## `RecoLayer.init(config)`

Initialises the SDK. Must be called once before any other method.

```typescript
RecoLayer.init({
  apiKey: 'rl_live_abc123',
  baseUrl: 'https://api.recolayer.ai/api/v1',  // optional, defaults to production
});
```

| Parameter | Type | Required | Description |
|---|---|---|---|
| `apiKey` | `string` | yes | API key from the RecoLayer dashboard |
| `baseUrl` | `string` | no | Custom API endpoint, defaults to `https://api.recolayer.ai/api/v1` |

---

## `RecoLayer.track(event)`

Sends a user interaction event to RecoLayer. Returns a promise — call without `await` for fire-and-forget.

```typescript
await RecoLayer.track({
  type: 'PRODUCT_VIEW',
  productId: 'prod_123',
});
```

### Event Types

#### PRODUCT_VIEW
```typescript
RecoLayer.track({ type: 'PRODUCT_VIEW', productId: 'prod_123' });
```

#### CLICK
```typescript
RecoLayer.track({ type: 'CLICK', productId: 'prod_123' });
```

#### ADD_TO_CART
```typescript
RecoLayer.track({ type: 'ADD_TO_CART', productId: 'prod_123', quantity: 2 });
```

| Extra field | Type | Default |
|---|---|---|
| `quantity` | `number` | `1` |

#### WISHLIST
```typescript
RecoLayer.track({ type: 'WISHLIST', productId: 'prod_123' });
```

#### PURCHASE
```typescript
RecoLayer.track({
  type: 'PURCHASE',
  productId: 'prod_123',
  quantity: 1,
  price: 134900,   // in paise / cents
});
```

| Extra field | Type | Required |
|---|---|---|
| `quantity` | `number` | no |
| `price` | `number` | no |

#### SEARCH
```typescript
RecoLayer.track({ type: 'SEARCH', query: 'iphone 15' });
```

| Extra field | Type | Required |
|---|---|---|
| `query` | `string` | yes |

---

## `RecoLayer.getRecommendations(request)`

Fetches personalised product recommendations.

```typescript
const recs = await RecoLayer.getRecommendations({
  productId: 'prod_123',
  strategy: 'frequently_bought_together',
  limit: 5,
});
```

### Parameters

| Parameter | Type | Default | Description |
|---|---|---|---|
| `productId` | `string` | required | Source product for recommendations |
| `strategy` | `string` | `'frequently_bought_together'` | See strategies below |
| `limit` | `number` | `10` | Max recommendations to return |
| `userId` | `string` | `undefined` | Filter by user (optional) |

### Strategies

| Strategy | Description |
|---|---|
| `frequently_bought_together` | Products co-purchased with the source product |
| `similar_users` | Products liked by users with similar behaviour |

### Response

```typescript
interface RecommendedProduct {
  productId: string;
  score: number;          // 0–1 relevance score
  strategy: string;
  metadata?: {
    name?: string;
    price?: number;
    imageUrl?: string;
    category?: string;
  };
}
```

Example:
```json
[
  { "productId": "prod_002", "score": 0.92, "strategy": "frequently_bought_together", "metadata": { "name": "AirPods Pro" } },
  { "productId": "prod_003", "score": 0.78, "strategy": "frequently_bought_together", "metadata": { "name": "MagSafe Charger" } }
]
```

---

## `RecoLayer.identify(userId)`

Associates the current session with a known user ID (e.g. after login). Subsequent events will include the userId.

```typescript
RecoLayer.identify('user_abc123');
```

Call after login. Events tracked before `identify()` are anonymous but still linked to the session ID.

---

## `RecoLayer.getSessionId()`

Returns the current session ID (auto-generated, stored in sessionStorage).

```typescript
const sessionId = RecoLayer.getSessionId();
// 'rl_sess_4x7abc_1719000000000'
```

Useful for debugging or correlating events in your own analytics.

---

## Error Handling

All async methods throw `SdkError` on network failures or API errors:

```typescript
import { RecoLayer, SdkError } from '@recolayer/sdk';

try {
  const recs = await RecoLayer.getRecommendations({ productId: 'prod_123' });
} catch (err) {
  if (err instanceof SdkError) {
    console.warn(`Recommendations unavailable (${err.statusCode}): ${err.message}`);
  }
}
```

For event tracking, silently ignore errors (tracking should never break the UX):

```typescript
RecoLayer.track({ type: 'PRODUCT_VIEW', productId }).catch(() => {});
```
