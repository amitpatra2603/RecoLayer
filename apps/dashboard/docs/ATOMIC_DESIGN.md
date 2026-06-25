# Atomic Design — RecoLayer Dashboard

## Component Location Decision Tree

| Component type | Location | Examples |
|----------------|----------|---------|
| shadcn/ui component | `components/design-system/ui/` | Button, Input, Card, Badge |
| Basic building block | `components/ui/atoms/` | Typography, Icon |
| Feature-specific composition | `components/ui/molecules/` | KPICard, FeatureCard, StatBadge |
| Complex UI section | `components/ui/organisms/` | LandingNav, DashboardSidebar, DashboardHeader |
| Page layout | `components/ui/templates/` | AuthLayout, DashboardLayout |
| Feature component (logic) | `modules/[feature]/components/` | LoginForm, RegisterForm |

## Import Paths

```typescript
// shadcn/ui (Design System)
import { Button, Input, Card, Badge } from '@/components/design-system/ui';

// Atomic Design
import { Typography } from '@/components/ui/atoms';
import { KPICard } from '@/components/ui/molecules';
import { DashboardSidebar, LandingNav } from '@/components/ui/organisms';
import { AuthLayout, DashboardLayout } from '@/components/ui/templates';

// Feature components (business logic layer)
import { LoginForm } from '@/modules/auth/components';
```

## Key Principles

1. **shadcn/ui first** — never build from scratch
2. **No business logic in UI** — UI components receive props only; no API calls, no routing
3. **Import direction**: Business → Atomic Design → Design System (never reverse)
4. **TypeScript strict** — no `any` in component props
5. **cn() always** — use `cn()` from `@/utils/utils` for className merging

## Hierarchy

### Atoms (`components/ui/atoms/`)
- Smallest units: Typography, Icon
- Zero business logic
- Use only Tailwind + design tokens

### Design System (`components/design-system/ui/`)
- shadcn/ui components customised for Kinetic Intelligence brand
- Button, Input, Card, Label, Badge, Separator
- Variants via `class-variance-authority`

### Molecules (`components/ui/molecules/`)
- Combine atoms + design system components
- KPICard (stat + trend indicator)
- FeatureCard (icon + title + description)
- No business logic

### Organisms (`components/ui/organisms/`)
- Complex UI sections
- LandingNav, DashboardSidebar, DashboardHeader
- Layout logic only — no feature/API logic

### Templates (`components/ui/templates/`)
- Page-level layout wrappers
- AuthLayout (split: brand panel + form)
- DashboardLayout (sidebar + header + content)

## ❌ Don'ts

- Don't put API calls in atoms/molecules/organisms/templates
- Don't import from `modules/` or `services/` inside `components/`
- Don't use inline styles — Tailwind + CSS variables only
- Don't bypass type safety with `any`

---

*Last updated: 2026-06*
