import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class AnalyticsService {
  async getOverview(ds: DataSource, days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const [eventStats, topProducts] = await Promise.all([
      ds.query(
        `SELECT type, count(*) as count
         FROM events
         WHERE "createdAt" >= $1
         GROUP BY type ORDER BY count DESC`,
        [since],
      ),
      ds.query(
        `SELECT "productId", count(*) as views
         FROM events
         WHERE type = 'PRODUCT_VIEW' AND "createdAt" >= $1
           AND "productId" IS NOT NULL
         GROUP BY "productId" ORDER BY views DESC LIMIT 10`,
        [since],
      ),
    ]);

    return { eventStats, topProducts, period: { days, since } };
  }

  async getRecommendationMetrics(ds: DataSource, days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const clicks = await ds.query(
      `SELECT count(*) as "recommendationClicks"
       FROM events
       WHERE type = 'CLICK' AND "createdAt" >= $1
         AND metadata->>'source' = 'recommendation'`,
      [since],
    );

    return { clicks: clicks[0], period: { days } };
  }
}
