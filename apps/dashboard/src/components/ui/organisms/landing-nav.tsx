'use client';

import Link from 'next/link';
import { Layers, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/design-system/ui';
import { cn } from '@/utils/utils';

const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'About', href: '#about' },
];

interface LandingNavProps {
  className?: string;
}

export function LandingNav({ className }: LandingNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <nav
      className={cn(
        'fixed top-0 w-full z-50 bg-ki-surface/80 backdrop-blur-md border-b border-ki-outline-variant shadow-sm',
        className,
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
          <div className="w-8 h-8 bg-ki-primary rounded-lg flex items-center justify-center">
            <Layers className="w-4 h-4 text-ki-on-primary" />
          </div>
          <span className="font-geist text-xl font-bold text-ki-primary">RecoLayer</span>
        </Link>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="font-inter text-sm text-ki-on-surface-variant hover:text-ki-primary transition-colors duration-200"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-3">
          <Button variant="ghost" size="md" asChild>
            <Link href="/login">Login</Link>
          </Button>
          <Button variant="primary" size="md" asChild>
            <Link href="/register">Get Started</Link>
          </Button>
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden p-2 text-ki-on-surface-variant"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-ki-surface-container-lowest border-t border-ki-outline-variant px-6 py-4 space-y-3 animate-fade-in">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="block font-inter text-sm text-ki-on-surface-variant hover:text-ki-primary py-2"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-ki-outline-variant flex flex-col gap-2">
            <Button variant="outline" size="md" fullWidth asChild>
              <Link href="/login">Login</Link>
            </Button>
            <Button variant="primary" size="md" fullWidth asChild>
              <Link href="/register">Get Started</Link>
            </Button>
          </div>
        </div>
      )}
    </nav>
  );
}
