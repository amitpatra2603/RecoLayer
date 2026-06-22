export const EVENT_WEIGHTS = {
  PURCHASE: 10,
  ADD_TO_CART: 6,
  WISHLIST: 5,
  PRODUCT_VIEW: 2,
  CLICK: 1,
  SEARCH: 1,
  PAGE_VIEW: 0,
  REMOVE_FROM_CART: -1,
} as const;

export function normalizeScore(score: number, max: number): number {
  if (max === 0) return 0;
  return Math.round((score / max) * 100);
}

export function applyRecencyDecay(score: number, ageInDays: number, halfLifeDays = 30): number {
  return score * Math.pow(0.5, ageInDays / halfLifeDays);
}
