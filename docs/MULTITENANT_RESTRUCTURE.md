# Multi-Tenant Restructure Plan

**Goal**: Move from a single shared PostgreSQL database to a subdomain-based,
database-per-tenant architecture. Each customer gets their own isolated Postgres
database. The main domain (`recolayer.app`) handles registration only. All logins
happen at the tenant's own subdomain (`{slug}.recolayer.app`).

---

## Current State vs Target State

| Concern | Current | Target |
|---|---|---|
| Database model | Single shared DB, all tenants in one DB | Platform DB + one DB per tenant |
| Tenant isolation | `tenantId` column on every row | Separate DB per tenant (no tenantId needed) |
| Registration | Creates tenant + user, returns JWT | Creates tenant + provisions DB + sends email |
| Login | `POST /auth/login` (no subdomain awareness) | Only at `{slug}.recolayer.app/login` |
| Subdomain routing | Not implemented | Middleware reads `Host` header, routes to tenant DB |
| Email | Not implemented | Welcome email with subdomain URL + credentials |
| TypeORM setup | Static single DataSource | Dynamic DataSource pool per tenant |

---

## New Database Architecture

### Platform DB — `recolayer_platform`
Stores tenant registry and connection info for each tenant's DB.
This DB never stores merchant data — only platform metadata.

```
tenants
  id            uuid PK
  slug          varchar(30) UNIQUE  -- [a-z0-9] only, 3–30 chars
  company_name  varchar(100)
  owner_name    varchar(100)
  owner_email   varchar(255)
  owner_mobile  varchar(20)
  plan          enum (free_trial | starter | growth | enterprise)
  status        enum (provisioning | active | suspended)
  created_at    timestamptz

tenant_databases
  id            uuid PK
  tenant_id     uuid FK → tenants.id
  db_name       varchar(100)        -- e.g. recolayer_tenant_aura
  db_host       varchar(255)
  db_port       int
  db_user       varchar(100)
  db_password   varchar(255)        -- AES-256 encrypted at rest
  created_at    timestamptz
```

### Tenant DB — `recolayer_tenant_{slug}` (one per customer)
Contains everything for that merchant. No `tenantId` column needed anywhere
— isolation is at the DB level.

```
users           id, name, email, password, mobile, role, is_active, created_at
api_keys        id, key, name, is_active, last_used_at, created_at
products        id, external_id, name, description, price, image_url, category_id, metadata, is_active
categories      id, name, slug, parent_id, created_at
events          id, user_id, session_id, type, product_id, query, metadata, created_at
recommendations id, user_id, context_product_id, strategy, product_ids, scores, created_at
```

Key differences from current:
- No `tenantId` column on any table (DB is the tenant boundary)
- `users` table is **in the tenant DB** (not the platform DB)
- `api_keys` table is **in the tenant DB** (not linked to platform tenant entity)

---

## Implementation Phases

---

### Phase 1 — Platform DB Setup

**What**: Create a separate TypeORM DataSource for the platform DB with its own
entities and migrations. This runs at startup and always stays connected.

**Files to create:**
```
apps/api/src/database/platform/
  platform-database.module.ts     -- TypeORM module for platform DB (named: 'platform')
  platform-data-source.ts         -- DataSource config for CLI migrations
  entities/
    tenant.entity.ts              -- Platform Tenant (slug, company_name, status, plan)
    tenant-database.entity.ts     -- TenantDatabase (db_name, db_host, credentials)
  migrations/
    0001-CreatePlatformSchema.ts  -- Creates tenants + tenant_databases tables
```

**Files to modify:**
```
apps/api/src/app.module.ts        -- Add PlatformDatabaseModule, remove old DatabaseModule
apps/api/package.json             -- Add migration:platform script pointing to platform-data-source.ts
.env / .env.example               -- Add PLATFORM_DB_* vars (separate from tenant DB credentials)
                                  -- Add DB_ADMIN_USER, DB_ADMIN_PASSWORD (for CREATE DATABASE)
                                  -- Add APP_DOMAIN=recolayer.app
```

