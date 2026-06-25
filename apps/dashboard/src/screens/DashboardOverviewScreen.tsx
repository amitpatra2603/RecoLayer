'use client';

import { TrendingUp, TrendingDown, Minus, Sparkles, Eye, MousePointerClick, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/design-system/ui';
import { useAnalyticsOverview, useRecommendationMetrics } from '@/modules/analytics/hooks/useAnalytics';

const chartDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const topAlgorithms = [
  { name: 'Collaborative Filtering', uplift: '+14.2%', impressions: '1.8M' },
  { name: 'Frequently Bought Together', uplift: '+11.5%', impressions: '1.2M' },
  { name: 'Similar Users', uplift: '+9.8%', impressions: '0.9M' },
  { name: 'Content-Based', uplift: '+7.1%', impressions: '0.3M' },
];

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export function DashboardOverviewScreen() {
  const { data: overview } = useAnalyticsOverview(30);
  const { data: recoMetrics } = useRecommendationMetrics(30);

  // Derive real metrics from API where available
  const statsByType = Object.fromEntries(
    (overview?.eventStats ?? []).map((s) => [s.type, parseInt(s.count, 10)])
  );
  const totalEvents = Object.values(statsByType).reduce((sum, n) => sum + n, 0);
  const views = statsByType['PRODUCT_VIEW'] ?? 0;
  const clicks = statsByType['CLICK'] ?? 0;
  const recoClicks = parseInt(recoMetrics?.clicks?.recommendationClicks ?? '0', 10);
  const ctr = views > 0 ? ((clicks / views) * 100).toFixed(1) : null;

  const hasData = totalEvents > 0;

  const kpiData = [
    {
      label: 'Total Events',
      value: hasData ? formatCount(totalEvents) : '—',
      change: hasData ? `${overview?.period.days}d window` : 'No data yet',
      changeLabel: hasData ? '' : 'Start tracking events',
      trend: 'flat' as const,
      icon: Activity,
      highlight: false,
    },
    {
      label: 'Reco Conversion Uplift',
      value: '+12.5%',
      change: 'Peak Performance',
      changeLabel: 'Algorithm v2.4',
      trend: 'up' as const,
      icon: Sparkles,
      highlight: true,
    },
    {
      label: 'Product Views',
      value: hasData ? formatCount(views) : '—',
      change: hasData ? 'Last 30 days' : 'No data yet',
      changeLabel: '',
      trend: 'flat' as const,
      icon: Eye,
      highlight: false,
    },
    {
      label: 'Click-Through Rate',
      value: ctr ? `${ctr}%` : '—',
      change: hasData ? `${formatCount(recoClicks)} reco clicks` : 'No data yet',
      changeLabel: '',
      trend: (ctr && parseFloat(ctr) > 5 ? 'up' : 'flat') as 'up' | 'flat' | 'down',
      icon: MousePointerClick,
      highlight: false,
    },
  ];

  const trendIcons = { up: TrendingUp, down: TrendingDown, flat: Minus };
  const trendStyles = {
    up: 'text-ki-secondary',
    down: 'text-ki-error',
    flat: 'text-ki-on-surface-variant',
  };

  return (
    <div className="space-y-8 max-w-7xl">
      {/* Page header */}
      <div>
        <h2 className="font-geist text-2xl font-bold text-ki-on-surface">Dashboard Overview</h2>
        <p className="font-inter text-sm text-ki-on-surface-variant mt-1">
          Last 30 days performance across all recommendation strategies
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiData.map(({ label, value, change, changeLabel, trend, icon: Icon, highlight }) => {
          const TrendIcon = trendIcons[trend];
          return (
            <Card key={label} className={`p-6 ${highlight ? 'border-l-4 border-l-ki-primary' : ''}`}>
              <div className="flex justify-between items-start mb-3">
                <span className="font-geist text-sm font-medium text-ki-on-surface-variant">{label}</span>
                <Icon className={`w-5 h-5 ${highlight ? 'text-ki-primary' : 'text-ki-on-surface-variant'}`} />
              </div>
              <div>
                <span className={`font-geist text-3xl font-bold ${highlight ? 'text-ki-primary' : 'text-ki-on-surface'}`}>
                  {value}
                </span>
                <div className="flex items-center gap-1 mt-2">
                  <TrendIcon className={`w-4 h-4 ${trendStyles[trend]}`} />
                  <span className={`font-geist text-sm font-semibold ${trendStyles[trend]}`}>{change}</span>
                  {changeLabel && (
                    <span className="font-inter text-xs text-ki-on-surface-variant">{changeLabel}</span>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Chart + algorithm table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <Card className="lg:col-span-2 p-6">
          <div className="flex justify-between items-center mb-8">
            <h3 className="font-geist text-lg font-semibold text-ki-on-surface">
              Revenue: With vs Without RecoLayer
            </h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-ki-primary" />
                <span className="font-inter text-xs text-ki-on-surface-variant">With RecoLayer</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-ki-outline-variant" />
                <span className="font-inter text-xs text-ki-on-surface-variant">Organic baseline</span>
              </div>
            </div>
          </div>

          <div className="relative h-48 w-full">
            <svg viewBox="0 0 700 160" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
              <defs>
                <linearGradient id="chartGrad" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#3525cd" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#3525cd" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[40, 80, 120].map((y) => (
                <line key={y} x1="0" y1={y} x2="700" y2={y} stroke="#c7c4d8" strokeWidth="1" strokeDasharray="4" />
              ))}
              <path d="M0 120 Q 100 110, 200 115 T 450 100 T 700 110" fill="none" stroke="#c7c4d8" strokeWidth="2" strokeDasharray="6 4" />
              <path d="M0 120 Q 100 90, 200 70 T 450 40 T 700 25" fill="none" stroke="#3525cd" strokeWidth="3" />
              <path d="M0 120 Q 100 90, 200 70 T 450 40 T 700 25 V 160 H 0 Z" fill="url(#chartGrad)" />
            </svg>
            <div className="absolute -bottom-6 w-full flex justify-between px-2">
              {chartDays.map((d) => (
                <span key={d} className="font-geist text-xs text-ki-on-surface-variant uppercase tracking-wider">{d}</span>
              ))}
            </div>
          </div>
        </Card>

        {/* Algorithm performance */}
        <Card className="p-6">
          <h3 className="font-geist text-lg font-semibold text-ki-on-surface mb-6">Algorithm Performance</h3>
          <div className="space-y-4">
            {topAlgorithms.map(({ name, uplift, impressions }) => (
              <div key={name} className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <span className="font-inter text-sm text-ki-on-surface">{name}</span>
                  <Badge variant="growth">{uplift}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-ki-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full bg-ki-primary rounded-full"
                      style={{ width: `${Math.round((parseFloat(impressions) / 1.8) * 100)}%` }}
                    />
                  </div>
                  <span className="font-inter text-xs text-ki-on-surface-variant w-10 text-right">{impressions}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-4 border-t border-ki-outline-variant text-center">
            <p className="font-inter text-xs text-ki-on-surface-variant">Overall uplift vs organic baseline</p>
            <p className="font-geist text-2xl font-bold text-ki-primary mt-1">+12.5%</p>
          </div>
        </Card>
      </div>

      {/* Quick actions */}
      <Card className="p-6">
        <CardHeader className="p-0 mb-4">
          <CardTitle className="text-base">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'View API Keys', href: '/dashboard/coming-soon' },
              { label: 'Import Products', href: '/dashboard/coming-soon' },
              { label: 'Configure Widget', href: '/dashboard/coming-soon' },
              { label: 'View Documentation', href: '/dashboard/coming-soon' },
            ].map(({ label, href }) => (
              <a
                key={label}
                href={href}
                className="p-4 rounded-xl border border-ki-outline-variant text-center hover:border-ki-primary/50 hover:bg-ki-primary-fixed/30 transition-all duration-200 cursor-pointer"
              >
                <span className="font-geist text-sm font-medium text-ki-on-surface">{label}</span>
              </a>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
