import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { Client } from 'pg';

import { PlatformTenantService } from '../platform/platform-tenant.service';
import { createTenantDataSource, TenantDbCredentials } from './tenant-data-source.factory';

@Injectable()
export class TenantDatabaseManager {
  private readonly logger = new Logger(TenantDatabaseManager.name);
  private readonly cache = new Map<string, DataSource>();

  constructor(
    private readonly config: ConfigService,
    private readonly platformTenantService: PlatformTenantService,
  ) {}

  async getDataSource(slug: string): Promise<DataSource> {
    if (this.cache.has(slug)) return this.cache.get(slug)!;

    const dbRecord = await this.platformTenantService.findDatabaseBySlug(slug);
    if (!dbRecord) throw new NotFoundException(`Tenant "${slug}" has no database configured`);

    const creds: TenantDbCredentials = {
      host: dbRecord.dbHost,
      port: dbRecord.dbPort,
      database: dbRecord.dbName,
      username: dbRecord.dbUser,
      password: dbRecord.dbPassword,
    };

    const ds = createTenantDataSource(creds);
    if (!ds.isInitialized) await ds.initialize();

    this.cache.set(slug, ds);
    this.logger.log(`DataSource initialised for tenant: ${slug}`);
    return ds;
  }

  async provision(slug: string): Promise<{ creds: TenantDbCredentials; dbConfig: import('../platform/platform-tenant.service').TenantDbConfig }> {
    const dbName = `recolayer_tenant_${slug}`;
    const dbHost = this.config.get<string>('adminDb.host', 'localhost');
    const dbPort = this.config.get<number>('adminDb.port', 5432);
    const dbUser = this.config.get<string>('platformDb.username', 'recolayer_platform');
    const dbPassword = this.config.get<string>('platformDb.password', 'recolayer_dev_password');

    await this.createDatabase(dbName, dbHost, dbPort, dbUser);

    const creds: TenantDbCredentials = { host: dbHost, port: dbPort, database: dbName, username: dbUser, password: dbPassword };
    const ds = createTenantDataSource(creds);
    await ds.initialize();
    await ds.runMigrations();

    this.cache.set(slug, ds);
    this.logger.log(`Provisioned tenant DB: ${dbName}`);

    return {
      creds,
      dbConfig: { dbName, dbHost, dbPort, dbUser, dbPassword },
    };
  }

  private async createDatabase(
    dbName: string,
    host: string,
    port: number,
    grantUser: string,
  ): Promise<void> {
    const adminUser = this.config.get<string>('adminDb.user', 'postgres');
    const adminPassword = this.config.get<string>('adminDb.password', 'postgres');

    const client = new Client({ host, port, database: 'postgres', user: adminUser, password: adminPassword });
    await client.connect();
    try {
      await client.query(`CREATE DATABASE "${dbName}"`);
      await client.query(`GRANT ALL PRIVILEGES ON DATABASE "${dbName}" TO "${grantUser}"`);
      this.logger.log(`Created Postgres database: ${dbName}`);
    } finally {
      await client.end();
    }
  }

  async destroyDataSource(slug: string): Promise<void> {
    const ds = this.cache.get(slug);
    if (ds?.isInitialized) await ds.destroy();
    this.cache.delete(slug);
  }
}
