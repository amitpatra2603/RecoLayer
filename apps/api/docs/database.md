# Database Guide — API

## Two-Database Architecture

| Database | Role | Access |
|---|---|---|
| PostgreSQL 16 | Source of truth — structured records | TypeORM |
| Neo4j 5 | Relationship graph — recommendations | neo4j-driver (direct Cypher) |

Rule: Write to PostgreSQL first, then mirror/sync to Neo4j. Recommendation reads come from Neo4j only.

---

## PostgreSQL (TypeORM)

### Connection

Configured in `src/database/postgres/database.module.ts` via `TypeOrmModule.forRootAsync`. In development, `synchronize: true` applies schema changes automatically. In production, use migrations.

### Entity Reference

| Table | Entity | Key columns |
|---|---|---|
| `tenants` | `Tenant` | `id (uuid)`, `slug (unique)`, `plan` |
| `users` | `User` | `id (uuid)`, `email (unique)`, `tenantId`, `password (hidden)` |
| `api_keys` | `ApiKey` | `id (uuid)`, `key (unique)`, `tenantId` |
| `products` | `Product` | `id (uuid)`, `tenantId`, `externalId`, `metadata (jsonb)` |
| `categories` | `Category` | `id (uuid)`, `tenantId`, `slug` |
| `events` | `Event` | `id (uuid)`, `tenantId`, `userId`, `type (enum)`, `productId` |
| `recommendations` | `Recommendation` | `id (uuid)`, `tenantId`, `strategy`, `productIds (jsonb)` |

### Adding a Migration

When `synchronize` is off (production), generate a TypeORM migration:

```bash
# Generate migration from entity changes
pnpm typeorm migration:generate -d apps/api/src/database/postgres/data-source.ts \
  src/database/postgres/migrations/AddSubscriptionTable

# Run pending migrations
pnpm typeorm migration:run -d apps/api/src/database/postgres/data-source.ts

# Revert last migration
pnpm typeorm migration:revert -d apps/api/src/database/postgres/data-source.ts
```

### Data Source Config (for CLI)

```typescript
// src/database/postgres/data-source.ts
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
dotenv.config();

export default new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT),
  database: process.env.POSTGRES_DB,
  username: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  entities: ['apps/api/src/**/*.entity.ts'],
  migrations: ['apps/api/src/database/postgres/migrations/*.ts'],
});
```

### Query Patterns

```typescript
// Simple find — always scope by tenantId
this.repo.findOne({ where: { id, tenantId } });

// Paginated list
const [items, total] = await this.repo.findAndCount({
  where: { tenantId, isActive: true },
  order: { createdAt: 'DESC' },
  skip: (page - 1) * limit,
  take: limit,
});

// Raw SQL for complex analytics
this.dataSource.query(
  `SELECT type, count(*) FROM events WHERE "tenantId" = $1 GROUP BY type`,
  [tenantId],
);

// Soft delete (preferred over hard delete)
await this.repo.update({ id, tenantId }, { isActive: false });
```

### JSONB Columns

`metadata` columns are `jsonb` — they store arbitrary key/value data from client integrations:

```typescript
@Column({ type: 'jsonb', nullable: true })
metadata: Record<string, unknown>;
```

Query inside JSONB:
```sql
WHERE metadata->>'brand' = 'Apple'
WHERE metadata @> '{"color": "Titanium"}'
```

---

## Neo4j (Graph Database)

### Connection

`Neo4jService` is a global provider injected anywhere. It wraps the driver with three methods:

```typescript
// Read-only query (uses read replica in production)
neo4j.read(cypher, params)

// Write query (MERGE, CREATE, SET)
neo4j.write(cypher, params)

// Generic (use read/write instead)
neo4j.run(cypher, params)
```

### Node Schema

```cypher
// User node — created on first event from that userId
(:User {id: String, tenantId: String})

// Product node — mirrored from PostgreSQL on product create
(:Product {id: String, tenantId: String, name: String, categoryId: String})
```

### Relationship Schema

```cypher
(User)-[:VIEWED     {weight: 2,  count: Int, lastAt: DateTime}]->(Product)
(User)-[:CLICKED    {weight: 1,  count: Int, lastAt: DateTime}]->(Product)
(User)-[:WISHLISTED {weight: 5,  count: Int, lastAt: DateTime}]->(Product)
(User)-[:CARTED     {weight: 6,  count: Int, lastAt: DateTime}]->(Product)
(User)-[:PURCHASED  {weight: 10, count: Int, lastAt: DateTime}]->(Product)
```

Relationships use `MERGE` so multiple events accumulate into a single relationship with increasing `weight` and `count`.

### Writing Interactions

```typescript
await this.neo4j.write(
  `MERGE (u:User {id: $userId, tenantId: $tenantId})
   MERGE (p:Product {id: $productId, tenantId: $tenantId})
   MERGE (u)-[r:PURCHASED]->(p)
   ON CREATE SET r.weight = $weight, r.count = 1, r.lastAt = datetime()
   ON MATCH  SET r.weight = r.weight + $weight, r.count = r.count + 1, r.lastAt = datetime()`,
  { userId, productId, tenantId, weight: 10 },
);
```

### Reading Recommendations

```cypher
// Frequently Bought Together
MATCH (p:Product {id: $productId, tenantId: $tenantId})<-[:PURCHASED]-(u:User)
      -[:PURCHASED]->(other:Product {tenantId: $tenantId})
WHERE other.id <> $productId
RETURN other.id AS productId, count(u) AS coCount
ORDER BY coCount DESC LIMIT $limit

// Similar Users
MATCH (u:User {id: $userId, tenantId: $tenantId})-[]->(p:Product)
      <-[]-(similar:User {tenantId: $tenantId})
WHERE u <> similar
WITH similar, count(p) AS shared ORDER BY shared DESC LIMIT 10
MATCH (similar)-[r:PURCHASED|CARTED]->(rec:Product {tenantId: $tenantId})
WHERE NOT (u)-[:PURCHASED|VIEWED]->(rec)
RETURN rec.id AS productId, sum(r.weight) AS score
ORDER BY score DESC LIMIT $limit
```

### Neo4j Indexes

Create these indexes once in production:

```cypher
CREATE INDEX user_tenant IF NOT EXISTS FOR (u:User) ON (u.id, u.tenantId);
CREATE INDEX product_tenant IF NOT EXISTS FOR (p:Product) ON (p.id, p.tenantId);
```

Or run via `neo4j.write()` on application startup in the `Neo4jService.onModuleInit()`.

### Integer Values from Neo4j

Neo4j integers are not JavaScript numbers. Always call `.toNumber()`:

```typescript
const score = record.get('score').toNumber();  // not record.get('score') directly
```