**Remove:**
```
apps/api/src/database/postgres/database.module.ts  -- replaced by platform + tenant dynamic
apps/api/src/database/postgres/data-source.ts      -- replaced by platform-data-source.ts
apps/api/src/database/postgres/migrations/*        -- replaced by platform migrations + tenant migrations
```

---

### Phase 2 — Tenant DB Migrations (template schema)

**What**: Define the per-tenant DB schema as a separate set of TypeORM migrations.
These run every time a new tenant DB is provisioned, not at app startup.

**Files to create:**
```
apps/api/src/database/tenant/
  tenant-data-source.ts            -- DataSource factory (takes runtime credentials)
  migrations/
    0001-CreateTenantSchema.ts     -- Creates all tenant tables (users, products, events, etc.)
    0002-EventProductIdVarchar.ts  -- Port of existing fix migration
  entities/                        -- Symlink or re-export from modules (avoids duplication)
    index.ts                       -- Barrel: re-exports all tenant entities
```

**Key change in entities**: Remove `@Column() tenantId` from every entity.
Products, Events, Recommendations, etc. no longer need a `tenantId` column
because the DB itself is the tenant boundary.

---

### Phase 3 — Tenant Database Manager

**What**: A singleton service that manages a pool of live `DataSource` instances,
one per tenant. On first request for a slug, it looks up credentials from the
platform DB, creates the DataSource, and caches it in a `Map`.

**Files to create:**
```
apps/api/src/database/tenant/
  tenant-db-manager.service.ts    -- Manages Map<slug, DataSource>
  tenant-db-manager.module.ts     -- Exports TenantDatabaseManager as global
```

**`TenantDatabaseManager` API:**
```typescript
getDataSource(slug: string): Promise<DataSource>
  // Returns cached DataSource or creates a new one from platform DB credentials

provision(slug: string, dbName: string): Promise<TenantDatabase>
  // 1. CREATE DATABASE recolayer_tenant_{slug} in Postgres
  // 2. Create DataSource for the new DB
  // 3. Run all tenant migrations on that DataSource
  // 4. Cache the DataSource
  // 5. Save credentials to platform tenant_databases table
  // 6. Return TenantDatabase record
```

---

### Phase 4 — Subdomain Middleware + Tenant Context

**What**: NestJS middleware that runs on every request to `*.recolayer.app`.
Extracts the subdomain slug, fetches the tenant's DataSource, and attaches
it to the request object. All downstream controllers/services read from it.

**Files to create:**
```
apps/api/src/common/middleware/
  tenant-context.middleware.ts    -- Extracts slug from Host header, attaches dataSource

apps/api/src/common/decorators/
  tenant-db.decorator.ts          -- @TenantDb() param decorator → reads from request
```

**Request flow:**
```
Host: aura.recolayer.app
  → middleware extracts slug = "aura"
  → TenantDatabaseManager.getDataSource("aura") → DataSource
  → req.tenantSlug = "aura"
  → req.tenantDataSource = DataSource (aura's DB)
  → controller uses @TenantDb() to get the DataSource
  → service calls dataSource.getRepository(User).findOne(...)
```

**Local development**: `Host` header on localhost will be `localhost:3001`.
We will use a query param `?tenant=aura` as a fallback for local dev,
controlled by `NODE_ENV=development` check in the middleware.

---

### Phase 5 — Update All Module Services

**What**: All module services currently use `@InjectRepository(Entity)` which
reads from the global (now removed) TypeORM DataSource. They need to accept
a `DataSource` at the call site and use `dataSource.getRepository(Entity)`.

**Pattern change** — from:
```typescript
constructor(@InjectRepository(User) private repo: Repository<User>) {}
findByEmail(email: string) { return this.repo.findOne({ where: { email } }); }
```

To:
```typescript
findByEmail(ds: DataSource, email: string) {
  return ds.getRepository(User).findOne({ where: { email } });
}
```

Services become **stateless** — no injected repository, just methods that
take a DataSource. Controllers pass `req.tenantDataSource` down.

