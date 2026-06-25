import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePlatformSchema1719000000001 implements MigrationInterface {
  name = 'CreatePlatformSchema1719000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    await queryRunner.query(`
      CREATE TYPE "public"."tenant_plan_enum" AS ENUM (
        'free_trial', 'starter', 'growth', 'enterprise'
      )
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."tenant_status_enum" AS ENUM (
        'provisioning', 'active', 'suspended'
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "tenants" (
        "id"           UUID         NOT NULL DEFAULT uuid_generate_v4(),
        "slug"         VARCHAR(30)  NOT NULL,
        "companyName"  VARCHAR(100) NOT NULL,
        "ownerName"    VARCHAR(100) NOT NULL,
        "ownerEmail"   VARCHAR(255) NOT NULL,
        "ownerMobile"  VARCHAR(20),
        "plan"   "public"."tenant_plan_enum"   NOT NULL DEFAULT 'free_trial',
        "status" "public"."tenant_status_enum" NOT NULL DEFAULT 'provisioning',
        "createdAt"    TIMESTAMPTZ  NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_tenants_slug"       UNIQUE ("slug"),
        CONSTRAINT "UQ_tenants_ownerEmail" UNIQUE ("ownerEmail"),
        CONSTRAINT "PK_tenants"            PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "tenant_databases" (
        "id"         UUID         NOT NULL DEFAULT uuid_generate_v4(),
        "tenantId"   UUID         NOT NULL,
        "dbName"     VARCHAR(100) NOT NULL,
        "dbHost"     VARCHAR(255) NOT NULL,
        "dbPort"     INTEGER      NOT NULL DEFAULT 5432,
        "dbUser"     VARCHAR(100) NOT NULL,
        "dbPassword" VARCHAR(255) NOT NULL,
        "createdAt"  TIMESTAMPTZ  NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_tenant_databases_tenantId" UNIQUE ("tenantId"),
        CONSTRAINT "PK_tenant_databases"           PRIMARY KEY ("id"),
        CONSTRAINT "FK_tenant_databases_tenantId"
          FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "tenant_databases"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "tenants"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."tenant_status_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."tenant_plan_enum"`);
  }
}
