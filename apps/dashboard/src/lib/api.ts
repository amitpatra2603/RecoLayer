import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

/**
 * In production: reads subdomain from hostname (aura.recolayer.app → "aura").
 * In development: falls back to NEXT_PUBLIC_TENANT_SLUG env var.
 */
export function getTenantSlug(): string | null {
  if (typeof window === 'undefined') return null;
  const parts = window.location.hostname.split('.');
  // aura.recolayer.app (3 parts) or aura.localhost (2 parts, second is "localhost")
  if (parts.length >= 3 || (parts.length === 2 && parts[1] === 'localhost')) {
    const slug = parts[0];
    return slug === 'www' ? null : slug;
  }
  return process.env.NEXT_PUBLIC_TENANT_SLUG ?? null;
}

export const api = axios.create({
  baseURL: `${BASE_URL}/api/v1`,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT + tenant slug on every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('recolayer-auth-token');
    if (token) config.headers.Authorization = `Bearer ${token}`;

    const slug = getTenantSlug();
    if (slug) config.headers['X-Tenant-Slug'] = slug;
  }
  return config;
});

// On 401: clear session and redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('recolayer-auth-token');
      localStorage.removeItem('recolayer-auth-user');
      document.cookie = 'recolayer-auth=; path=/; max-age=0';
      if (window.location.pathname.startsWith('/dashboard')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  },
);

export function getApiError(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    // NestJS exception filter nests: { message: { message: "...", error: "...", statusCode } }
    const raw = data?.message;
    if (typeof raw === 'string') return raw;
    if (Array.isArray(raw)) return raw[0];
    if (raw && typeof raw === 'object') {
      const inner = (raw as Record<string, unknown>).message;
      if (typeof inner === 'string') return inner;
    }
    return err.message;
  }
  return 'Something went wrong. Please try again.';
}
