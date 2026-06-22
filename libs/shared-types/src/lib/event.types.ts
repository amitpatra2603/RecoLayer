export type EventType =
  | 'PAGE_VIEW'
  | 'PRODUCT_VIEW'
  | 'SEARCH'
  | 'CLICK'
  | 'WISHLIST'
  | 'ADD_TO_CART'
  | 'REMOVE_FROM_CART'
  | 'PURCHASE';

export interface TrackEventPayload {
  type: EventType;
  userId: string;
  sessionId?: string;
  productId?: string;
  query?: string;
  metadata?: Record<string, unknown>;
}

export interface EventRecord extends TrackEventPayload {
  id: string;
  tenantId: string;
  createdAt: string;
}
