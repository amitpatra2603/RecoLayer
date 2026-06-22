import type { RecoLayerConfig, EventPayload, RecommendationResult } from './types';

const DEFAULT_API_URL = 'https://api.recolayer.ai';

class RecoLayerSDK {
  private config: RecoLayerConfig | null = null;

  init(config: RecoLayerConfig): void {
    this.config = {
      apiUrl: DEFAULT_API_URL,
      ...config,
    };
    if (config.debug) console.log('[RecoLayer] Initialized', this.config);
  }

  async track(payload: EventPayload): Promise<void> {
    if (!this.config) throw new Error('RecoLayer not initialized. Call RecoLayer.init() first.');

    const body: EventPayload = {
      ...payload,
      userId: payload.userId ?? this.config.userId,
      sessionId: payload.sessionId ?? this.config.sessionId ?? this.getSessionId(),
    };

    if (this.config.debug) console.log('[RecoLayer] Track', body);

    await fetch(`${this.config.apiUrl}/api/v1/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.config.apiKey,
      },
      body: JSON.stringify(body),
    }).catch((err) => {
      if (this.config?.debug) console.warn('[RecoLayer] Track failed', err);
    });
  }

  async getRecommendations(
    userId: string,
    productId?: string,
    limit = 10,
  ): Promise<RecommendationResult[]> {
    if (!this.config) throw new Error('RecoLayer not initialized.');

    const params = new URLSearchParams({ userId, limit: String(limit) });
    if (productId) params.set('productId', productId);

    const res = await fetch(`${this.config.apiUrl}/api/v1/recommendations?${params}`, {
      headers: { 'x-api-key': this.config.apiKey },
    });

    if (!res.ok) return [];
    return res.json();
  }

  identify(userId: string): void {
    if (!this.config) throw new Error('RecoLayer not initialized.');
    this.config.userId = userId;
  }

  private getSessionId(): string {
    if (typeof sessionStorage === 'undefined') return 'server';
    let sid = sessionStorage.getItem('_rl_sid');
    if (!sid) {
      sid = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      sessionStorage.setItem('_rl_sid', sid);
    }
    return sid;
  }
}

export const RecoLayer = new RecoLayerSDK();
