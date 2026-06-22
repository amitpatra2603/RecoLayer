export type EventType =
  | 'PAGE_VIEW'
  | 'PRODUCT_VIEW'
  | 'SEARCH'
  | 'CLICK'
  | 'WISHLIST'
  | 'ADD_TO_CART'
  | 'REMOVE_FROM_CART'
  | 'PURCHASE';

export interface RecoLayerConfig {
  apiKey: string;
  apiUrl?: string;
  userId?: string;
  sessionId?: string;
  debug?: boolean;
}

export interface EventPayload {
  type: EventType;
  userId?: string;
  sessionId?: string;
  productId?: string;
  query?: string;
  metadata?: Record<string, unknown>;
}

export interface RecommendationResult {
  productId: string;
  score: number;
  strategy: string;
}
