/**
 * Component: Badge
 * Origin: shadcn/ui
 * Customisations: Kinetic Intelligence variants (primary, growth, muted, destructive)
 */
import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-ki-primary-fixed text-ki-primary',
        primary: 'bg-ki-primary text-ki-on-primary',
        growth: 'bg-ki-secondary-fixed-dim/20 text-ki-secondary',
        muted: 'bg-ki-surface-container text-ki-on-surface-variant',
        destructive: 'bg-ki-error-container text-ki-error',
        outline: 'border border-ki-outline-variant text-ki-on-surface',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
