# Developer Guide — Dashboard

## Language Rules

- **TypeScript strict mode** — no `any` without justification
- **Functional components only** — no class components
- **Hooks over HOCs** — `useQuery`, `useState`, `useCallback`, not wrapper components
- No default exports for components shared across files (named exports are easier to refactor)
- Default exports only for `page.tsx` and `layout.tsx` (Next.js requires it)

## Adding a New Page

### 1. Create the page file

```tsx
// app/(dashboard)/subscriptions/page.tsx
import { SubscriptionTable } from '@/components/subscriptions/SubscriptionTable';

export const metadata = { title: 'Subscriptions — RecoLayer' };

export default function SubscriptionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Subscriptions</h1>
        <p className="text-sm text-gray-500">Manage your billing plan</p>
      </div>
      <SubscriptionTable />
    </div>
  );
}
```

Pages are server components by default — keep them thin. Push interactivity into client components.

### 2. Add to Sidebar

```tsx
// components/layout/Sidebar.tsx — add to the nav array
const nav = [
  // ...existing items
  { href: '/dashboard/subscriptions', label: 'Subscriptions', icon: CreditCard },
];
```

## Adding a New Component

### Data-fetching Component (client)

```tsx
// components/subscriptions/SubscriptionTable.tsx
'use client';

import { useSubscriptions } from '@/hooks/useSubscriptions';
import { Badge } from '@recolayer/ui';

export function SubscriptionTable() {
  const { data, isLoading, error } = useSubscriptions();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-40 text-gray-400">
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 text-red-700 rounded-lg text-sm">
        Failed to load subscriptions. Please refresh.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Plan</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Status</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Renewed</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {data?.map((sub) => (
            <SubscriptionRow key={sub.id} subscription={sub} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

### Pure Presentational Component (server-safe)

```tsx
// components/subscriptions/SubscriptionRow.tsx
import { Badge } from '@recolayer/ui';
import { formatRelativeTime } from '@recolayer/utils';
import type { Subscription } from '@recolayer/types';

interface Props {
  subscription: Subscription;
}

// No 'use client' — purely renders props
export function SubscriptionRow({ subscription }: Props) {
  return (
    <tr className="hover:bg-gray-50">
      <td className="px-4 py-3 font-medium text-gray-900">{subscription.plan}</td>
      <td className="px-4 py-3">
        <Badge variant={subscription.status === 'active' ? 'success' : 'danger'}>
          {subscription.status}
        </Badge>
      </td>
      <td className="px-4 py-3 text-gray-500">
        {formatRelativeTime(subscription.createdAt)}
      </td>
    </tr>
  );
}
```

## React Query Hook Template

```typescript
// hooks/useSubscriptions.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { subscriptionApi } from '@/lib/api';
import type { Subscription } from '@recolayer/types';

export function useSubscriptions() {
  return useQuery<Subscription[]>({
    queryKey: ['subscriptions'],
    queryFn: () => subscriptionApi.list(),
    staleTime: 60_000,
  });
}

export function useCancelSubscription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => subscriptionApi.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
    },
  });
}
```

## API Module Template

```typescript
// Add to lib/api.ts
export const subscriptionApi = {
  list: (): Promise<Subscription[]> =>
    apiClient.get('/subscriptions'),

  cancel: (id: string): Promise<Subscription> =>
    apiClient.delete(`/subscriptions/${id}`),
};
```

## Zustand Store Template

```typescript
// store/ui.store.ts
import { create } from 'zustand';

interface UiState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));
```

## Form Pattern

```tsx
'use client';

import { useState } from 'react';
import { useCreateProduct } from '@/hooks/useCatalog';
import { Button } from '@recolayer/ui';

export function ProductForm() {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const createProduct = useCreateProduct();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await createProduct.mutateAsync({ name, price: Number(price) });
    setName('');
    setPrice('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>
      <Button type="submit" loading={createProduct.isPending}>
        Create Product
      </Button>
      {createProduct.isError && (
        <p className="text-sm text-red-600">Failed to create product. Try again.</p>
      )}
    </form>
  );
}
```

## Tailwind Conventions

```tsx
// Spacing: always use Tailwind scale (4, 6, 8...) not arbitrary values
// Good
className="space-y-6 px-4 py-8"

// Bad — arbitrary values signal a design deviation
className="px-[17px]"

// Conditional classes: use clsx/cn
import { clsx } from 'clsx';

className={clsx(
  'px-4 py-2 rounded-lg',
  active && 'bg-primary-50 text-primary-700',
  !active && 'text-gray-600 hover:bg-gray-50',
)}
```

## Naming Conventions

| Type | Convention | Example |
|---|---|---|
| Component | PascalCase | `ProductTable` |
| File | PascalCase | `ProductTable.tsx` |
| Hook | camelCase + use prefix | `useSubscriptions` |
| Store | camelCase + Store suffix | `useAuthStore` |
| API module | camelCase + Api suffix | `subscriptionApi` |
| CSS class | Tailwind only — no custom classes | — |
| Type/Interface | PascalCase | `SubscriptionRow` |
| Prop interface | `Props` (local) | `interface Props { ... }` |
