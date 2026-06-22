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
    } catch (error) {
      this.logger.warn(`Neo4j connection failed: ${(error as Error).message}`);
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
      return await session.writeTransaction((tx) => tx.run(cypher, params));
    } finally {
      await session.close();
    }
  }

  async read(cypher: string, params: Record<string, unknown> = {}): Promise<QueryResult> {
    const session = this.getSession();
    try {
      return await session.readTransaction((tx) => tx.run(cypher, params));
    } finally {
      await session.close();
    }
  }
}
