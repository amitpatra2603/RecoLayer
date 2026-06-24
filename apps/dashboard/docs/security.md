# Security — Dashboard

## Authentication

The dashboard uses JWT access tokens. Tokens are issued by the API on login/register and must be sent with every authenticated request.

### Token Storage

Tokens are stored in `localStorage` via the Zustand `auth.store.ts`. This is a pragmatic choice for an SPA dashboard — mitigate XSS risk by keeping the Content-Security-Policy strict.

```typescript
// store/auth.store.ts
setAuth: (token) => {
  localStorage.setItem('access_token', token);
  set({ token, isAuthenticated: true });
},
logout: () => {
  localStorage.removeItem('access_token');
  set({ token: null, isAuthenticated: false });
  window.location.href = '/login';
},
```

For higher-security requirements (Phase 2), switch to `HttpOnly` cookies set by the API — this eliminates XSS token theft.

### Axios Auth Interceptor

The interceptor in `src/lib/api.ts` attaches the token automatically:

```typescript
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Redirect to login on 401
apiClient.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('access_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  },
);
```

## Route Protection

Protected routes should redirect to `/login` if no token exists. Implement as a middleware:

```typescript
// middleware.ts (root of project)
import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('access_token')?.value;
  const isAuthRoute = request.nextUrl.pathname.startsWith('/login');

  if (!token && !isAuthRoute) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (token && isAuthRoute) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
```

Note: This requires switching from `localStorage` to `HttpOnly` cookies for the token (set by the API's `/auth/login` response).

## XSS Prevention

Next.js escapes all interpolated values in JSX by default. Never use `dangerouslySetInnerHTML` with user-supplied data:

```tsx
// Safe — Next.js escapes this
<p>{userContent}</p>

// DANGEROUS — do not do this
<div dangerouslySetInnerHTML={{ __html: userContent }} />
```

If markdown or HTML rendering is needed, use a sanitization library (DOMPurify) before passing to `dangerouslySetInnerHTML`.

## Content Security Policy

Add to `next.config.mjs` for production:

```javascript
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-XSS-Protection', value: '1; mode=block' },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",   // 'unsafe-inline' needed for Next.js hydration
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "connect-src 'self' https://api.recolayer.ai",
    ].join('; '),
  },
];

export default {
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  },
};
```

## Sensitive Data Display

Never log tokens, API keys, or user PII in `console.log`:

```tsx
// Wrong
console.log('User logged in:', { token, email });

// If logging is needed, redact
console.log('User logged in:', { email, tokenPrefix: token.slice(0, 8) });
```

## Environment Variables

Only `NEXT_PUBLIC_` prefixed vars are exposed to the browser. Secrets must stay server-side:

```bash
# Safe — only the API URL goes to the client
NEXT_PUBLIC_API_URL=https://api.recolayer.ai/api/v1

# Never use NEXT_PUBLIC_ for secrets
# WRONG:
NEXT_PUBLIC_JWT_SECRET=mysecret   # visible to anyone with browser devtools
```
