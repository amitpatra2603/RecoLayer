# Error Handling — Dashboard

## Error Layers

```
API Error (network / 4xx / 5xx)
  → Axios interceptor (401 → redirect to login)
  → React Query error state (isError, error)
  → Component renders error UI

Runtime Error (uncaught JS)
  → Error Boundary → fallback UI

Validation Error (form)
  → inline field messages
```

## API Error Handling via React Query

React Query captures API errors in `error` and `isError`. Display inline in the component:

```tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/lib/api';

export function AnalyticsChart() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: () => analyticsApi.getOverview(),
    retry: 2,              // retry twice before showing error
    staleTime: 5 * 60_000,
  });

  if (isLoading) return <ChartSkeleton />;

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-40 gap-3 text-sm text-gray-500">
        <p>Failed to load analytics data.</p>
        <button
          onClick={() => refetch()}
          className="px-3 py-1.5 bg-gray-100 rounded-lg hover:bg-gray-200 text-gray-700"
        >
          Try again
        </button>
      </div>
    );
  }

  return <Chart data={data} />;
}
```

## Mutation Error Handling

```tsx
'use client';

import { useState } from 'react';
import { useCreateProduct } from '@/hooks/useCatalog';

export function ProductForm() {
  const createProduct = useCreateProduct();

  const handleSubmit = async (data: FormData) => {
    try {
      await createProduct.mutateAsync(data);
      // success — show toast or reset form
    } catch (err) {
      // React Query also sets createProduct.isError
      // but you can catch here for fine-grained handling
      console.error('Create product failed:', err);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* fields */}
      <button type="submit" disabled={createProduct.isPending}>
        {createProduct.isPending ? 'Saving...' : 'Create'}
      </button>

      {createProduct.isError && (
        <p className="text-sm text-red-600 mt-2">
          {getErrorMessage(createProduct.error)}
        </p>
      )}
    </form>
  );
}
```

## Error Message Utility

Extract the API's error message from Axios error responses:

```typescript
// lib/errors.ts
import { AxiosError } from 'axios';

export function getErrorMessage(err: unknown): string {
  if (err instanceof AxiosError) {
    const data = err.response?.data;
    if (typeof data?.message === 'string') return data.message;
    if (Array.isArray(data?.message)) return data.message.join(', ');
    return err.message;
  }
  if (err instanceof Error) return err.message;
  return 'An unexpected error occurred';
}
```

## Error Boundary

Catches unhandled rendering errors and shows a fallback:

```tsx
// components/ErrorBoundary.tsx
'use client';

import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="p-6 bg-red-50 border border-red-200 rounded-xl">
          <p className="font-semibold text-red-700">Something went wrong</p>
          <p className="text-sm text-red-600 mt-1">{this.state.error?.message}</p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="mt-3 text-sm text-red-700 underline"
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
```

Use in layouts around sections that might fail:

```tsx
// app/(dashboard)/layout.tsx
<ErrorBoundary fallback={<p>Dashboard failed to load</p>}>
  <main>{children}</main>
</ErrorBoundary>
```

## 401 Auto-Redirect

The Axios error interceptor in `lib/api.ts` handles session expiry transparently:

```typescript
apiClient.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
      window.location.href = '/login';   // hard redirect to clear React state
    }
    return Promise.reject(err);
  },
);
```

## Loading States

Always show a skeleton or spinner while loading — never blank screens:

```tsx
// Skeleton for cards
function CardSkeleton() {
  return (
    <div className="bg-white p-5 rounded-xl border border-gray-200 animate-pulse">
      <div className="h-3 bg-gray-200 rounded w-1/2 mb-3" />
      <div className="h-7 bg-gray-200 rounded w-1/3" />
    </div>
  );
}

// Usage
if (isLoading) return <div className="grid grid-cols-4 gap-4">{Array(4).fill(0).map((_, i) => <CardSkeleton key={i} />)}</div>;
```
