# Developer Guide — RecoLayer Dashboard

## Quick Start

```bash
# From monorepo root
pnpm install
pnpm --filter @recolayer/dashboard dev
```

Dashboard runs at `http://localhost:3000`.

---

## Adding a New Page

### 1. Create the route file

```
src/app/(dashboard)/my-feature/page.tsx
```

```tsx
import { MyFeatureScreen } from '@/screens/MyFeatureScreen';

export default function MyFeaturePage() {
  return <MyFeatureScreen />;
}
```

### 2. Create the screen

```
src/screens/MyFeatureScreen.tsx
```

```tsx
import { DashboardLayout } from '@/components/ui/templates';
// import feature module components

export function MyFeatureScreen() {
  return (
    <div className="space-y-6">
      <h1 className="font-geist text-2xl font-bold text-ki-on-surface">My Feature</h1>
      {/* Feature content */}
    </div>
  );
}
```

### 3. Add to sidebar

Update `src/components/ui/organisms/dashboard-sidebar.tsx` — add a new nav item to the `navItems` array.

---

## Adding a New Feature Module

```
src/modules/my-feature/
├── components/
│   └── MyFeatureForm.tsx      # UI + business logic
├── hooks/
│   └── useMyFeature.ts        # React Query hooks (future)
├── services/
│   └── myFeatureService.ts    # API calls (future)
├── schemas/
│   └── my-feature.schema.ts  # Zod validation
├── types/
│   └── my-feature.types.ts   # TypeScript types
└── index.ts
```

---

## Forms

All forms use **React Hook Form + Zod**.

```typescript
// 1. Schema (modules/my-feature/schemas/my-feature.schema.ts)
import { z } from 'zod';
export const mySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
});
export type MyFormData = z.infer<typeof mySchema>;
```

```tsx
// 2. Form component
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input } from '@/components/design-system/ui';
import { mySchema, type MyFormData } from '../schemas/my-feature.schema';

export function MyForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<MyFormData>({
    resolver: zodResolver(mySchema),
  });

  const onSubmit = (data: MyFormData) => {
    console.log(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Name" error={errors.name?.message} {...register('name')} />
      <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
      <Button type="submit" variant="primary" fullWidth>Submit</Button>
    </form>
  );
}
```

---

## Styling Rules

1. **Tailwind only** — no inline styles
2. **Design tokens** — use `text-ki-on-surface`, `bg-ki-surface`, etc. (see DESIGN_SYSTEM.md)
3. **cn() always** — merge classNames with `cn()` from `@/utils/utils`
4. **Fonts** — `font-geist` for headings/labels, default (Inter) for body

```tsx
// ✅ Correct
<h2 className={cn('font-geist font-semibold text-ki-on-surface', className)}>

// ❌ Wrong
<h2 style={{ fontFamily: 'Geist', color: '#191c1e' }}>
```

---

## Auth Flow (current — UI only)

1. User fills `/register` form → `AuthContext.login()` → sets cookie → redirects to `/dashboard`
2. User fills `/login` form → same flow
3. `middleware.ts` reads `recolayer-auth` cookie — redirects unauthenticated to `/login`
4. Logout: `AuthContext.logout()` → clears cookie → redirects to `/`

When API integration is added:
- Replace `authService.ts` stubs with real `axios` calls
- React Query mutations in `modules/auth/hooks/useLogin.ts`, `useRegister.ts`
- Store JWT access token in cookie; refresh token in httpOnly cookie

---

## File Naming

| Type | Convention | Example |
|------|-----------|---------|
| Component | PascalCase | `LoginForm.tsx` |
| Screen | PascalCase + Screen suffix | `LoginScreen.tsx` |
| Hook | camelCase + use prefix | `useLogin.ts` |
| Service | camelCase + Service suffix | `authService.ts` |
| Schema | kebab-case + .schema suffix | `login.schema.ts` |
| Types | kebab-case + .types suffix | `auth.types.ts` |
| Organism | kebab-case | `dashboard-sidebar.tsx` |
| Template | kebab-case | `auth-layout.tsx` |

---

*Last updated: 2026-06*
