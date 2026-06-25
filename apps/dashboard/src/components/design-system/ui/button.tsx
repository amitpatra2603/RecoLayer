/**
 * Component: Button
 * Origin: shadcn/ui
 * Customisations:
 *   - Added `loading` prop with Loader2 spinner
 *   - Added `fullWidth` prop
 *   - Custom Kinetic Intelligence variants (primary, ghost, outline, destructive)
 */
import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        primary:
          'bg-ki-primary text-ki-on-primary shadow-lg shadow-ki-primary/20 hover:bg-ki-primary-container hover:shadow-xl',
        default:
          'bg-ki-primary text-ki-on-primary shadow-lg shadow-ki-primary/20 hover:bg-ki-primary-container',
        secondary:
          'bg-ki-surface-container text-ki-on-surface hover:bg-ki-surface-container-high',
        outline:
          'border border-ki-outline-variant bg-transparent text-ki-on-surface hover:bg-ki-surface-container-low',
        ghost:
          'text-ki-on-surface-variant hover:bg-ki-surface-container-low hover:text-ki-on-surface',
        destructive:
          'bg-ki-error text-ki-on-error hover:bg-ki-error/90',
        link: 'text-ki-primary underline-offset-4 hover:underline p-0 h-auto',
      },
      size: {
        sm: 'h-9 rounded-md px-3 text-xs',
        md: 'h-10 px-4 py-2',
        lg: 'h-12 rounded-xl px-8 text-base font-semibold',
        xl: 'h-14 rounded-xl px-10 text-base font-semibold',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant, size, asChild = false, loading, fullWidth, children, disabled, ...props },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size }), fullWidth && 'w-full', className)}
        ref={ref}
        disabled={loading || disabled}
        {...props}
      >
        {asChild ? children : (
          <>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {children}
          </>
        )}
      </Comp>
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
