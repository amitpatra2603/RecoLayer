# Testing — Dashboard

## Stack

| Type | Tool |
|---|---|
| Component tests | Jest + React Testing Library |
| Hook tests | React Testing Library `renderHook` |
| Mocking | `jest.mock`, MSW (Mock Service Worker) |
| Coverage | Jest `--coverage` |

## Running Tests

```bash
pnpm nx test dashboard
pnpm nx test dashboard --watch
pnpm nx test dashboard --coverage
```

## Component Test Template

```tsx
// components/analytics/OverviewCards.test.tsx
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OverviewCards } from './OverviewCards';

// Wrap with providers any component that uses hooks
function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
}

// Mock the API module
jest.mock('@/lib/api', () => ({
  analyticsApi: {
    getOverview: jest.fn().mockResolvedValue({
      eventStats: [
        { type: 'PRODUCT_VIEW', count: '150' },
        { type: 'PURCHASE', count: '12' },
      ],
      topProducts: [],
    }),
  },
}));

describe('OverviewCards', () => {
  it('renders loading state initially', () => {
    renderWithProviders(<OverviewCards />);
    // Cards render with 0 before data loads — check they exist
    expect(screen.getAllByText('0')).toBeTruthy();
  });

  it('displays event counts after data loads', async () => {
    renderWithProviders(<OverviewCards />);
    expect(await screen.findByText('150')).toBeInTheDocument();
  });
});
```

## Hook Test Template

```typescript
// hooks/useAnalytics.test.ts
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAnalyticsOverview } from './useAnalytics';

jest.mock('@/lib/api', () => ({
  analyticsApi: {
    getOverview: jest.fn().mockResolvedValue({ eventStats: [], topProducts: [] }),
  },
}));

function wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe('useAnalyticsOverview', () => {
  it('starts in loading state', () => {
    const { result } = renderHook(() => useAnalyticsOverview(), { wrapper });
    expect(result.current.isLoading).toBe(true);
  });

  it('returns data after fetch', async () => {
    const { result } = renderHook(() => useAnalyticsOverview(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveProperty('eventStats');
  });
});
```

## Page Test Template

```tsx
// app/(dashboard)/page.test.tsx
import { render, screen } from '@testing-library/react';
import DashboardPage from './page';

// Pages are server components — render directly if no client deps
describe('DashboardPage', () => {
  it('renders heading', () => {
    render(<DashboardPage />);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });
});
```

## Form Interaction Test

```tsx
// components/catalog/ProductForm.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductForm } from './ProductForm';

const mockMutateAsync = jest.fn().mockResolvedValue({});

jest.mock('@/hooks/useCatalog', () => ({
  useCreateProduct: () => ({
    mutateAsync: mockMutateAsync,
    isPending: false,
    isError: false,
  }),
}));

describe('ProductForm', () => {
  it('calls createProduct on submit', async () => {
    const user = userEvent.setup();
    render(<ProductForm />);

    await user.type(screen.getByLabelText(/name/i), 'iPhone 15');
    await user.type(screen.getByLabelText(/price/i), '134900');
    await user.click(screen.getByRole('button', { name: /create/i }));

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({
        name: 'iPhone 15',
        price: 134900,
      });
    });
  });
});
```

## Test Conventions

- Test **behaviour**, not **implementation** — use `screen.getByRole`, `getByText`, not component internals
- Every component that fetches data needs a `QueryClientProvider` wrapper in tests
- Mock `@/lib/api` at the module level — don't mock individual React Query hooks
- Use `userEvent` over `fireEvent` for user interactions (more realistic)
- Keep tests co-located: `OverviewCards.tsx` → `OverviewCards.test.tsx` in same folder

## Jest Config

```typescript
// jest.config.ts
export default {
  displayName: 'dashboard',
  preset: '../../jest.preset.js',
  testEnvironment: 'jsdom',
  setupFilesAfterFramework: ['@testing-library/jest-dom'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@recolayer/(.*)$': '<rootDir>/../../libs/$1/src/index.ts',
  },
};
```
