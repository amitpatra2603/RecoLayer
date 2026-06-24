# RecoLayer API

NestJS 10 backend — the core engine for event ingestion, recommendation generation, and tenant management.

## Stack

| Layer | Technology |
|---|---|
| Framework | NestJS 10 (class-based) |
| Language | TypeScript 5 (strict) |
| Primary DB | PostgreSQL 16 via TypeORM |
| Graph DB | Neo4j 5 via neo4j-driver |
| Cache | Redis 7 via ioredis |
| Auth | JWT + Passport.js |
| Docs | Swagger / OpenAPI |
| Tests | Jest + Supertest |

## Local Setup

```bash
# 1. Start databases
docker compose -f infra/docker/docker-compose.dev.yml up -d

# 2. Copy env
cp .env.example .env   # edit secrets

# 3. Run
pnpm dev:api
# → http://localhost:3001/api/v1
# → http://localhost:3001/api/docs  (Swagger UI)
```

## Module Map

```
src/
├── main.ts                    ← bootstrap, Swagger, global middleware
├── app.module.ts              ← root module, imports all feature modules
├── app.controller.ts          ← GET /api/health
├── config/
│   └── configuration.ts       ← typed config factory (ConfigService)
├── database/
│   ├── postgres/
│   │   └── database.module.ts ← TypeORM async setup
│   └── neo4j/
│       ├── neo4j.module.ts    ← global Neo4j module
│       └── neo4j.service.ts   ← run/read/write helpers
├── modules/
│   ├── auth/                  ← JWT register/login/refresh
│   ├── tenant/                ← tenant CRUD + API key management
│   ├── user/                  ← user entity + service
│   ├── catalog/               ← products + categories
│   ├── event/                 ← event tracking → Neo4j sync
│   ├── recommendation/        ← recommendation engine (FBT + similar users)
│   └── analytics/             ← event aggregation queries
└── common/
    ├── decorators/            ← @CurrentUser()
    ├── filters/               ← AllExceptionsFilter
    ├── guards/                ← ApiKeyGuard
    └── interceptors/          ← LoggingInterceptor
```

## API Routes

```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh

GET    /api/v1/tenant             ← JWT required
GET    /api/v1/tenant/api-keys
POST   /api/v1/tenant/api-keys
DELETE /api/v1/tenant/api-keys/:id

POST   /api/v1/catalog/products   ← JWT required
GET    /api/v1/catalog/products
GET    /api/v1/catalog/products/:id
PUT    /api/v1/catalog/products/:id
DELETE /api/v1/catalog/products/:id

POST   /api/v1/events             ← API key required (x-api-key header)
GET    /api/v1/recommendations    ← API key required

GET    /api/v1/analytics/overview
GET    /api/v1/analytics/recommendations
```

## Docs

| File | What it covers |
|---|---|
| [architecture.md](./architecture.md) | Module structure, data flow, database patterns |
| [developer-guide.md](./developer-guide.md) | Class-based conventions, code generation templates |
| [security.md](./security.md) | Auth, guards, API keys, hardening |
| [testing.md](./testing.md) | Unit, integration, e2e test patterns |
| [error-handling.md](./error-handling.md) | Exception filters, HTTP errors, custom exceptions |
| [api-reference.md](./api-reference.md) | All endpoints with request/response shapes |
| [database.md](./database.md) | TypeORM entities, Neo4j Cypher, migrations |