**Modules to update:**
- `UserModule` / `UserService`
- `TenantModule` / `TenantService` (moves to platform DB operations)
- `CatalogModule` / `CatalogService`
- `EventModule` / `EventService`
- `RecommendationModule` / `RecommendationService`
- `AnalyticsModule` / `AnalyticsService`

**API key validation** (`common/guards/api-key.guard.ts`):
- Extracts slug from Host header
- Gets tenant DataSource
- Validates API key against tenant DB's `api_keys` table

---

### Phase 6 — Rework Auth Module

**What**: Completely rewrite register and login to match the new flow.

#### `POST /auth/register` (main domain only — no subdomain)

```
Request body:
  company_name  string
  slug          string   ← validated: ^[a-z0-9]{3,30}$, not in reserved list
  owner_name    string
  email         string
  mobile        string
  password      string
  plan          "free_trial"  (hardcoded for now)

Steps:
  1. Validate slug format (regex)
  2. Check reserved slugs: www, api, app, admin, mail, smtp, dashboard, billing, status
  3. Check slug uniqueness in platform DB
  4. Check email uniqueness in platform DB (prevent duplicate owners)
  5. Create tenant record in platform DB (status: PROVISIONING)
  6. Call TenantDatabaseManager.provision(slug)
     → creates recolayer_tenant_{slug} DB
     → runs tenant migrations
     → saves DB credentials to platform tenant_databases
  7. Hash password (bcrypt, rounds=12)
  8. Create admin user in the new tenant DB (role: admin)
  9. Update tenant status → ACTIVE in platform DB
  10. Send welcome email (EmailService)
  11. Return: { message: "Account created", loginUrl: "https://{slug}.recolayer.app/login" }
      (no JWT — user must login via subdomain)

Error handling:
  - If provision fails: rollback tenant record, return 500
  - Slug conflict: 409 Conflict
  - Email conflict: 409 Conflict
```

#### `POST /auth/login` (subdomain only — requires tenant context from middleware)

```
Request body:
  email     string
  password  string

Steps (tenant slug from req.tenantSlug, DataSource from req.tenantDataSource):
  1. Validate tenant is active (check platform DB by slug)
  2. Find user by email in tenant DB (via req.tenantDataSource)
  3. Compare password (bcrypt)
  4. Sign JWT: { sub: userId, email, tenantSlug }
  5. Return: { accessToken, refreshToken, user: { id, name, email, role } }

Error: if no subdomain context → 400 "Login must be done via your tenant URL"
```

#### JWT payload change
```typescript
// Current
{ sub: userId, email: string, tenantId: string }   // tenantId = UUID

// New
{ sub: userId, email: string, tenantSlug: string }  // slug = "aura"
```

`JwtStrategy.validate()` uses `tenantSlug` to get the DataSource and load the user.

---

### Phase 7 — Email Module

**What**: A simple email service using the existing Resend API key from `.env`.
Called only during registration to send the welcome email.

**Files to create:**
```
apps/api/src/modules/email/
  email.module.ts
  email.service.ts
```

**`EmailService.sendWelcomeEmail()`** sends:
```
To: owner email
Subject: Your RecoLayer account is ready

Body:
  Hi {name},
  Your RecoLayer workspace for {company_name} has been created.

  Login at: https://{slug}.recolayer.app/login
  Email: {email}

  You can invite your team and generate API keys from your dashboard.
```

---

### Phase 8 — Environment Variables

New variables to add to `.env` and `.env.example`:

```bash
# Platform DB (separate from tenant DBs)
PLATFORM_DB_HOST=localhost
PLATFORM_DB_PORT=5432
PLATFORM_DB_NAME=recolayer_platform
PLATFORM_DB_USER=recolayer_platform
PLATFORM_DB_PASSWORD=...

# Postgres admin credentials (needed to CREATE DATABASE for new tenants)
DB_ADMIN_HOST=localhost
DB_ADMIN_PORT=5432
DB_ADMIN_USER=postgres
DB_ADMIN_PASSWORD=...

# App domain (used to construct subdomain URLs)
APP_DOMAIN=recolayer.app

# Keep existing POSTGRES_* vars for now as tenant DB defaults
# (all new tenant DBs created on the same host by default)
```

