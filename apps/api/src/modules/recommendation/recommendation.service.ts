import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import neo4j from 'neo4j-driver';

import { Recommendation, RecommendationStrategy } from './entities/recommendation.entity';
import { Neo4jService } from '../../database/neo4j/neo4j.service';
import { RecommendedProduct } from './interfaces/recommended-product.interface';

export { RecommendedProduct };

@Injectable()
export class RecommendationService {
  constructor(
    @InjectRepository(Recommendation) private readonly recoRepo: Repository<Recommendation>,
    private readonly neo4j: Neo4jService,
  ) {}

  async getRecommendations(
    tenantId: string,
    userId: string,
    productId?: string,
    limit = 10,
  ): Promise<RecommendedProduct[]> {
    const [fbt, similar] = await Promise.all([
      productId ? this.frequentlyBoughtTogether(tenantId, productId, limit) : [],
      this.similarUsers(tenantId, userId, limit),
    ]);

    const merged = this.mergeAndRank([...fbt, ...similar], limit);
    return merged;
  }

  private async frequentlyBoughtTogether(
    tenantId: string,
    productId: string,
    limit: number,
  ): Promise<RecommendedProduct[]> {
    const result = await this.neo4j.read(
      `MATCH (p:Product {id: $productId, tenantId: $tenantId})<-[:PURCHASED]-(u:User)
       -[:PURCHASED]->(other:Product {tenantId: $tenantId})
       WHERE other.id <> $productId
       RETURN other.id AS productId, count(u) AS coCount
       ORDER BY coCount DESC LIMIT $limit`,
      { productId, tenantId, limit: neo4j.int(limit) },
    );

    return result.records.map((r) => ({
      productId: r.get('productId') as string,
      score: (r.get('coCount').toNumber() as number) * 10,
      strategy: RecommendationStrategy.FREQUENTLY_BOUGHT_TOGETHER,
    }));
  }

  private async similarUsers(
    tenantId: string,
    userId: string,
    limit: number,
  ): Promise<RecommendedProduct[]> {
    const result = await this.neo4j.read(
      `MATCH (u:User {id: $userId, tenantId: $tenantId})-[r1]->(p:Product)
       <-[r2]-(similar:User {tenantId: $tenantId})
       WHERE u <> similar
       WITH u, similar, count(p) AS sharedInteractions
       ORDER BY sharedInteractions DESC LIMIT 10
       MATCH (similar)-[r:PURCHASED|CARTED]->(rec:Product {tenantId: $tenantId})
       WHERE NOT EXISTS { MATCH (u)-[:PURCHASED|VIEWED]->(rec) }
       RETURN rec.id AS productId, sum(r.weight) AS score
       ORDER BY score DESC LIMIT $limit`,
      { userId, tenantId, limit: neo4j.int(limit) },
    );

    return result.records.map((r) => ({
      productId: r.get('productId') as string,
      score: r.get('score').toNumber() as number,
      strategy: RecommendationStrategy.SIMILAR_USERS,
    }));
  }

  private mergeAndRank(items: RecommendedProduct[], limit: number): RecommendedProduct[] {
    const scoreMap = new Map<string, RecommendedProduct>();

    for (const item of items) {
      const existing = scoreMap.get(item.productId);
      if (existing) {
        existing.score += item.score;
      } else {
        scoreMap.set(item.productId, { ...item });
      }
    }

    return [...scoreMap.values()].sort((a, b) => b.score - a.score).slice(0, limit);
  }
}
