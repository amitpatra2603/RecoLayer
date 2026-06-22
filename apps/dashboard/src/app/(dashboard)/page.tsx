import { OverviewCards } from '@/components/analytics/OverviewCards';
import { TopProducts } from '@/components/analytics/TopProducts';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">Last 30 days overview</p>
      </div>
      <OverviewCards />
      <TopProducts />
    </div>
  );
}
