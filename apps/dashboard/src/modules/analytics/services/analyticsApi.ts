import { api } from '@/lib/api';
import type { AnalyticsOverview, RecommendationMetrics } from '../types/analytics.types';

export const analyticsApi = {
  getOverview: async (days = 30): Promise<AnalyticsOverview> => {
    const { data } = await api.get<AnalyticsOverview>('/analytics/overview', {
      params: { days },
    });
    return data;
  },

  getRecommendationMetrics: async (days = 30): Promise<RecommendationMetrics> => {
    const { data } = await api.get<RecommendationMetrics>('/analytics/recommendations', {
      params: { days },
    });
    return data;
  },
};
