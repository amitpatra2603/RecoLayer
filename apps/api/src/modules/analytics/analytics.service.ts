import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class AnalyticsService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async getOverview(tenantId: string, days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const [eventStats, topProducts] = await Promise.all([
      this.dataSource.query(
        `SELECT type, count(*) as count
         FROM events
         WHERE "tenantId" = $1 AND "createdAt" >= $2
         GROUP BY type ORDER BY count DESC`,
        [tenantId, since],
      ),
      this.dataSource.query(
        `SELECT "productId", count(*) as views
         FROM events
         WHERE "tenantId" = $1 AND type = 'PRODUCT_VIEW' AND "createdAt" >= $2
           AND "productId" IS NOT NULL
         GROUP BY "productId" ORDER BY views DESC LIMIT 10`,
        [tenantId, since],
      ),
    ]);

    return { eventStats, topProducts, period: { days, since } };
  }

  async getRecommendationMetrics(tenantId: string, days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const clicks = await this.dataSource.query(
      `SELECT count(*) as recommendationClicks
       FROM events
       WHERE "tenantId" = $1 AND type = 'CLICK'
         AND "createdAt" >= $2
         AND metadata->>'source' = 'recommendation'`,
      [tenantId, since],
    );

    return { clicks: clicks[0], period: { days } };
  }
}
