import React, { useEffect, useState } from 'react';

interface RecommendationItem {
  productId: string;
  score: number;
  strategy: string;
}

interface Props {
  apiKey: string;
  apiUrl?: string;
  userId: string;
  productId?: string;
  limit?: number;
  theme?: 'light' | 'dark';
}

export function RecommendationWidget({
  apiKey,
  apiUrl = 'https://api.recolayer.ai',
  userId,
  productId,
  limit = 5,
  theme = 'light',
}: Props) {
  const [items, setItems] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams({ userId, limit: String(limit) });
    if (productId) params.set('productId', productId);

    fetch(`${apiUrl}/api/v1/recommendations?${params}`, {
      headers: { 'x-api-key': apiKey },
    })
      .then((r) => r.json())
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [apiKey, apiUrl, userId, productId, limit]);

  const bg = theme === 'dark' ? '#1f2937' : '#ffffff';
  const text = theme === 'dark' ? '#f9fafb' : '#111827';

  if (loading) return <div style={{ color: text }}>Loading recommendations...</div>;
  if (items.length === 0) return null;

  return (
    <div style={{ background: bg, borderRadius: 12, padding: 16, color: text }}>
      <p style={{ fontWeight: 700, marginBottom: 12 }}>Recommended for you</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {items.map((item) => (
          <div
            key={item.productId}
            style={{
              border: '1px solid #e5e7eb',
              borderRadius: 8,
              padding: '8px 12px',
              fontSize: 14,
            }}
          >
            {item.productId}
          </div>
        ))}
      </div>
    </div>
  );
}
