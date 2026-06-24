# Developer Guide — SDK

## Class Architecture

The SDK exposes a singleton instance `RecoLayer` of the `RecoLayerSDK` class. The singleton pattern ensures one shared session ID and config across a page:

```typescript
// sdk.ts — class definition
export class RecoLayerSDK {
  private apiKey = '';
  private baseUrl = '';
  private sessionId: string | null = null;

  init(config: SdkConfig): void { ... }
  track(event: TrackEventPayload): Promise<void> { ... }
  getRecommendations(req: RecommendationRequest): Promise<RecommendedProduct[]> { ... }
  identify(userId: string): void { ... }
  getSessionId(): string { ... }
}

// Singleton export — consumers import this, not the class
export const RecoLayer = new RecoLayerSDK();
```

Consumers should never instantiate `RecoLayerSDK` directly — always use `RecoLayer`.

## Extending the SDK

### Adding a new method

```typescript
// sdk.ts — add to the class body
async getRelated(productId: string, limit = 5): Promise<RecommendedProduct[]> {
  this.assertInitialised();
  const url = new URL(`${this.baseUrl}/recommendations`);
  url.searchParams.set('productId', productId);
  url.searchParams.set('strategy', 'similar_products');
  url.searchParams.set('limit', String(limit));

  const res = await fetch(url.toString(), {
    headers: { 'x-api-key': this.apiKey },
  });

  if (!res.ok) {
    throw new SdkError(`getRelated failed: ${res.status}`);
  }

  return res.json();
}
```

Always add `this.assertInitialised()` at the top of methods that require an API key.

### Private guard method

```typescript
private assertInitialised(): void {
  if (!this.apiKey) {
    throw new Error('RecoLayer SDK not initialised. Call RecoLayer.init() first.');
  }
}
```

## TypeScript Patterns

### SdkConfig type

```typescript
// types.ts
export interface SdkConfig {
  apiKey: string;
  baseUrl?: string;   // defaults to https://api.recolayer.ai/api/v1
}
```

### Error type

```typescript
export class SdkError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
  ) {
    super(message);
    this.name = 'SdkError';
  }
}
```

Use `SdkError` for all thrown errors so consumers can `instanceof SdkError` check.

## Session ID

The session ID is stored in `sessionStorage` and auto-generated on first access. It is sent with every event to link interactions from the same browser session:

```typescript
getSessionId(): string {
  if (!this.sessionId) {
    const stored = sessionStorage.getItem('rl_session_id');
    this.sessionId = stored ?? this.generateId();
    if (!stored) sessionStorage.setItem('rl_session_id', this.sessionId);
  }
  return this.sessionId;
}

private generateId(): string {
  return `rl_sess_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}
```

## Building

```bash
pnpm nx build sdk

# Output:
# apps/sdk/dist/index.cjs   ← require('@recolayer/sdk')
# apps/sdk/dist/index.mjs   ← import from '@recolayer/sdk'
# apps/sdk/dist/index.d.ts  ← TypeScript types
```

tsup config (`tsup.config.ts`):

```typescript
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  minify: false,   // consumers' bundlers minify
});
```

## Testing

```bash
pnpm nx test sdk
```

Use `jest.spyOn(global, 'fetch')` to mock HTTP calls — never hit the real API in tests.

```typescript
// sdk.test.ts
import { RecoLayer } from './sdk';

describe('RecoLayerSDK', () => {
  beforeEach(() => {
    RecoLayer.init({ apiKey: 'rl_test_abc', baseUrl: 'http://localhost:3001/api/v1' });
    jest.spyOn(global, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200 }),
    );
  });

  afterEach(() => jest.restoreAllMocks());

  it('throws if not initialised', () => {
    const fresh = new (RecoLayer.constructor as any)();
    expect(() => fresh.track({ type: 'PRODUCT_VIEW', productId: 'x' })).toThrow();
  });

  it('sends x-api-key header on track', async () => {
    await RecoLayer.track({ type: 'PRODUCT_VIEW', productId: 'prod_001' });
    const [, opts] = (fetch as jest.Mock).mock.calls[0];
    expect(opts.headers['x-api-key']).toBe('rl_test_abc');
  });
});
```
