'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Copy, Check, ArrowRight, Mail } from 'lucide-react';
import { Button } from '@/components/design-system/ui';

export function RegisterSuccessScreen() {
  const searchParams = useSearchParams();
  const loginUrl = searchParams.get('loginUrl') ?? '';
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(loginUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="min-h-screen bg-ki-surface flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-8 animate-fade-in">

        {/* Icon */}
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-full bg-ki-secondary-container flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-ki-secondary" />
          </div>
        </div>

        {/* Heading */}
        <div className="text-center space-y-2">
          <h1 className="font-geist text-3xl font-bold text-ki-on-surface">
            Your workspace is ready!
          </h1>
          <p className="font-inter text-base text-ki-on-surface-variant">
            Your RecoLayer account has been created. Log in via your unique subdomain URL.
          </p>
        </div>

        {/* Login URL card */}
        <div className="bg-ki-surface-container rounded-2xl border border-ki-outline-variant p-6 space-y-4">
          <p className="font-geist text-sm font-medium text-ki-on-surface-variant uppercase tracking-wider">
            Your Login URL
          </p>

          <div className="flex items-center gap-2 bg-ki-surface rounded-xl border border-ki-outline-variant px-4 py-3">
            <span className="flex-1 font-geist text-sm font-medium text-ki-primary truncate">
              {loginUrl}
            </span>
            <button
              onClick={handleCopy}
              className="shrink-0 p-1.5 rounded-lg text-ki-on-surface-variant hover:text-ki-on-surface hover:bg-ki-surface-container-high transition-colors"
              title="Copy URL"
            >
              {copied ? <Check className="w-4 h-4 text-ki-secondary" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>

          <p className="font-inter text-xs text-ki-on-surface-variant">
            Bookmark this URL — it&apos;s your team&apos;s permanent entry point to RecoLayer.
          </p>
        </div>

        {/* Email notice */}
        <div className="flex items-start gap-3 p-4 bg-ki-primary-fixed/40 rounded-xl border border-ki-primary/20">
          <Mail className="w-4 h-4 text-ki-primary shrink-0 mt-0.5" />
          <p className="font-inter text-sm text-ki-on-surface-variant">
            We&apos;ve sent your login link to your email address. Check your inbox.
          </p>
        </div>

        {/* CTA */}
        {loginUrl && (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => window.open(loginUrl, '_blank', 'noopener,noreferrer')}
          >
            <span>Open your dashboard</span>
            <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        )}

        {/* Back link */}
        <p className="text-center font-inter text-sm text-ki-on-surface-variant">
          <a href="/" className="text-ki-primary hover:underline">
            Back to home
          </a>
        </p>
      </div>
    </div>
  );
}
