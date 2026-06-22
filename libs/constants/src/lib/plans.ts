export const PLAN_LIMITS = {
  starter: {
    eventsPerMonth: 100_000,
    apiRequestsPerDay: 10_000,
    maxProducts: 10_000,
    maxTenantUsers: 3,
  },
  growth: {
    eventsPerMonth: 1_000_000,
    apiRequestsPerDay: 100_000,
    maxProducts: 100_000,
    maxTenantUsers: 10,
  },
  enterprise: {
    eventsPerMonth: Infinity,
    apiRequestsPerDay: Infinity,
    maxProducts: Infinity,
    maxTenantUsers: Infinity,
  },
} as const;

export type Plan = keyof typeof PLAN_LIMITS;
