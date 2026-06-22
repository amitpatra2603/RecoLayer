'use client';

import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/lib/api';

export function TopProducts() {
  const { data } = useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: () => analyticsApi.getOverview(),
  });

  const products = data?.topProducts ?? [];

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="px-5 py-4 border-b border-gray-100">
        <h3 className="font-semibold text-gray-900">Top Viewed Products</h3>
      </div>
      <div className="divide-y divide-gray-50">
        {products.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-gray-400">No data yet</p>
        ) : (
          products.map((p: { productId: string; views: string }, i: number) => (
            <div key={p.productId} className="flex items-center px-5 py-3 gap-4">
              <span className="text-sm font-medium text-gray-400 w-6">{i + 1}</span>
              <span className="flex-1 text-sm text-gray-700 truncate">{p.productId}</span>
              <span className="text-sm font-medium text-gray-900">{p.views} views</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
