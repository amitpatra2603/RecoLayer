'use client';

import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '../services/analyticsApi';

export const analyticsKeys = {
  overview: (days: number) => ['analytics', 'overview', days] as const,
  recommendations: (days: number) => ['analytics', 'recommendations', days] as const,
};

export function useAnalyticsOverview(days = 30) {
  return useQuery({
    queryKey: analyticsKeys.overview(days),
    queryFn: () => analyticsApi.getOverview(days),
    retry: false,
  });
}

export function useRecommendationMetrics(days = 30) {
  return useQuery({
    queryKey: analyticsKeys.recommendations(days),
    queryFn: () => analyticsApi.getRecommendationMetrics(days),
    retry: false,
  });
}
