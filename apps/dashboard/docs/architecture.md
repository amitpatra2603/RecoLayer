# Architecture — Dashboard

## App Router Structure

Next.js 14 App Router organises routes as a file hierarchy. Each `page.tsx` is a route segment, each `layout.tsx` wraps all routes in a subtree.

```
app/
├── layout.tsx          ← Root: fonts, global CSS, <Providers>
├── page.tsx            ← / → redirect to /dashboard
├── providers.tsx       ← QueryClient setup (client component)
├── globals.css
│
├── (auth)/             ← Route group — no shared layout
│   └── login/
│       └── page.tsx    ← /login — public, no sidebar
│
└── (dashboard)/        ← Route group — shared DashboardLayout
    ├── layout.tsx      ← Sidebar + Header (server component)
    ├── page.tsx        ← /dashboard
    ├── analytics/
    │   └── page.tsx    ← /dashboard/analytics
    ├── recommendations/
    │   └── page.tsx
    ├── catalog/
    │   └── page.tsx
    └── settings/
        └── page.tsx
```

Route groups `(auth)` and `(dashboard)` are organisational — they don't appear in the URL.

## Component Classification

### Server Components (default)
Static, no interactivity. Rendered on the server, sent as HTML.

```tsx
// app/(dashboard)/catalog/page.tsx — SERVER component
import { ProductTable } from '@/components/catalog/ProductTable';

export default function CatalogPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Catalog</h1>
      <ProductTable />
    </div>
  );
}
```

### Client Components (`'use client'`)
Required for: hooks, event handlers, browser APIs, Zustand, React Query.

```tsx
'use client';
// Must be first line. Marks the component boundary.
```

**Rule:** Keep client components as small and leaf-level as possible. Move data fetching to server components or React Query hooks.

## State Architecture

Three distinct state layers:

```
┌─────────────────────────────────────────────────────┐
│  URL State (Next.js router)                         │
│  Current page, route params, query strings          │
├─────────────────────────────────────────────────────┤
│  Server State (TanStack React Query)                │
│  API data — products, analytics, recommendations    │
│  Cached, refetched, background-updated              │
├─────────────────────────────────────────────────────┤
│  Client State (Zustand)                             │
│  Auth token, UI state (sidebar open, modals)        │
│  Persisted to localStorage via zustand/middleware   │
└─────────────────────────────────────────────────────┘
```

Never put server data (API responses) in Zustand — that's React Query's job.
Never put auth state in React Query — that's Zustand's job.

## Data Fetching Pattern

```tsx
// hooks/useAnalytics.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { analyticsApi, catalogApi } from '@/lib/api';

// Read
export function useAnalyticsOverview(days = 30) {
  return useQuery({
    queryKey: ['analytics', 'overview', days],
    queryFn: () => analyticsApi.getOverview(days),
    staleTime: 5 * 60 * 1000,  // 5 minutes
  });
}

// Write with cache invalidation
export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateProductDto) => catalogApi.createProduct(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}
```

## Axios Client Architecture

`src/lib/api.ts` exports:

1. `apiClient` — configured Axios instance (base URL, auth interceptor, error interceptor)
2. Domain modules — `authApi`, `analyticsApi`, `catalogApi`, `tenantApi`

The auth interceptor automatically attaches the JWT from localStorage on every request. The error interceptor redirects to `/login` on `401`.

## Layout Inheritance

```
RootLayout (app/layout.tsx)
  └── Providers (QueryClient)
       ├── (auth) routes → just children, no sidebar
       └── DashboardLayout (app/(dashboard)/layout.tsx)
            ├── Sidebar
            ├── Header
            └── <main>{children}</main>
```

## Navigation Flow

```
User visits /
  → page.tsx: redirect('/dashboard')
  → DashboardLayout renders
  → Sidebar active link = /dashboard
  → page.tsx (overview): useAnalyticsOverview() → GET /api/v1/analytics/overview
```

## Environment Variables

Next.js requires `NEXT_PUBLIC_` prefix for client-accessible vars:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1   # exposed to browser
API_SECRET=xxx                                      # server-only, never exposed
```

Access in code:
```typescript
const apiUrl = process.env.NEXT_PUBLIC_API_URL;  // works in client + server
const secret = process.env.API_SECRET;           // server only
```
