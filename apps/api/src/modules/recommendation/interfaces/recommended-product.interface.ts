import { RecommendationStrategy } from '../entities/recommendation.entity';

export interface RecommendedProduct {
  productId: string;
  score: number;
  strategy: RecommendationStrategy;
}
