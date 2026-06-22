# RecoLayer — Nx Monorepo Setup Guide

## Why Nx for RecoLayer

RecoLayer has 5 apps and 3+ shared packages that must stay in sync:

- `apps/api` (NestJS) — consumes `@recolayer/types`
- `apps/dashboard` (Next.js) — consumes `@recolayer/types`, `@recolayer/ui`
- `apps/widget` — consumes `@recolayer/types`
- `apps/sdk` — consumes `@recolayer/types`
- `apps/store` (Next.js) — demo e-commerce site; later consumes `@recolayer/sdk`

One change to `shared-types` must propagate correctly to all consumers. Nx handles this with caching, affected builds, and boundary enforcement out of the box.

---

## Workspace Structure

```
recolayer/
│
├── apps/
│   ├── api/                    ← NestJS backend
│   ├── dashboard/              ← Next.js merchant dashboard
│   ├── widget/                 ← Embeddable recommendation widget
│   ├── sdk/                    ← @recolayer/sdk (npm-publishable)
│   └── store/                  ← Demo e-commerce site (Next.js + Tailwind)
│
├── services/
│   ├── event-service/          ← Event ingestion (Phase 2 split)
│   ├── recommendation-service/ ← Core engine (Phase 2 split)
│   ├── analytics-service/      ← Metrics & reporting
│   └── worker-service/         ← BullMQ background jobs (Phase 2)
│
├── libs/
│   ├── shared-types/           ← @recolayer/types — DTOs, interfaces
│   ├── ui/                     ← @recolayer/ui — shared React components
│   ├── utils/                  ← @recolayer/utils — pure helpers
│   └── constants/              ← @recolayer/constants — enums, configs
│
├── infra/
│   ├── docker/
│   │   ├── docker-compose.yml
│   │   ├── Dockerfile.api
│   │   └── Dockerfile.dashboard
│   └── scripts/
│
├── docs/
├── nx.json                     ← Nx workspace config
├── package.json                ← pnpm workspace root
├── pnpm-workspace.yaml
└── tsconfig.base.json          ← shared TypeScript paths
```

---

## 1. Initial Setup

### Prerequisites

```bash
node >= 20
pnpm >= 9
```

### Create Nx Workspace

```bash
npx create-nx-workspace@latest recolayer \
  --preset=ts \
  --packageManager=pnpm \
  --nxCloud=false
```

### Install Core Plugins

```bash
pnpm add -D @nx/nest @nx/next @nx/js @nx/eslint @nx/jest
```

---

## 2. Task Orchestration

Nx runs tasks (build, test, lint) in the correct dependency order automatically.

### nx.json

```json
{
  "$schema": "./node_modules/nx/schemas/nx-schema.json",
  "targetDefaults": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["{projectRoot}/dist"],
      "cache": true
    },
    "test": {
      "dependsOn": ["build"],
      "cache": true
    },
    "lint": {
      "cache": true
    },
    "dev": {
      "cache": false,
      "persistent": true
    }
  },
  "defaultBase": "main"
}
```

### Running Tasks

```bash
# Build all projects in dependency order
nx run-many -t build

# Build a single project (and its dependencies first)
nx build api

# Run all tests in parallel
nx run-many -t test --parallel=4

# Start all dev servers
nx run-many -t dev --parallel
```

### How Dependency Order Works

When you run `nx build api`:

```
shared-types → build first
    ↓
ui, utils, constants → build second (if api depends on them)
    ↓
api → build last
```

`^build` in `dependsOn` means "build all dependencies first."

---

## 3. Caching

Nx skips tasks whose inputs have not changed. This means `nx build api` returns instantly if nothing in `api` or its dependencies changed.

### What Gets Cached

- Task outputs (dist folders)
- Test results
- Lint results

### Cache Location

```
.nx/cache/      ← local cache (gitignored)
```

### Remote Cache (Team Setup)

For multiple developers or CI, add Nx Cloud or self-hosted remote cache:

```bash
# Enable Nx Cloud remote cache
nx connect
```

Add to `nx.json`:

```json
{
  "nxCloudAccessToken": "YOUR_TOKEN"
}
```

Benefit: Dev A builds `shared-types` → Dev B gets it from cache without rebuilding.

### Verify Cache is Working

