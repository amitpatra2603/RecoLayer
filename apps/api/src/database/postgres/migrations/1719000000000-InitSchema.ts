import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitSchema1719000000000 implements MigrationInterface {
  name = 'InitSchema1719000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Required for uuid_generate_v4() default values
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    // ---------- ENUMS ----------
    await queryRunner.query(`
      CREATE TYPE "public"."tenant_plan_enum" AS ENUM ('starter', 'growth', 'enterprise')
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."user_role_enum" AS ENUM ('admin', 'owner', 'member')
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."event_type_enum" AS ENUM (
        'PAGE_VIEW', 'PRODUCT_VIEW', 'SEARCH', 'CLICK',
        'WISHLIST', 'ADD_TO_CART', 'REMOVE_FROM_CART', 'PURCHASE'
      )
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."recommendation_strategy_enum" AS ENUM (
        'frequently_bought_together', 'similar_users',
        'category_similarity', 'trending'
      )
    `);

    // ---------- TENANTS ----------
    await queryRunner.query(`
      CREATE TABLE "tenants" (
        "id"        UUID        NOT NULL DEFAULT uuid_generate_v4(),
        "name"      VARCHAR     NOT NULL,
        "slug"      VARCHAR     NOT NULL,
        "plan"      "public"."tenant_plan_enum" NOT NULL DEFAULT 'starter',
        "isActive"  BOOLEAN     NOT NULL DEFAULT true,
        "website"   VARCHAR,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_tenants_name" UNIQUE ("name"),
        CONSTRAINT "UQ_tenants_slug" UNIQUE ("slug"),
        CONSTRAINT "PK_tenants" PRIMARY KEY ("id")
      )
    `);

    // ---------- USERS ----------
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id"        UUID        NOT NULL DEFAULT uuid_generate_v4(),
        "name"      VARCHAR     NOT NULL,
        "email"     VARCHAR     NOT NULL,
        "password"  VARCHAR     NOT NULL,
        "role"      "public"."user_role_enum" NOT NULL DEFAULT 'owner',
        "tenantId"  UUID        NOT NULL,
        "isActive"  BOOLEAN     NOT NULL DEFAULT true,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_users_email" UNIQUE ("email"),
        CONSTRAINT "PK_users" PRIMARY KEY ("id"),
        CONSTRAINT "FK_users_tenantId"
          FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_users_email"    ON "users" ("email")`);
    await queryRunner.query(`CREATE INDEX "IDX_users_tenantId" ON "users" ("tenantId")`);

    // ---------- API KEYS ----------
    await queryRunner.query(`
      CREATE TABLE "api_keys" (
        "id"         UUID        NOT NULL DEFAULT uuid_generate_v4(),
        "key"        VARCHAR     NOT NULL,
        "name"       VARCHAR     NOT NULL,
        "isActive"   BOOLEAN     NOT NULL DEFAULT true,
        "lastUsedAt" TIMESTAMPTZ,
        "tenantId"   UUID        NOT NULL,
        "createdAt"  TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_api_keys_key" UNIQUE ("key"),
        CONSTRAINT "PK_api_keys" PRIMARY KEY ("id"),
        CONSTRAINT "FK_api_keys_tenantId"
          FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_api_keys_tenantId" ON "api_keys" ("tenantId")`);

    // ---------- CATEGORIES ----------
    await queryRunner.query(`
      CREATE TABLE "categories" (
        "id"        UUID        NOT NULL DEFAULT uuid_generate_v4(),
        "tenantId"  UUID        NOT NULL,
        "name"      VARCHAR     NOT NULL,
        "slug"      VARCHAR,
        "parentId"  UUID,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_categories" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_categories_tenantId" ON "categories" ("tenantId")`);

    // ---------- PRODUCTS ----------
    await queryRunner.query(`
      CREATE TABLE "products" (
        "id"          UUID           NOT NULL DEFAULT uuid_generate_v4(),
        "tenantId"    UUID           NOT NULL,
        "externalId"  VARCHAR,
        "name"        VARCHAR        NOT NULL,
        "description" TEXT,
        "price"       NUMERIC(10,2),
        "imageUrl"    VARCHAR,
        "categoryId"  UUID,
        "metadata"    JSONB,
        "isActive"    BOOLEAN        NOT NULL DEFAULT true,
        "createdAt"   TIMESTAMPTZ    NOT NULL DEFAULT now(),
        "updatedAt"   TIMESTAMPTZ    NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_products_tenantId_externalId" UNIQUE ("tenantId", "externalId"),
        CONSTRAINT "PK_products" PRIMARY KEY ("id"),
        CONSTRAINT "FK_products_categoryId"
          FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET NULL
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_products_tenantId"   ON "products" ("tenantId")`);
    await queryRunner.query(`CREATE INDEX "IDX_products_categoryId" ON "products" ("categoryId")`);
    await queryRunner.query(`CREATE INDEX "IDX_products_isActive"   ON "products" ("isActive")`);

    // ---------- EVENTS ----------
    await queryRunner.query(`
      CREATE TABLE "events" (
        "id"        UUID        NOT NULL DEFAULT uuid_generate_v4(),
        "tenantId"  UUID        NOT NULL,
        "userId"    VARCHAR,
        "sessionId" VARCHAR,
        "type"      "public"."event_type_enum" NOT NULL,
        "productId" UUID,
        "query"     VARCHAR,
        "metadata"  JSONB,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_events" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_events_tenantId_userId_createdAt"
        ON "events" ("tenantId", "userId", "createdAt")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_events_tenantId_productId_type"
        ON "events" ("tenantId", "productId", "type")
    `);

    // ---------- RECOMMENDATIONS ----------
    await queryRunner.query(`
      CREATE TABLE "recommendations" (
        "id"               UUID        NOT NULL DEFAULT uuid_generate_v4(),
        "tenantId"         UUID        NOT NULL,
        "userId"           VARCHAR,
        "contextProductId" UUID,
        "strategy"         "public"."recommendation_strategy_enum" NOT NULL,
        "productIds"       JSONB       NOT NULL,
        "scores"           JSONB,
        "createdAt"        TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_recommendations" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_recommendations_tenantId_userId_strategy"
        ON "recommendations" ("tenantId", "userId", "strategy")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "recommendations"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "events"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "products"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "categories"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "api_keys"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "tenants"`);

    await queryRunner.query(`DROP TYPE IF EXISTS "public"."recommendation_strategy_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."event_type_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."user_role_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."tenant_plan_enum"`);
  }
}
