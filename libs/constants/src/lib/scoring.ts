import type { EventType } from './event-types';

export const SCORING_WEIGHTS: Record<EventType, number> = {
  PURCHASE: 10,
  ADD_TO_CART: 6,
  WISHLIST: 5,
  PRODUCT_VIEW: 2,
  CLICK: 1,
  SEARCH: 1,
  PAGE_VIEW: 0,
  REMOVE_FROM_CART: -1,
};

export const RECENCY_HALF_LIFE_DAYS = 30;
export const DEFAULT_RECOMMENDATION_LIMIT = 10;
export const MAX_RECOMMENDATION_LIMIT = 50;
