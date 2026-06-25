/**
 * Component: Input
 * Origin: shadcn/ui
 * Customisations:
 *   - Added `label`, `error`, `helperText` props
 *   - Kinetic Intelligence focus ring + border colours
 *   - Accessible ARIA attributes
 */
import * as React from 'react';
import { cn } from '@/utils/utils';
import { Label } from './label';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, helperText, fullWidth, id, required, ...props }, ref) => {
    const inputId = id ?? `input-${React.useId()}`;

    return (
      <div className={cn('flex flex-col gap-1.5', fullWidth && 'w-full')}>
        {label && (
          <Label htmlFor={inputId} className={cn(error && 'text-ki-error')}>
            {label}
            {required && <span className="text-ki-error ml-1">*</span>}
          </Label>
        )}
        <input
          type={type}
          id={inputId}
          className={cn(
            'flex h-11 w-full rounded-lg border border-ki-outline-variant bg-ki-surface px-4 py-3 text-sm text-ki-on-surface placeholder:text-ki-on-surface-variant/40',
            'focus:border-ki-primary focus:ring-2 focus:ring-ki-primary/20 focus:outline-none',
            'disabled:cursor-not-allowed disabled:opacity-50',
            'transition-all duration-200',
            error && 'border-ki-error focus:ring-ki-error/20',
            className,
          )}
          ref={ref}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={
            error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
          }
          {...props}
        />
        {error && (
          <p id={`${inputId}-error`} className="text-xs text-ki-error" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={`${inputId}-helper`} className="text-xs text-ki-on-surface-variant">
            {helperText}
          </p>
        )}
      </div>
    );
  },
);
Input.displayName = 'Input';

export { Input };
