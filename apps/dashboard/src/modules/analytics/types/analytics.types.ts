export interface EventStat {
  type: string;
  count: string;
}

export interface TopProduct {
  productId: string;
  views: string;
}

export interface AnalyticsOverview {
  eventStats: EventStat[];
  topProducts: TopProduct[];
  period: { days: number; since: string };
}

export interface RecommendationMetrics {
  clicks: { recommendationClicks: string };
  period: { days: number };
}
