# Testing — Store

## Stack

| Type | Tool |
|---|---|
| Component tests | Jest + React Testing Library |
| Store tests | Jest (pure Zustand, no render) |
| Mock SDK | jest.mock |
| Coverage | Jest `--coverage` |

## Running Tests

```bash
pnpm nx test store
pnpm nx test store --watch
```

## Cart Store Tests

The cart store is plain JavaScript state — test it directly without rendering:

```typescript
// store/cart.store.test.ts
import { useCartStore } from './cart.store';
import { SEED_PRODUCTS } from '@/lib/seed-products';

const product = SEED_PRODUCTS[0];

beforeEach(() => {
  useCartStore.getState().clear();
});

describe('cart store', () => {
  it('adds a new item', () => {
    useCartStore.getState().addItem(product, 1);
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].quantity).toBe(1);
  });

  it('increments quantity when adding the same product twice', () => {
    useCartStore.getState().addItem(product, 1);
    useCartStore.getState().addItem(product, 2);
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].quantity).toBe(3);
  });

  it('removes an item', () => {
    useCartStore.getState().addItem(product, 1);
    useCartStore.getState().removeItem(product.id);
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('calculates total', () => {
    useCartStore.getState().addItem(product, 2);
    expect(useCartStore.getState().total()).toBe(product.price * 2);
  });

  it('removes item when quantity set to 0', () => {
    useCartStore.getState().addItem(product, 1);
    useCartStore.getState().updateQuantity(product.id, 0);
    expect(useCartStore.getState().items).toHaveLength(0);
  });
});
```

## Component Test — ProductCard

```tsx
// components/product/ProductCard.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductCard } from './ProductCard';
import { useCartStore } from '@/store/cart.store';
import { SEED_PRODUCTS } from '@/lib/seed-products';

const product = SEED_PRODUCTS[0];

jest.mock('@recolayer/sdk', () => ({
  RecoLayer: { track: jest.fn().mockResolvedValue(undefined) },
}));

beforeEach(() => useCartStore.getState().clear());

describe('ProductCard', () => {
  it('renders product name and price', () => {
    render(<ProductCard product={product} />);
    expect(screen.getByText(product.name)).toBeInTheDocument();
  });

  it('adds product to cart on button click', async () => {
    const user = userEvent.setup();
    render(<ProductCard product={product} />);

    await user.click(screen.getByRole('button', { name: /add to cart/i }));
    expect(useCartStore.getState().items).toHaveLength(1);
  });
});
```

## Recommendations Hook Test

```typescript
// hooks/useRecommendations.test.ts
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useRecommendations } from './useRecommendations';

jest.mock('@recolayer/sdk', () => ({
  RecoLayer: {
    getRecommendations: jest.fn().mockResolvedValue([
      { productId: 'prod_002', score: 0.9, metadata: {} },
    ]),
  },
}));

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

describe('useRecommendations', () => {
  it('returns recommendations', async () => {
    const { result } = renderHook(() => useRecommendations('prod_001'), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(1);
  });

  it('is disabled when productId is empty', () => {
    const { result } = renderHook(() => useRecommendations(''), { wrapper });
    expect(result.current.fetchStatus).toBe('idle');
  });
});
```

## Test Conventions

- Always clear cart state in `beforeEach` to avoid test bleed
- Mock `@recolayer/sdk` at module level — never let tests hit the real API
- Seed products (`SEED_PRODUCTS`) are safe to use in tests — they're static data
