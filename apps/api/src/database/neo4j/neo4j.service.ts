import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import neo4j, { Driver, Session, QueryResult } from 'neo4j-driver';

@Injectable()
export class Neo4jService implements OnModuleInit, OnModuleDestroy {
  private driver: Driver;
  private readonly logger = new Logger(Neo4jService.name);

  constructor(private readonly config: ConfigService) {}

  async onModuleInit() {
    const uri = this.config.get<string>('neo4j.uri', 'bolt://localhost:7687');
    const user = this.config.get<string>('neo4j.user', 'neo4j');
    const password = this.config.get<string>('neo4j.password', '');

    this.driver = neo4j.driver(uri, neo4j.auth.basic(user, password));

    try {
      await this.driver.verifyConnectivity();
      this.logger.log('Neo4j connected successfully');
      await this.applySchema();
    } catch (error) {
      this.logger.warn(`Neo4j connection failed: ${(error as Error).message}`);
    }
  }

  private async applySchema(): Promise<void> {
    // Uniqueness constraints (also create an implicit index)
    const constraints = [
      // Each Tenant node id is globally unique
      `CREATE CONSTRAINT tenant_id_unique IF NOT EXISTS
       FOR (t:Tenant) REQUIRE t.id IS UNIQUE`,

      // User id is unique within the graph (tenantId scoping is enforced in Cypher MERGE)
      `CREATE CONSTRAINT user_id_unique IF NOT EXISTS
       FOR (u:User) REQUIRE u.id IS UNIQUE`,

      // Product id is unique within the graph
      `CREATE CONSTRAINT product_id_unique IF NOT EXISTS
       FOR (p:Product) REQUIRE p.id IS UNIQUE`,
    ];

    // Range indexes for fast tenant-scoped lookups
    const indexes = [
      `CREATE INDEX user_tenantId_idx IF NOT EXISTS
       FOR (u:User) ON (u.tenantId)`,

      `CREATE INDEX product_tenantId_idx IF NOT EXISTS
       FOR (p:Product) ON (p.tenantId)`,

      `CREATE INDEX product_category_idx IF NOT EXISTS
       FOR (p:Product) ON (p.categoryId)`,
    ];

    const session = this.getSession();
    try {
      for (const stmt of [...constraints, ...indexes]) {
        await session.run(stmt);
      }
      this.logger.log('Neo4j schema applied (constraints + indexes)');
    } catch (error) {
      this.logger.warn(`Neo4j schema setup warning: ${(error as Error).message}`);
    } finally {
      await session.close();
    }
  }

  async onModuleDestroy() {
    await this.driver?.close();
  }

  getSession(database?: string): Session {
    return this.driver.session({ database: database || 'neo4j' });
  }

  async run(cypher: string, params: Record<string, unknown> = {}): Promise<QueryResult> {
    const session = this.getSession();
    try {
      return await session.run(cypher, params);
    } finally {
      await session.close();
    }
  }

  async write(cypher: string, params: Record<string, unknown> = {}): Promise<QueryResult> {
    const session = this.getSession();
    try {
      return await session.executeWrite((tx) => tx.run(cypher, params));
    } finally {
      await session.close();
    }
  }

  async read(cypher: string, params: Record<string, unknown> = {}): Promise<QueryResult> {
    const session = this.getSession();
    try {
      return await session.executeRead((tx) => tx.run(cypher, params));
    } finally {
      await session.close();
    }
  }
}
