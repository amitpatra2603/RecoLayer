'use client';

import { Bell, HelpCircle, LogOut, User } from 'lucide-react';
import { cn } from '@/utils/utils';

interface DashboardHeaderProps {
  title?: string;
  tenantName?: string;
  apiStatus?: 'online' | 'offline' | 'degraded';
  onLogout?: () => void;
  className?: string;
}

const statusStyles = {
  online: 'text-ki-secondary font-bold',
  offline: 'text-ki-error font-bold',
  degraded: 'text-amber-600 font-bold',
};

export function DashboardHeader({
  title = 'Dashboard Overview',
  tenantName = 'My Store',
  apiStatus = 'online',
  onLogout,
  className,
}: DashboardHeaderProps) {
  return (
    <header
      className={cn(
        'flex justify-between items-center w-full px-8 py-4 bg-ki-surface-container-lowest border-b border-ki-outline-variant sticky top-0 z-40',
        className,
      )}
    >
      {/* Left: title + tenant info */}
      <div className="flex items-center gap-6">
        <h1 className="font-geist text-xl font-bold text-ki-on-surface">{title}</h1>
        <div className="hidden sm:flex items-center gap-4">
          <span className="font-inter text-sm text-ki-on-surface-variant">
            Tenant:{' '}
            <span className="text-ki-primary font-semibold">{tenantName}</span>
          </span>
          <span className="font-inter text-sm text-ki-on-surface-variant">
            API:{' '}
            <span className={statusStyles[apiStatus]}>
              {apiStatus.charAt(0).toUpperCase() + apiStatus.slice(1)}
            </span>
          </span>
        </div>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-2">
        <button
          className="p-2 rounded-full hover:bg-ki-surface-container text-ki-on-surface-variant transition-colors"
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5" />
        </button>
        <button
          className="p-2 rounded-full hover:bg-ki-surface-container text-ki-on-surface-variant transition-colors"
          aria-label="Help"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
        <div className="w-px h-6 bg-ki-outline-variant mx-1" />
        <button
          className="p-2 rounded-full hover:bg-ki-surface-container text-ki-on-surface-variant transition-colors"
          aria-label="Profile"
        >
          <User className="w-5 h-5" />
        </button>
        {onLogout && (
          <button
            onClick={onLogout}
            className="p-2 rounded-full hover:bg-ki-error/10 text-ki-on-surface-variant hover:text-ki-error transition-colors"
            aria-label="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        )}
      </div>
    </header>
  );
}
