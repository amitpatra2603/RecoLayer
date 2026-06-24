# RecoLayer Dashboard

Next.js 14 merchant dashboard — where store owners view analytics, manage their product catalog, and configure recommendations.

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 (strict) |
| Styling | Tailwind CSS 3 |
| State | Zustand (auth, UI) |
| Server state | TanStack React Query v5 |
| HTTP | Axios |
| Components | React 18 — functional only |
| Icons | Lucide React |
| Charts | Recharts |
| Tests | Jest + React Testing Library |

## Local Setup

```bash
# Start API first
pnpm dev:api

# Then dashboard
pnpm dev:dashboard
# → http://localhost:3000
```

## Route Map

```
/                      → redirects to /dashboard
/(auth)/login          → login page (public)
/(auth)/register       → register page (public)
/(dashboard)/          → overview with KPI cards
/(dashboard)/analytics → event analytics + charts
/(dashboard)/recommendations → recommendation performance
/(dashboard)/catalog   → product management
/(dashboard)/settings  → API keys, account settings
```

## Folder Structure

```
src/
├── app/
│   ├── layout.tsx             ← root layout, fonts, Providers
│   ├── page.tsx               ← redirects to /dashboard
│   ├── providers.tsx          ← QueryClientProvider wrapper
│   ├── globals.css            ← Tailwind directives
│   ├── (auth)/
│   │   └── login/page.tsx
│   └── (dashboard)/
│       ├── layout.tsx         ← Sidebar + Header shell
│       ├── page.tsx           ← Overview
│       ├── analytics/page.tsx
│       ├── recommendations/page.tsx
│       ├── catalog/page.tsx
│       └── settings/page.tsx
├── components/
│   ├── layout/                ← Sidebar, Header
│   ├── analytics/             ← OverviewCards, TopProducts, charts
│   ├── catalog/               ← ProductTable, ProductForm
│   └── ui/                    ← reusable primitives (use @recolayer/ui)
├── lib/
│   └── api.ts                 ← axios client + domain API modules
├── store/
│   └── auth.store.ts          ← Zustand auth state
└── hooks/
    └── useAnalytics.ts        ← React Query hooks
```

## Docs

| File | What it covers |
|---|---|
| [architecture.md](./architecture.md) | App Router structure, data flow, state layers |
| [developer-guide.md](./developer-guide.md) | Functional component patterns, hooks, code templates |
| [security.md](./security.md) | JWT storage, protected routes, XSS |
| [testing.md](./testing.md) | Component tests, hook tests, mocking |
| [error-handling.md](./error-handling.md) | Error boundaries, API errors, user feedback |
