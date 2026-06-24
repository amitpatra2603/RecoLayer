import { MigrationInterface, QueryRunner } from 'typeorm';

// events.productId was created as UUID but SDK callers pass their own external
// product IDs which are not always UUIDs — change to VARCHAR
export class EventProductIdVarchar1719000000001 implements MigrationInterface {
  name = 'EventProductIdVarchar1719000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "events"
        ALTER COLUMN "productId" TYPE VARCHAR USING "productId"::text
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "events"
        ALTER COLUMN "productId" TYPE UUID USING "productId"::uuid
    `);
  }
}
