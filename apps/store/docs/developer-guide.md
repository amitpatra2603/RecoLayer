# Developer Guide — Store

## Language Rules

- **TypeScript strict mode** — no `any`
- **Functional components only** — no class components
- **No mutations** — always return new state from cart operations
- Pages are server components by default; add `'use client'` only when needed

## Adding a Product

Add to `lib/seed-products.ts`:

```typescript
// lib/seed-products.ts
import type { Product } from '@recolayer/types';

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod_001',
    tenantId: 'tenant_demo',
    name: 'iPhone 15 Pro',
    description: '6.1-inch display, A17 Pro chip, Titanium design',
    price: 134900,
    imageUrl: '/images/iphone15pro.jpg',
    category: 'Smartphones',
    metadata: { color: 'Natural Titanium', storage: '256GB' },
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  // Add new product here
  {
    id: 'prod_009',
    tenantId: 'tenant_demo',
    name: 'AirTag 4-Pack',
    description: 'Track and find your belongings',
    price: 9900,
    imageUrl: '/images/airtag.jpg',
    category: 'Accessories',
    metadata: {},
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];
```

The product detail page is statically generated — run `pnpm build` to generate the new route. In dev mode, dynamic rendering handles it automatically.

## Adding a Page

```tsx
// app/wishlist/page.tsx
import { WishlistItems } from '@/components/wishlist/WishlistItems';

export const metadata = { title: 'Wishlist — RecoLayer Store' };

export default function WishlistPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Wishlist</h1>
      <WishlistItems />
    </div>
  );
}
```

## Product Card Component

```tsx
// components/product/ProductCard.tsx
import Link from 'next/link';
import Image from 'next/image';
import type { Product } from '@recolayer/types';
import { formatCurrency } from '@recolayer/utils';
import { AddToCartButton } from './AddToCartButton';

interface Props {
  product: Product;
}

export function ProductCard({ product }: Props) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      <Link href={`/products/${product.id}`}>
        <div className="relative aspect-square bg-gray-50">
          <Image
            src={product.imageUrl ?? '/images/placeholder.jpg'}
            alt={product.name}
            fill
            className="object-contain p-4"
          />
        </div>
        <div className="p-4">
          <p className="text-xs text-gray-400 uppercase tracking-wide">{product.category}</p>
          <h3 className="font-medium text-gray-900 mt-1 line-clamp-2">{product.name}</h3>
          <p className="text-lg font-bold text-gray-900 mt-2">{formatCurrency(product.price)}</p>
        </div>
      </Link>
      <div className="px-4 pb-4">
        <AddToCartButton product={product} />
      </div>
    </div>
  );
}
```

## Cart Interaction Component

```tsx
// components/product/AddToCartButton.tsx
'use client';

import { useCartStore } from '@/store/cart.store';
import { RecoLayer } from '@recolayer/sdk';
import type { Product } from '@recolayer/types';

interface Props {
  product: Product;
}

export function AddToCartButton({ product }: Props) {
  const addItem = useCartStore((s) => s.addItem);

  const handleAdd = () => {
    addItem(product, 1);
    RecoLayer.track({ type: 'ADD_TO_CART', productId: product.id, quantity: 1 }).catch(() => {});
  };

  return (
    <button
      onClick={handleAdd}
      className="w-full py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
    >
      Add to Cart
    </button>
  );
}
```

## Recommendations Hook

```typescript
// hooks/useRecommendations.ts
import { useQuery } from '@tanstack/react-query';
import { RecoLayer } from '@recolayer/sdk';
import type { RecommendationStrategy } from '@recolayer/types';

export function useRecommendations(
  productId: string,
  strategy: RecommendationStrategy = 'frequently_bought_together',
  limit = 4,
) {
  return useQuery({
    queryKey: ['recommendations', productId, strategy],
    queryFn: () => RecoLayer.getRecommendations({ productId, strategy, limit }),
    staleTime: 5 * 60_000,
    enabled: !!productId,
  });
}
```

## Cart Store

```typescript
// store/cart.store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '@recolayer/types';

interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
  total: () => number;
  count: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, quantity = 1) =>
        set((s) => {
          const existing = s.items.find((i) => i.product.id === product.id);
          if (existing) {
            return {
              items: s.items.map((i) =>
                i.product.id === product.id
                  ? { ...i, quantity: i.quantity + quantity }
                  : i,
              ),
            };
          }
          return { items: [...s.items, { product, quantity }] };
        }),

      removeItem: (productId) =>
        set((s) => ({ items: s.items.filter((i) => i.product.id !== productId) })),

      updateQuantity: (productId, quantity) =>
        set((s) => ({
          items:
            quantity <= 0
              ? s.items.filter((i) => i.product.id !== productId)
              : s.items.map((i) =>
                  i.product.id === productId ? { ...i, quantity } : i,
                ),
        })),

      clear: () => set({ items: [] }),

      total: () => get().items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),

      count: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: 'cart' },
  ),
);
```

## Naming Conventions

| Type | Convention | Example |
|---|---|---|
| Component | PascalCase | `ProductCard` |
| Hook | camelCase + use | `useRecommendations` |
| Store | camelCase + Store suffix | `useCartStore` |
| Seed data | SCREAMING_SNAKE_CASE constant | `SEED_PRODUCTS` |
| Product ID | `prod_NNN` | `prod_001` |