```bash
nx build api
# Second run:
nx build api
# Output: "> nx run api:build  [local cache]"
```

---

## 4. Dependency Graph

Nx builds a live graph of how all apps and libs depend on each other.

### View the Graph

```bash
nx graph
```

Opens an interactive browser UI showing:

```
api ──────────────┐
dashboard ────────┤──→ shared-types
widget ───────────┤
sdk ──────────────┘
         ↓
dashboard ──→ ui ──→ shared-types
```

### Graph for a Single Project

```bash
# Show everything api depends on
nx graph --focus=api

# Show what depends on shared-types
nx graph --focus=shared-types
```

### Use in CI

```bash
# Output graph as JSON for scripting
nx graph --file=output.json
```

---

## 5. Code Generators (Scaffolding)

Nx generators create new apps and libs with all config pre-wired — tsconfig, jest, eslint, project.json — in one command.

### Generate a NestJS App

```bash
nx generate @nx/nest:application api \
  --directory=apps/api \
  --unitTestRunner=jest \
  --strict
```

### Generate a NestJS Library (Shared Module)

```bash
# Shared recommendation logic used by both api and recommendation-service
nx generate @nx/nest:library recommendation \
  --directory=libs/recommendation \
  --unitTestRunner=jest \
  --strict

# Shared types library
nx generate @nx/js:library shared-types \
  --directory=libs/shared-types \
  --importPath=@recolayer/types \
  --unitTestRunner=jest \
  --strict
```

### Generate a Next.js Dashboard

```bash
nx generate @nx/next:application dashboard \
  --directory=apps/dashboard \
  --style=tailwind \
  --unitTestRunner=jest \
  --strict
```

### Generate a NestJS Module Inside a Service

```bash
# Add an event module inside the api app
nx generate @nx/nest:module event \
  --project=api \
  --directory=src/event
```

### Generate a NestJS Service

```bash
nx generate @nx/nest:service recommendation \
  --project=api \
  --directory=src/recommendation
```

### List All Available Generators

```bash
nx list
nx list @nx/nest
nx list @nx/next
```

---

## 6. Architecture Boundaries

This is Nx's most important feature for RecoLayer. Boundaries prevent bad imports from crossing service lines — e.g., the widget accidentally importing admin dashboard internals.

### How It Works

Tag every project with `scope` and `type` tags in `project.json`:

```json
{
  "name": "api",
  "tags": ["scope:api", "type:app"]
}
```

```json
{
  "name": "shared-types",
  "tags": ["scope:shared", "type:lib"]
}
```

```json
{
  "name": "widget",
  "tags": ["scope:widget", "type:app"]
}
```

### Tag Strategy for RecoLayer

| Project | scope tag | type tag |
|---|---|---|
| `apps/api` | `scope:api` | `type:app` |
| `apps/dashboard` | `scope:dashboard` | `type:app` |
| `apps/widget` | `scope:widget` | `type:app` |
| `apps/sdk` | `scope:sdk` | `type:app` |
| `apps/store` | `scope:store` | `type:app` |
| `libs/shared-types` | `scope:shared` | `type:lib` |
| `libs/ui` | `scope:shared` | `type:lib` |
| `services/recommendation-service` | `scope:recommendation` | `type:service` |

### Enforce Boundaries in `.eslintrc.base.json`

```json
{
  "rules": {
    "@nx/enforce-module-boundaries": [
      "error",
      {
        "enforceBuildableLibDependency": true,
        "allow": [],
        "depConstraints": [
          {
            "sourceTag": "scope:widget",
            "onlyDependOnLibsWithTags": ["scope:shared"]
          },
          {
            "sourceTag": "scope:sdk",
            "onlyDependOnLibsWithTags": ["scope:shared"]
          },
          {
            "sourceTag": "scope:api",
            "onlyDependOnLibsWithTags": ["scope:shared", "scope:api"]
          },
          {
            "sourceTag": "scope:dashboard",
            "onlyDependOnLibsWithTags": ["scope:shared", "scope:dashboard"]
          },
          {
            "sourceTag": "scope:store",
            "onlyDependOnLibsWithTags": ["scope:shared", "scope:sdk"]
          },
          {
            "sourceTag": "type:app",
            "onlyDependOnLibsWithTags": ["type:lib"]
          }
        ]
      }
    ]
  }
}
```

