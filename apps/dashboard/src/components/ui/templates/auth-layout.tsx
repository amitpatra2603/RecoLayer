import { Layers } from 'lucide-react';
import { cn } from '@/utils/utils';

interface AuthLayoutProps {
  children: React.ReactNode;
  className?: string;
}

export function AuthLayout({ children, className }: AuthLayoutProps) {
  return (
    <main className={cn('flex min-h-screen w-full', className)}>
      {/* Left: Kinetic Intelligence brand panel */}
      <section className="hidden lg:flex w-1/2 relative flex-col justify-between p-12 bg-ki-primary overflow-hidden">
        {/* Subtle grid decoration */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="w-8 h-8 bg-ki-primary-fixed rounded-lg flex items-center justify-center">
            <Layers className="w-4 h-4 text-ki-primary" />
          </div>
          <span className="font-geist text-xl font-bold text-ki-on-primary">RecoLayer</span>
        </div>

        {/* Headline */}
        <div className="relative z-10 max-w-xl">
          <h1 className="font-geist text-5xl font-bold text-ki-on-primary mb-6 leading-tight tracking-tight">
            Scale your logic with kinetic intelligence.
          </h1>
          <p className="font-inter text-lg text-ki-on-primary/80 leading-relaxed">
            Deploy high-performance recommendation engines in minutes. Our infrastructure handles
            the data density so you can focus on conversion.
          </p>

          {/* Stats bento */}
          <div className="mt-12 grid grid-cols-2 gap-4">
            <div className="glass-card p-4 rounded-xl bg-white/10 border-white/20 flex flex-col gap-2">
              <span className="font-geist text-xs font-medium text-ki-on-primary/70 uppercase tracking-wider">
                Latency
              </span>
              <span className="font-geist text-2xl font-bold text-ki-on-primary">42ms</span>
              <div className="h-1 w-full bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-ki-secondary-fixed-dim w-3/4 rounded-full" />
              </div>
            </div>
            <div className="glass-card p-4 rounded-xl bg-white/10 border-white/20 flex flex-col gap-2">
              <span className="font-geist text-xs font-medium text-ki-on-primary/70 uppercase tracking-wider">
                Throughput
              </span>
              <span className="font-geist text-2xl font-bold text-ki-on-primary">12k/s</span>
              <div className="flex items-center gap-1 text-ki-secondary-fixed-dim text-sm font-medium">
                <span>↑</span>
                <span>+18%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Social proof */}
        <div className="relative z-10">
          <p className="font-inter text-sm text-ki-on-primary/70">
            Joined by <span className="font-semibold text-ki-on-primary">2,000+</span> top-tier merchants
          </p>
        </div>
      </section>

      {/* Right: form area */}
      <section className="w-full lg:w-1/2 bg-ki-surface flex items-center justify-center p-6 md:p-12 relative">
        {/* Mobile logo */}
        <div className="absolute top-8 left-8 lg:hidden flex items-center gap-2">
          <Layers className="w-6 h-6 text-ki-primary" />
          <span className="font-geist font-bold text-lg text-ki-primary">RecoLayer</span>
        </div>

        {/* Subtle dot grid */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage: 'radial-gradient(#3525cd 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="w-full max-w-md relative z-10">{children}</div>
      </section>
    </main>
  );
}
