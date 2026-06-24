# Security — API

## Authentication Model

RecoLayer uses two distinct auth mechanisms depending on the caller:

| Caller | Mechanism | Header |
|---|---|---|
| Dashboard (merchant) | JWT Bearer token | `Authorization: Bearer <token>` |
| SDK / Widget (end-user browser) | API Key | `x-api-key: rl_<key>` |

### JWT Auth Flow

```
1. POST /api/v1/auth/register  → { accessToken, refreshToken }
2. POST /api/v1/auth/login     → { accessToken, refreshToken }
3. All dashboard requests      → Authorization: Bearer <accessToken>
4. POST /api/v1/auth/refresh   → new { accessToken, refreshToken }
```

JWT payload shape:
```typescript
interface JwtPayload {
  sub: string;      // userId
  email: string;
  tenantId: string;
}
```

The `JwtStrategy` validates the token and loads the user from PostgreSQL on every request. If the user no longer exists or is deactivated, the request is rejected.

### API Key Auth Flow

```
1. Dashboard creates key: POST /api/v1/tenant/api-keys
2. SDK initializes:  RecoLayer.init({ apiKey: 'rl_...' })
3. SDK calls:        POST /api/v1/events  { x-api-key: rl_... }
4. ApiKeyGuard:      validates key → looks up tenant → attaches tenantId to request
```

API key format: `rl_` prefix + 32 hex chars (UUID without hyphens).

## Applying Guards

```typescript
// JWT-protected route (dashboard operations)
@UseGuards(JwtAuthGuard)
@Controller('catalog/products')
export class CatalogController {}

// API-key-protected route (SDK operations)
@UseGuards(ApiKeyGuard)
@Controller('events')
export class EventController {}

// No auth (public)
@Controller('auth')
export class AuthController {}
```

**Rule:** Never mix `JwtAuthGuard` and `ApiKeyGuard` on the same controller.

## Password Security

Passwords are hashed with bcrypt, cost factor 12:

```typescript
const hash = await bcrypt.hash(plaintext, 12);
const valid = await bcrypt.compare(plaintext, hash);
```

Passwords are never returned in API responses. The `User` entity hides the `password` column by default:

```typescript
@Column({ select: false })  // excluded from all findOne/find queries
password: string;
```

To query with password (login flow only):

```typescript
return this.userRepo
  .createQueryBuilder('user')
  .addSelect('user.password')   // must explicitly opt in
  .where('user.email = :email', { email })
  .getOne();
```

## HTTP Security Headers

Applied globally in `main.ts` via `helmet`:

```typescript
app.use(helmet());
```

This sets: `X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection`, `Strict-Transport-Security`, `Content-Security-Policy`.

## Rate Limiting

`ThrottlerModule` applies two tiers:

```typescript
ThrottlerModule.forRoot([
  { name: 'short', ttl: 1000,  limit: 20  },   // 20 req/sec
  { name: 'long',  ttl: 60000, limit: 200 },   // 200 req/min
])
```

For higher-risk endpoints (auth), add `@Throttle` explicitly:

```typescript
import { Throttle } from '@nestjs/throttler';

@Post('login')
@Throttle({ short: { ttl: 1000, limit: 5 } })   // 5 attempts/sec max
login(@Body() dto: LoginDto) {}
```

## CORS

Configured to allow only known origins:

```typescript
app.enableCors({
  origin: [
    config.get('DASHBOARD_URL', 'http://localhost:3000'),
    config.get('STORE_URL', 'http://localhost:3002'),
  ],
  credentials: true,
});
```

In production, set `DASHBOARD_URL` and `STORE_URL` to exact domains — never `*`.

## Tenant Isolation

Every data access is scoped by `tenantId`. The tenantId always comes from the verified token/API key — never from request body or query params:

```typescript
// CORRECT — tenantId from verified auth
async findAll(@CurrentUser() user: { tenantId: string }) {
  return this.service.findAll(user.tenantId);
}

// WRONG — never trust tenantId from client
async findAll(@Query('tenantId') tenantId: string) {
  return this.service.findAll(tenantId);  // ← IDOR vulnerability
}
```

## Input Validation

`ValidationPipe` with `whitelist: true` and `forbidNonWhitelisted: true` strips and rejects any property not declared in the DTO:

```typescript
app.useGlobalPipes(new ValidationPipe({
  whitelist: true,              // strips extra properties
  forbidNonWhitelisted: true,   // throws 400 on unknown properties
  transform: true,              // converts types automatically
}));
```

All DTO properties must be validated. Minimum validators per type:
- `string` → `@IsString()` + `@MaxLength()`
- `email` → `@IsEmail()`
- `number` → `@IsNumber()` + `@Min()` + `@Max()`
- `enum` → `@IsEnum(MyEnum)`

## Secrets Management

Never access `process.env` directly in application code. Always use `ConfigService`:

```typescript
// Wrong
const secret = process.env.JWT_SECRET;

// Correct
const secret = this.config.get<string>('jwt.secret');
```

In production:
- Inject secrets via AWS Secrets Manager or environment variables on the ECS task definition
- Never commit `.env` files (`.gitignore` excludes them)
- Rotate `JWT_SECRET` and `POSTGRES_PASSWORD` on any suspected exposure

## SQL Injection Prevention

TypeORM parameterized queries are used everywhere. Never interpolate user input into queries:

```typescript
// CORRECT — parameterized
.where('user.email = :email', { email: userInput })

// WRONG — vulnerable to SQL injection
.where(`user.email = '${userInput}'`)
```

For raw SQL (analytics), always parameterize:

```typescript
// CORRECT
this.dataSource.query(
  `SELECT * FROM events WHERE "tenantId" = $1`,
  [tenantId],  // parameterized
);
```

## API Key Revocation

Keys can be revoked instantly:

```typescript
await this.apiKeyRepo.update({ id, tenantId }, { isActive: false });
```

`ApiKeyGuard` checks `isActive: true` on every request — revoked keys are rejected immediately without cache invalidation delays.
