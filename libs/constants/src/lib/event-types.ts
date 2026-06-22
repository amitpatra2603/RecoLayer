export const EVENT_TYPES = [
  'PAGE_VIEW',
  'PRODUCT_VIEW',
  'SEARCH',
  'CLICK',
  'WISHLIST',
  'ADD_TO_CART',
  'REMOVE_FROM_CART',
  'PURCHASE',
] as const;

export type EventType = (typeof EVENT_TYPES)[number];
