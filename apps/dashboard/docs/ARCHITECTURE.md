# Architecture — RecoLayer Dashboard

This document describes the architecture of the RecoLayer Merchant Dashboard frontend — a Next.js 14 App Router application built with TypeScript, shadcn/ui, and Atomic Design.

---

## Overview

| Concern | Choice |
|---------|--------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript (strict) |
| Components | shadcn/ui + Atomic Design |
| Styling | Tailwind CSS 3 + CSS variables (Kinetic Intelligence tokens) |
| Forms | React Hook Form + Zod |
| State (server) | TanStack React Query |
| State (client) | React Context (AuthContext) |
| Icons | Lucide React |
| Fonts | Geist (display/labels) + Inter (body) |

---

## Project Structure

```
apps/dashboard/src/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Landing page (/)
│   ├── layout.tsx                # Root layout (fonts, providers)
│   ├── globals.css               # CSS variables (Kinetic Intelligence)
│   ├── providers.tsx             # ReactQueryProvider + AuthProvider
│   ├── (auth)/                   # Public auth routes
│   │   ├── layout.tsx
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   └── (dashboard)/              # Protected merchant routes
│       ├── layout.tsx
│       ├── page.tsx              # Dashboard overview
│       └── coming-soon/page.tsx
│
├── components/
│   ├── design-system/ui/         # shadcn/ui components (customised)
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   ├── label.tsx
│   │   ├── badge.tsx
│   │   ├── separator.tsx
│   │   └── index.ts
│   └── ui/                       # Atomic Design hierarchy
│       ├── atoms/                # Typography, Icon
│       ├── molecules/            # KPICard, FeatureCard
│       ├── organisms/            # LandingNav, DashboardSidebar, DashboardHeader
│       ├── templates/            # AuthLayout, DashboardLayout
│       └── tokens/               # colors.ts, typography.ts
│
├── modules/
│   └── auth/
│       ├── components/           # LoginForm, RegisterForm
│       ├── schemas/              # Zod validation schemas
│       └── types/                # TypeScript interfaces
│
├── screens/                      # Page-level orchestration (UI only)
│   ├── LandingScreen.tsx
│   ├── LoginScreen.tsx
│   ├── RegisterScreen.tsx
│   ├── DashboardOverviewScreen.tsx
│   └── ComingSoonScreen.tsx
│
├── contexts/
│   └── AuthContext.tsx           # Authentication state
│
├── services/
│   └── authService.ts            # API service stubs (no integration yet)
│
├── utils/
│   └── utils.ts                  # cn() utility
│
└── middleware.ts                  # Route protection
```

---

## Request Flow

```
User Request
    ↓
middleware.ts        ← checks for auth cookie
    ↓
App Router           ← layout / route group
    ↓
page.tsx             ← renders Screen component
    ↓
Screen (screens/)    ← orchestrates modules + templates
    ↓
Module (modules/)    ← feature logic, form handling
    ↓
UI Components        ← organisms → templates → design-system
    ↓
(future) Service     ← API calls via axios
```

---

## Route Groups

| Group | Routes | Auth required |
|-------|--------|---------------|
| `(none)` | `/` | No |
| `(auth)` | `/login`, `/register` | No (redirects to dashboard if logged in) |
| `(dashboard)` | `/dashboard`, `/dashboard/*` | Yes (redirects to login if not) |

---

## State Management

| State type | Tool | Location |
|------------|------|----------|
| Auth user / token | React Context | `contexts/AuthContext.tsx` |
| Server data | TanStack React Query | `modules/*/hooks/` |
| Form state | React Hook Form | `modules/*/components/` |
| Component-local | `useState` | inline |

---

## Design System

The Kinetic Intelligence design system drives all visual decisions:

- **Primary**: `#3525cd` (Indigo)
- **Surface**: `#f7f9fb`
- **On-surface**: `#191c1e`
- **Secondary (success/growth)**: `#006c49` (Emerald)

See [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) for full token reference and [ATOMIC_DESIGN.md](./ATOMIC_DESIGN.md) for component hierarchy.

---

## Security (Future)

- JWT stored in `httpOnly` cookie (set by API)
- `middleware.ts` reads cookie, redirects unauthenticated users
- No sensitive data in localStorage
- HTTPS enforced in production

---

*Last updated: 2026-06*
