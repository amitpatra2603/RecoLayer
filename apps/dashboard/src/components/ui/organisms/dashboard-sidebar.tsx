'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Layers,
  LayoutDashboard,
  Package,
  List,
  Sparkles,
  BarChart2,
  Settings,
  BookOpen,
  MessageCircle,
  Zap,
} from 'lucide-react';
import { cn } from '@/utils/utils';

const navItems = [
  { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Catalog', href: '/dashboard/coming-soon', icon: Package },
  { label: 'Events', href: '/dashboard/coming-soon', icon: List },
  { label: 'Recommendations', href: '/dashboard/coming-soon', icon: Sparkles },
  { label: 'Analytics', href: '/dashboard/coming-soon', icon: BarChart2 },
  { label: 'Settings', href: '/dashboard/coming-soon', icon: Settings },
];

const bottomItems = [
  { label: 'Documentation', href: '/dashboard/coming-soon', icon: BookOpen },
  { label: 'Support', href: '/dashboard/coming-soon', icon: MessageCircle },
];

interface DashboardSidebarProps {
  tenantName?: string;
  plan?: string;
}

export function DashboardSidebar({ tenantName = 'My Store', plan = 'Free Trial' }: DashboardSidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(href);
  };

  return (
    <aside className="hidden md:flex flex-col h-screen w-64 bg-ki-surface-container-low border-r border-ki-outline-variant p-4 space-y-2 flex-shrink-0">
      {/* Brand header */}
      <div className="flex items-center gap-3 px-2 py-4 mb-2">
        <div className="w-8 h-8 bg-ki-primary rounded-lg flex items-center justify-center flex-shrink-0">
          <Layers className="w-4 h-4 text-ki-on-primary" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-geist font-bold text-sm text-ki-on-surface truncate">{tenantName}</span>
          <span className="font-inter text-xs text-ki-on-surface-variant opacity-70">{plan}</span>
        </div>
      </div>

      {/* Main nav */}
      <nav className="flex-1 space-y-1">
        {navItems.map(({ label, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className={cn(
              'flex items-center gap-3 p-3 rounded-xl transition-all duration-150',
              isActive(href) && href !== '/dashboard/coming-soon'
                ? 'bg-ki-primary-fixed text-ki-primary font-medium scale-[0.98]'
                : 'text-ki-on-surface-variant hover:bg-ki-surface-container-high hover:text-ki-on-surface',
            )}
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            <span className="font-geist text-sm">{label}</span>
          </Link>
        ))}
      </nav>

      {/* Upgrade CTA */}
      <div className="bg-ki-primary/5 rounded-xl p-4 mx-0">
        <div className="flex items-center gap-2 mb-1">
          <Zap className="w-4 h-4 text-ki-primary" />
          <p className="font-geist text-sm font-bold text-ki-primary">Upgrade Plan</p>
        </div>
        <p className="font-inter text-xs text-ki-on-surface-variant mb-3">
          Unlock A/B testing and custom algorithms.
        </p>
        <Link
          href="/dashboard/coming-soon"
          className="block w-full bg-ki-primary text-ki-on-primary text-xs font-bold py-2 px-3 rounded-lg text-center hover:bg-ki-primary-container transition-colors"
        >
          Upgrade Now
        </Link>
      </div>

      {/* Bottom nav */}
      <div className="border-t border-ki-outline-variant pt-3 space-y-1">
        {bottomItems.map(({ label, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="flex items-center gap-3 p-3 rounded-xl text-ki-on-surface-variant hover:bg-ki-surface-container-high transition-all duration-150"
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            <span className="font-geist text-sm">{label}</span>
          </Link>
        ))}
      </div>
    </aside>
  );
}
