# RecoLayer SDK

TypeScript SDK for sending events and fetching recommendations from the RecoLayer API. Distributed as a dual-format package (CJS + ESM) for use in any JavaScript environment.

## Stack

| Layer | Technology |
|---|---|
| Language | TypeScript 5 (strict) |
| Build | tsup (CJS + ESM + .d.ts) |
| Runtime | Browser (sessionStorage) + Node.js |
| Tests | Vitest |

## Build Outputs

```
dist/
├── index.cjs      ← CommonJS (require)
├── index.mjs      ← ESM (import)
└── index.d.ts     ← TypeScript declarations
```

## Installation

```bash
npm install @recolayer/sdk
# or
pnpm add @recolayer/sdk
```

## Quick Start

```typescript
import { RecoLayer } from '@recolayer/sdk';

// Initialize once at app root
RecoLayer.init({ apiKey: 'rl_live_abc123', baseUrl: 'https://api.recolayer.ai' });

// Track events
await RecoLayer.track({ type: 'PRODUCT_VIEW', productId: 'prod_123' });
await RecoLayer.track({ type: 'ADD_TO_CART', productId: 'prod_123', quantity: 2 });

// Get recommendations
const recs = await RecoLayer.getRecommendations({
  productId: 'prod_123',
  strategy: 'frequently_bought_together',
  limit: 5,
});
```

## Docs

| File | What it covers |
|---|---|
| [developer-guide.md](./developer-guide.md) | SDK class internals, extending, TypeScript patterns |
| [api-reference.md](./api-reference.md) | Full API: init, track, getRecommendations, identify |
| [integration-guide.md](./integration-guide.md) | React, Vue, plain HTML integration examples |