---

## File Change Summary

### New files (create)
```
apps/api/src/database/platform/platform-database.module.ts
apps/api/src/database/platform/platform-data-source.ts
apps/api/src/database/platform/entities/tenant.entity.ts
apps/api/src/database/platform/entities/tenant-database.entity.ts
apps/api/src/database/platform/migrations/0001-CreatePlatformSchema.ts

apps/api/src/database/tenant/tenant-data-source.factory.ts
apps/api/src/database/tenant/tenant-db-manager.service.ts
apps/api/src/database/tenant/tenant-db-manager.module.ts
apps/api/src/database/tenant/migrations/0001-CreateTenantSchema.ts
apps/api/src/database/tenant/migrations/0002-EventProductIdVarchar.ts

apps/api/src/common/middleware/tenant-context.middleware.ts
apps/api/src/common/decorators/tenant-db.decorator.ts

apps/api/src/modules/email/email.module.ts
apps/api/src/modules/email/email.service.ts

apps/api/src/modules/auth/dto/register-tenant.dto.ts   (replaces register.dto.ts)
```

### Modified files (significant changes)
```
apps/api/src/app.module.ts                          -- wire new modules, remove old DB module
apps/api/src/config/configuration.ts               -- add platform DB + admin DB + APP_DOMAIN
apps/api/src/modules/auth/auth.service.ts          -- full rewrite of register + login
apps/api/src/modules/auth/auth.module.ts           -- update imports
apps/api/src/modules/auth/strategies/jwt.strategy.ts -- tenantSlug in payload
apps/api/src/modules/user/user.service.ts          -- stateless (DataSource param)
apps/api/src/modules/tenant/tenant.service.ts      -- operates on platform DB
apps/api/src/modules/catalog/catalog.service.ts    -- stateless (DataSource param)
apps/api/src/modules/event/event.service.ts        -- stateless (DataSource param)
apps/api/src/modules/recommendation/recommendation.service.ts
apps/api/src/modules/analytics/analytics.service.ts
apps/api/src/common/guards/api-key.guard.ts        -- use tenant DataSource
```

### Deleted files
```
apps/api/src/database/postgres/database.module.ts
apps/api/src/database/postgres/data-source.ts
apps/api/src/database/postgres/migrations/*        -- replaced by platform + tenant migrations
apps/api/src/modules/tenant/entities/tenant.entity.ts  -- replaced by platform entity
apps/api/src/modules/tenant/entities/api-key.entity.ts -- moves to tenant DB
```

---

## Implementation Order

1. [ ] **Phase 1** — Platform DB entities + module + migration
2. [ ] **Phase 2** — Tenant DB migration files (template schema, strip tenantId)
3. [ ] **Phase 3** — TenantDatabaseManager service
4. [ ] **Phase 4** — TenantContextMiddleware + @TenantDb() decorator
5. [ ] **Phase 5** — Update app.module.ts to wire everything
6. [ ] **Phase 6** — Rework auth module (register + login)
7. [ ] **Phase 7** — Email module (Resend welcome email)
8. [ ] **Phase 8** — Update all module services (stateless DataSource pattern)
9. [ ] **Phase 9** — Update API key guard
10. [ ] **Phase 10** — Update .env and configuration.ts
11. [ ] **Phase 11** — Typecheck + smoke test end-to-end

---

## What Is NOT Changing

- Neo4j module and recommendation graph logic (tenantId in graph nodes stays as-is)
- Redis module
- Swagger setup
- Rate limiting
- Helmet / compression / validation pipe
- `@CurrentUser()` decorator (still reads from JWT)
- `@TenantId()` decorator (still useful for Neo4j calls that need tenantId from JWT)
- NestJS module boundaries and folder structure conventions
- Shared libs (shared-types, utils, constants)
