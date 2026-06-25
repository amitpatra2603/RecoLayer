import Link from 'next/link';
import { Sparkles, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/design-system/ui';

export function ComingSoonScreen() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 px-4">
      <div className="w-16 h-16 bg-ki-primary-fixed rounded-2xl flex items-center justify-center">
        <Sparkles className="w-8 h-8 text-ki-primary" />
      </div>
      <div className="space-y-2">
        <h1 className="font-geist text-3xl font-bold text-ki-on-surface">Coming Soon</h1>
        <p className="font-inter text-base text-ki-on-surface-variant max-w-sm">
          This feature is under active development and will be available soon.
        </p>
      </div>
      <Button variant="outline" size="md" asChild>
        <Link href="/dashboard">
          <ArrowLeft className="mr-2 w-4 h-4" />
          Back to Dashboard
        </Link>
      </Button>
    </div>
  );
}
