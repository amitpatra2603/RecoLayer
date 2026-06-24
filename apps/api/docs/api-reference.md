# API Reference

Base URL: `http://localhost:3001/api/v1` (dev) | `https://api.recolayer.ai/api/v1` (prod)

Interactive docs: `http://localhost:3001/api/docs` (Swagger UI, dev only)

## Authentication

Two auth schemes depending on the endpoint:

| Scheme | Header | Used for |
|---|---|---|
| JWT Bearer | `Authorization: Bearer <token>` | Dashboard (merchant-facing) |
| API Key | `x-api-key: rl_<key>` | SDK / Widget (end-user-facing) |

---

## Auth

### POST /auth/register

Create user + tenant in one step.

**Request**
```json
{
  "name": "John Doe",
  "email": "john@acme.com",
  "password": "SecurePassword123!",
  "tenantName": "Acme Store"
}
```

**Response 201**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Errors:** `400` validation, `409` email already registered

---

### POST /auth/login

**Request**
```json
{ "email": "john@acme.com", "password": "SecurePassword123!" }
```

**Response 200**
```json
{ "accessToken": "...", "refreshToken": "..." }
```

**Errors:** `401` invalid credentials

---

### POST /auth/refresh

Exchange refresh token for new token pair.

**Request**
```json
{ "refreshToken": "eyJhbGci..." }
```

**Response 200:** same shape as login

---

## Tenant

All routes require `Authorization: Bearer <token>`.

### GET /tenant

Get current tenant.

**Response 200**
```json
{
  "id": "uuid",
  "name": "Acme Store",
  "slug": "acme-store",
  "plan": "starter",
  "isActive": true,
  "website": "https://acme.com",
  "createdAt": "2026-06-22T00:00:00.000Z"
}
```

---

### GET /tenant/api-keys

List all API keys.

**Response 200**
```json
[
  {
    "id": "uuid",
    "name": "Production Key",
    "key": "rl_abc123...",
    "isActive": true,
    "lastUsedAt": "2026-06-22T10:00:00.000Z",
    "createdAt": "2026-06-22T00:00:00.000Z"
  }
]
```

---

### POST /tenant/api-keys

**Request**
```json
{ "name": "Production Key" }
```

**Response 201**
```json
{ "id": "uuid", "key": "rl_abc123...", "name": "Production Key", "isActive": true }
```

---

### DELETE /tenant/api-keys/:id

Revokes a key. Returns `200 OK`.

---

## Catalog

All routes require `Authorization: Bearer <token>`.

### POST /catalog/products

**Request**
```json
{
  "name": "iPhone 15 Pro",
  "description": "Latest Apple smartphone",
  "price": 134900.00,
  "imageUrl": "https://cdn.acme.com/iphone.jpg",
  "categoryId": "uuid",
  "externalId": "SKU-001",
  "metadata": { "brand": "Apple", "color": "Titanium" }
}
```

**Response 201** — the created Product object

---

### GET /catalog/products

**Query params:** `page` (default: 1), `limit` (default: 20)

**Response 200**
```json
{
  "items": [ { "id": "uuid", "name": "iPhone 15 Pro", "price": 134900, ... } ],
  "total": 150,
  "page": 1,
  "limit": 20,
  "totalPages": 8
}
```

---

### GET /catalog/products/:id

**Response 200** — Product with `category` relation populated

**Errors:** `404` not found

---

### PUT /catalog/products/:id

Partial update — only send fields to change.

**Response 200** — updated Product

---

### DELETE /catalog/products/:id

Soft-deletes (sets `isActive: false`). Returns `200 OK`.

---

## Events

Requires `x-api-key` header.

### POST /events

**Headers**
```
x-api-key: rl_your_api_key
Content-Type: application/json
```

**Request**
```json
{
  "type": "PRODUCT_VIEW",
  "userId": "user_external_id",
  "sessionId": "session_abc",
  "productId": "product_uuid",
  "metadata": { "page": "product_detail", "referrer": "search" }
}
```

**Event types:** `PAGE_VIEW` | `PRODUCT_VIEW` | `SEARCH` | `CLICK` | `WISHLIST` | `ADD_TO_CART` | `REMOVE_FROM_CART` | `PURCHASE`

**Response 201** — the created Event object

**Errors:** `401` invalid/missing API key, `400` invalid event type

---

## Recommendations

Requires `x-api-key` header.

### GET /recommendations

**Query params:**
- `userId` *(required)* — your platform's user identifier
- `productId` *(optional)* — current product for FBT recommendations
- `limit` *(optional, default: 10)* — max results

**Example**
```
GET /api/v1/recommendations?userId=user_123&productId=p_iphone&limit=5
x-api-key: rl_your_api_key
```

**Response 200**
```json
[
  { "productId": "uuid-airpods", "score": 142, "strategy": "frequently_bought_together" },
  { "productId": "uuid-case",    "score": 98,  "strategy": "similar_users" },
  { "productId": "uuid-charger", "score": 67,  "strategy": "frequently_bought_together" }
]
```

Scores are relative — higher = stronger signal. Use them for sorting only.

---

## Analytics

Requires `Authorization: Bearer <token>`.

### GET /analytics/overview

**Query params:** `days` (default: 30)

**Response 200**
```json
{
  "eventStats": [
    { "type": "PRODUCT_VIEW", "count": "1523" },
    { "type": "ADD_TO_CART", "count": "234" },
    { "type": "PURCHASE", "count": "67" }
  ],
  "topProducts": [
    { "productId": "uuid", "views": "312" }
  ],
  "period": { "days": 30, "since": "2026-05-22T..." }
}
```

---

### GET /analytics/recommendations

**Query params:** `days` (default: 30)

**Response 200**
```json
{
  "clicks": { "recommendationClicks": "89" },
  "period": { "days": 30 }
}
```

---

## Health

### GET /health

No auth required.

**Response 200**
```json
{ "status": "ok", "timestamp": "2026-06-22T10:00:00.000Z" }
```
