'use client';

import { useRouter } from 'next/navigation';
import { DashboardSidebar } from '@/components/ui/organisms/dashboard-sidebar';
import { DashboardHeader } from '@/components/ui/organisms/dashboard-header';
import { useAuth } from '@/contexts/AuthContext';
import { getTenantSlug } from '@/lib/api';

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export function DashboardLayout({ children, title }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const tenantSlug = getTenantSlug();
  const tenantDisplay = tenantSlug ?? user?.name ?? 'My Store';

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-ki-surface">
      <DashboardSidebar
        tenantName={tenantDisplay}
        plan="Free Trial"
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader
          title={title}
          tenantName={tenantDisplay}
          apiStatus="online"
          onLogout={handleLogout}
        />
        <main className="flex-1 overflow-y-auto p-8 bg-ki-surface">{children}</main>
      </div>
    </div>
  );
}
