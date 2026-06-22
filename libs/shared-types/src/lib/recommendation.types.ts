export type RecommendationStrategy =
  | 'frequently_bought_together'
  | 'similar_users'
  | 'category_similarity'
  | 'trending';

export interface RecommendedProduct {
  productId: string;
  score: number;
  strategy: RecommendationStrategy;
}

export interface RecommendationRequest {
  userId: string;
  productId?: string;
  limit?: number;
}
