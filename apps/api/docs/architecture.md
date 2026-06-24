# API Architecture

## Overview

The API follows a **feature-module architecture** — each business domain owns its own module, controller, service, entities, and DTOs. No cross-module imports except through explicitly exported providers.

```
Request → Controller → Service → Repository / Neo4jService
                              ↓
                         PostgreSQL  +  Neo4j
```

## Module Dependency Graph

```
AppModule
├── ConfigModule (global)
├── ThrottlerModule (global)
├── DatabaseModule         ← TypeORM + PostgreSQL
├── Neo4jModule (global)   ← Neo4j driver
├── AuthModule
│   └── imports: UserModule, JwtModule, PassportModule
├── TenantModule
│   └── entities: Tenant, ApiKey
├── UserModule
│   └── entities: User
├── CatalogModule
│   └── entities: Product, Category
│   └── imports: Neo4jModule (global)
├── EventModule
│   └── entities: Event
│   └── imports: TenantModule, Neo4jModule (global)
├── RecommendationModule
│   └── entities: Recommendation
│   └── imports: Neo4jModule (global)
└── AnalyticsModule
    └── uses: DataSource (raw SQL)
```

## Dual-Database Pattern

RecoLayer uses two databases with distinct responsibilities:

### PostgreSQL — Structured Data (TypeORM)

Stores all authoritative records:

```
tenants        → tenant metadata, plan tier
users          → credentials, role, tenantId FK
api_keys       → hashed keys, tenantId FK
products       → catalog, external IDs, metadata JSONB
categories     → product taxonomy
events         → all tracked interactions (append-only)
recommendations → snapshot results for caching
```

### Neo4j — Relationship Graph (neo4j-driver)

Stores interaction graph for fast traversal:

```
(:User {id, tenantId})
(:Product {id, tenantId, name, categoryId})
(:Keyword {term, tenantId})

(User)-[:VIEWED    {weight: 2,  count, lastAt}]->(Product)
(User)-[:CLICKED   {weight: 1,  count, lastAt}]->(Product)
(User)-[:CARTED    {weight: 6,  count, lastAt}]->(Product)
(User)-[:WISHLISTED{weight: 5,  count, lastAt}]->(Product)
(User)-[:PURCHASED {weight: 10, count, lastAt}]->(Product)
(Product)-[:BELONGS_TO]->(Category)
(Product)-[:SIMILAR]->(Product)
```

**Rule:** Write to PostgreSQL first (source of truth), then mirror to Neo4j for graph queries. Never read recommendations from PostgreSQL.

## Data Flow — Event Tracking

```
SDK/Client
  → POST /api/v1/events  { x-api-key: rl_xxx }
  → ApiKeyGuard validates key → attaches tenantId
  → EventController.track()
  → EventService.track()
      1. INSERT into events (PostgreSQL)
      2. if productId: MERGE (User)-[:REL]->(Product) in Neo4j
         with weight and count accumulation
```

## Data Flow — Recommendations

```
GET /api/v1/recommendations?userId=u1&productId=p1
  → ApiKeyGuard
  → RecommendationController
  → RecommendationService.getRecommendations()
      parallel:
        frequentlyBoughtTogether(tenantId, productId) → Cypher READ
        similarUsers(tenantId, userId) → Cypher READ
      mergeAndRank() → dedupe + sort by score
  → return RecommendedProduct[]
```

## Versioning Strategy

All routes are URI-versioned: `/api/v1/...`

```typescript
// main.ts
app.setGlobalPrefix('api');
app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });

// controller
@Controller('events')
export class EventController {
  @Post()
  @Version('1')     // → /api/v1/events
  track() {}
}
```

New breaking changes get `@Version('2')` on specific endpoints only — old versions stay live.

## Multi-Tenancy

Tenants are isolated at every layer:

1. **API layer** — `@CurrentUser()` extracts `tenantId` from JWT, or `ApiKeyGuard` from API key lookup
2. **Service layer** — every query includes `WHERE tenantId = $tenantId`
3. **Entity layer** — `@Index()` on `tenantId` in all entities
4. **Neo4j layer** — all nodes carry `{tenantId}` property; all Cypher filters by `tenantId`

```typescript
// Service always scopes by tenantId
async findAll(tenantId: string) {
  return this.productRepo.find({ where: { tenantId, isActive: true } });
}
```

## Configuration Architecture

Single typed configuration factory at `src/config/configuration.ts`:

```typescript
// All environment access goes through ConfigService — never process.env directly
const dbHost = this.config.get<string>('postgres.host');
```

The factory returns a nested object that TypeScript understands. `ConfigModule.forRoot({ isGlobal: true })` means any module can inject `ConfigService` without re-importing.

## Request Lifecycle

```
Incoming Request
  ↓
Middleware (helmet, compression, cors)
  ↓
Guards (ThrottlerGuard → JwtAuthGuard | ApiKeyGuard)
  ↓
Interceptors (LoggingInterceptor — start timer)
  ↓
Pipes (ValidationPipe — class-validator)
  ↓
Controller
  ↓
Service
  ↓
Interceptors (LoggingInterceptor — log duration)
  ↓
Response
  ↓
ExceptionFilter (AllExceptionsFilter — catches any unhandled throw)
```