### What This Prevents

```ts
// In apps/widget/src/component.ts
import { AdminService } from '@recolayer/dashboard-admin'
//                                   ↑
// ESLint ERROR: widget (scope:widget) cannot import from dashboard (scope:dashboard)
// Widget can only import from scope:shared libs
```

Run boundary check:

```bash
nx lint widget
```

---

## 7. Affected Builds

Nx only runs tasks for projects affected by your current changes. Critical for fast CI.

### How It Works

Nx computes a change diff against `main` (or any base) and only runs tasks for:
- Projects that changed
- Projects that depend on what changed

### Commands

```bash
# Test only affected projects (compared to main branch)
nx affected -t test

# Build only affected projects
nx affected -t build

# Lint only affected projects
nx affected -t lint

# See which projects are affected (dry run)
nx affected --print-affected
```

### Example

You change `libs/shared-types/src/event.ts`:

```bash
nx affected -t build

# Nx detects:
# - shared-types changed
# - api depends on shared-types → rebuild
# - sdk depends on shared-types → rebuild
# - widget depends on shared-types → rebuild
# - dashboard depends on shared-types → rebuild
#
# services/recommendation-service unchanged → SKIP
# libs/ui unchanged → SKIP
```

### CI Configuration (GitHub Actions)

```yaml
# .github/workflows/ci.yml
name: CI

on:
  pull_request:
    branches: [main]

jobs:
  affected:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - uses: pnpm/action-setup@v3
        with:
          version: 9

      - run: pnpm install --frozen-lockfile

      - run: pnpm nx affected -t lint,test,build --base=origin/main
```

---

## 8. Plugins

Nx plugins provide framework-specific build executors, generators, and lint rules.

### Plugins Used in RecoLayer

| Plugin | Purpose | Install |
|---|---|---|
| `@nx/nest` | NestJS apps and libraries | `pnpm add -D @nx/nest` |
| `@nx/next` | Next.js dashboard | `pnpm add -D @nx/next` |
| `@nx/js` | Generic TypeScript libs (shared-types, utils) | `pnpm add -D @nx/js` |
| `@nx/jest` | Jest test runner for all projects | `pnpm add -D @nx/jest` |
| `@nx/eslint` | ESLint with boundary enforcement | `pnpm add -D @nx/eslint` |

### What Each Plugin Provides

#### `@nx/nest`

```bash
# Generators
nx generate @nx/nest:application    # new NestJS app
nx generate @nx/nest:library        # new NestJS lib
nx generate @nx/nest:module         # new module inside app
nx generate @nx/nest:service        # new service
nx generate @nx/nest:controller     # new controller
nx generate @nx/nest:guard          # new guard
nx generate @nx/nest:interceptor    # new interceptor

# Executors
# Handles NestJS-specific webpack/tsc build quirks automatically
```

#### `@nx/next`

```bash
# Generators
nx generate @nx/next:application    # new Next.js app
nx generate @nx/next:page           # new page
nx generate @nx/next:component      # new component

# Executors
# Handles Next.js dev server + production build
```

#### `@nx/js`

```bash
# Generators
nx generate @nx/js:library          # plain TypeScript lib

# Used for: shared-types, utils, constants, sdk
```

---

## 9. Shared TypeScript Paths

All libs are mapped in `tsconfig.base.json` so any app can import them as packages:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@recolayer/types":     ["libs/shared-types/src/index.ts"],
      "@recolayer/ui":        ["libs/ui/src/index.ts"],
      "@recolayer/utils":     ["libs/utils/src/index.ts"],
      "@recolayer/constants": ["libs/constants/src/index.ts"],
      "@recolayer/sdk":       ["apps/sdk/src/index.ts"]
    }
  }
}
```

Usage in any app:

```ts
// In apps/api/src/event/event.service.ts
import { EventPayload, EventType } from '@recolayer/types'

// In apps/dashboard/src/components/RecommendationCard.tsx
import { RecommendationItem } from '@recolayer/types'
import { Button } from '@recolayer/ui'
```

---

## 10. Phase-wise Adoption Plan

### Phase 1 — Setup (Do This Now)

```bash
# 1. Create workspace
npx create-nx-workspace@latest recolayer --preset=ts --packageManager=pnpm

