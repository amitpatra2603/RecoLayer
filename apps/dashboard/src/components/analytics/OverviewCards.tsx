'use client';

import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/lib/api';

export function OverviewCards() {
  const { data } = useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: () => analyticsApi.getOverview(),
  });

  const stats = [
    { label: 'Total Events', value: data?.eventStats?.reduce((s: number, e: { count: string }) => s + parseInt(e.count), 0) ?? 0 },
    { label: 'Product Views', value: data?.eventStats?.find((e: { type: string; count: string }) => e.type === 'PRODUCT_VIEW')?.count ?? 0 },
    { label: 'Add to Cart', value: data?.eventStats?.find((e: { type: string; count: string }) => e.type === 'ADD_TO_CART')?.count ?? 0 },
    { label: 'Purchases', value: data?.eventStats?.find((e: { type: string; count: string }) => e.type === 'PURCHASE')?.count ?? 0 },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map(({ label, value }) => (
        <div key={label} className="bg-white p-5 rounded-xl border border-gray-200">
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value.toLocaleString()}</p>
        </div>
      ))}
    </div>
  );
}
