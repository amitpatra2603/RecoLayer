# Design System — RecoLayer Dashboard (Kinetic Intelligence)

## Overview

The RecoLayer Dashboard uses the **Kinetic Intelligence** design system — a Corporate Modern, Data-First aesthetic built on shadcn/ui + Tailwind CSS 3.

All design tokens are defined as CSS variables in `src/app/globals.css` and extended into Tailwind via `tailwind.config.ts`.

---

## Color Tokens

### Core Brand

| Token | Hex | Usage |
|-------|-----|-------|
| `--ki-primary` | `#3525cd` | Primary actions, active states |
| `--ki-primary-container` | `#4f46e5` | Hover, focus rings |
| `--ki-primary-fixed` | `#e2dfff` | Subtle backgrounds, badges |
| `--ki-on-primary` | `#ffffff` | Text on primary bg |

### Surface

| Token | Hex | Usage |
|-------|-----|-------|
| `--ki-surface` | `#f7f9fb` | Page background |
| `--ki-surface-container` | `#eceef0` | Card backgrounds |
| `--ki-surface-container-low` | `#f2f4f6` | Subtle section bg |
| `--ki-surface-container-high` | `#e6e8ea` | Active nav item |
| `--ki-surface-container-lowest` | `#ffffff` | Pure white (modal) |

### Text / On-surface

| Token | Hex | Usage |
|-------|-----|-------|
| `--ki-on-surface` | `#191c1e` | Body text |
| `--ki-on-surface-variant` | `#464555` | Secondary text |
| `--ki-outline` | `#777587` | Subtle border |
| `--ki-outline-variant` | `#c7c4d8` | Input borders, dividers |

### Accent (Success / Growth)

| Token | Hex | Usage |
|-------|-----|-------|
| `--ki-secondary` | `#006c49` | Success, positive trend |
| `--ki-secondary-fixed-dim` | `#4edea3` | Growth charts |

### Error

| Token | Hex | Usage |
|-------|-----|-------|
| `--ki-error` | `#ba1a1a` | Error states |
| `--ki-on-error` | `#ffffff` | Text on error |

---

## Typography

| Role | Font | Size | Weight |
|------|------|------|--------|
| Display heading | Geist | 48px / 56px | 700 |
| Headline large | Geist | 32px / 40px | 600 |
| Headline medium | Geist | 24px / 32px | 600 |
| Label medium | Geist | 14px / 20px | 500 |
| Body large | Inter | 18px / 28px | 400 |
| Body medium | Inter | 16px / 24px | 400 |
| Body small | Inter | 14px / 20px | 400 |

---

## Spacing

4px baseline grid. Key values: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64px.

---

## shadcn/ui Components

### Installation

```bash
# From apps/dashboard directory
npx shadcn@latest add button
npx shadcn@latest add input
npx shadcn@latest add card
npx shadcn@latest add label
npx shadcn@latest add badge
npx shadcn@latest add separator
npx shadcn@latest add form
```

Components install to `src/components/design-system/ui/` via `components.json` alias.

### Customisations

**Button** — added `loading` prop (Loader2 spinner), `fullWidth` prop; brand indigo primary variant.

**Input** — added `label`, `error`, `helperText` props; Kinetic Intelligence focus ring (`ring-ki-primary-container`).

**Badge** — custom `growth` variant (emerald).

---

## Components.json

```json
{
  "style": "default",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.ts",
    "css": "src/app/globals.css",
    "baseColor": "slate",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components/design-system",
    "utils": "@/utils/utils"
  }
}
```

---

## Key Patterns

### cn() utility

```typescript
import { cn } from '@/utils/utils';

<div className={cn('base', condition && 'conditional', className)} />
```

### CVA variants

```typescript
import { cva, type VariantProps } from 'class-variance-authority';

const buttonVariants = cva('base-classes', {
  variants: {
    variant: { primary: 'bg-ki-primary text-ki-on-primary' },
  },
});
```

---

*Last updated: 2026-06*