# 2. Install plugins
pnpm add -D @nx/nest @nx/next @nx/js @nx/eslint @nx/jest

# 3. Scaffold shared libs first
nx g @nx/js:library shared-types --directory=libs/shared-types --importPath=@recolayer/types
nx g @nx/js:library utils --directory=libs/utils --importPath=@recolayer/utils
nx g @nx/js:library constants --directory=libs/constants --importPath=@recolayer/constants

# 4. Scaffold apps
nx g @nx/nest:application api --directory=apps/api
nx g @nx/next:application dashboard --directory=apps/dashboard --style=tailwind
nx g @nx/js:library sdk --directory=apps/sdk --importPath=@recolayer/sdk
nx g @nx/next:application store --directory=apps/store --style=tailwind

# 5. Add tags to all project.json files (see Architecture Boundaries section)

# 6. Verify everything builds
nx run-many -t build
```

### Phase 2 — Scale

```bash
# Add services as Nx projects
nx g @nx/nest:application event-service --directory=services/event-service
nx g @nx/nest:application recommendation-service --directory=services/recommendation-service
nx g @nx/nest:application worker-service --directory=services/worker-service

# Each gets its own Dockerfile, CI step, and boundary tags
```

### Phase 3 — AI Layer

Python AI service lives outside Nx (separate repo or `ai/` folder).
Communication happens via HTTP/gRPC — not import-level coupling.

```
recolayer/         ← Nx monorepo (TS/JS)
    apps/
    services/
    libs/

ai-service/        ← Python (FastAPI + embeddings)
    main.py
    requirements.txt
```

---

## Demo Store App — `apps/store`

### Purpose

A self-contained e-commerce frontend for:

- **Phase 1:** Pure demo store — no RecoLayer SDK. Browse products, view details, add to cart, checkout.
- **Phase 2+:** SDK gets dropped in to test real recommendations on real browsing behavior.

This gives you a realistic integration environment without touching a real client's site.

---

### Store Pages

```
apps/store/
├── src/
│   ├── app/
│   │   ├── page.tsx                  ← Home / product listing
│   │   ├── products/[id]/page.tsx    ← Product detail
│   │   ├── cart/page.tsx             ← Cart
│   │   └── checkout/page.tsx         ← Checkout
│   ├── components/
│   │   ├── ProductCard.tsx
│   │   ├── ProductGrid.tsx
│   │   ├── CartDrawer.tsx
│   │   └── Header.tsx
│   └── store/
│       └── cart.ts                   ← Zustand cart state
```

---

### Scaffold Command

```bash
nx g @nx/next:application store --directory=apps/store --style=tailwind
```

---

### Adding SDK Later (Phase 2)

When RecoLayer SDK is ready, integration is two lines:

```tsx
// apps/store/src/app/layout.tsx
import { RecoLayer } from '@recolayer/sdk'

RecoLayer.init({ apiKey: process.env.NEXT_PUBLIC_RECOLAYER_KEY })
```

Then on product pages:

```tsx
// apps/store/src/app/products/[id]/page.tsx
RecoLayer.track('PRODUCT_VIEW', { productId: id })
```

And render a recommendation widget:

```tsx
<RecoLayerWidget type="similar" productId={id} />
```

The store is scope-tagged `scope:store` — it can only import from `scope:shared` and `scope:sdk`. It cannot accidentally import dashboard internals.

---

### Docker & ECS

Store gets its own image and ECS service, same as dashboard:

```bash
# Dockerfile.store
FROM node:20-alpine
WORKDIR /app
COPY dist/apps/store .
CMD ["node", "server.js"]
```

CI/CD only rebuilds and redeploys the store when `apps/store` or its deps change — same `nx affected` logic.

---

## Quick Reference

```bash
# Run a task
nx <target> <project>
nx build api
nx test shared-types
nx dev dashboard

# Run across all projects
nx run-many -t build
nx run-many -t test --parallel=4

# Only affected by current changes
nx affected -t build
nx affected -t test

# Visualize dependencies
nx graph

# Generate a new project or module
nx generate @nx/nest:application <name>
nx generate @nx/nest:library <name>
nx generate @nx/js:library <name>
nx generate @nx/next:application <name>

# List available generators
nx list @nx/nest
nx list @nx/next

# Check architecture boundaries
nx lint <project>
nx run-many -t lint
```
