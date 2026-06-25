'use client';

import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, ArrowRight, Building2, User, Mail, Phone, Hash, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { Button, Input, Badge } from '@/components/design-system/ui';
import { registerSchema, type RegisterFormData } from '../schemas/register.schema';

interface RegisterFormProps {
  onSubmit: (data: RegisterFormData) => void | Promise<void>;
  isLoading?: boolean;
  error?: string;
}

function toSlug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 30);
}

const APP_DOMAIN = process.env.NEXT_PUBLIC_APP_DOMAIN ?? 'recolayer.app';

export function RegisterForm({ onSubmit, isLoading, error }: RegisterFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const slugManuallyEdited = useRef(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const companyName = watch('companyName');
  const slug = watch('slug');

  // Auto-generate slug from company name until user manually edits it
  useEffect(() => {
    if (!slugManuallyEdited.current && companyName) {
      setValue('slug', toSlug(companyName), { shouldValidate: true });
    }
  }, [companyName, setValue]);

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="font-geist text-3xl font-semibold text-ki-on-surface">Create your account</h2>
        <p className="font-inter text-base text-ki-on-surface-variant mt-2">
          Start building your kinetic engines today.
        </p>
      </div>

      {/* Global error */}
      {error && (
        <div className="p-3 bg-ki-error-container rounded-lg text-sm text-ki-error">{error}</div>
      )}

      {/* Plan badge */}
      <div className="flex items-center gap-2 p-3 bg-ki-primary-fixed/50 rounded-lg border border-ki-primary/20">
        <CheckCircle2 className="w-4 h-4 text-ki-primary flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <span className="font-geist text-sm font-medium text-ki-primary">Free Trial selected</span>
          <p className="font-inter text-xs text-ki-on-surface-variant mt-0.5">
            Full access for 14 days — no credit card required
          </p>
        </div>
        <Badge variant="primary" className="flex-shrink-0">Free</Badge>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

        {/* Company name */}
        <div className="relative">
          <Input
            label="Company Name"
            type="text"
            placeholder="Acme Corp"
            error={errors.companyName?.message}
            autoComplete="organization"
            fullWidth
            required
            {...register('companyName')}
          />
          <Building2 className="absolute right-3 top-9 w-4 h-4 text-ki-on-surface-variant/50 pointer-events-none" />
        </div>

        {/* Subdomain slug */}
        <div>
          <div className="relative">
            <Input
              label="Your Subdomain"
              type="text"
              placeholder="acmecorp"
              error={errors.slug?.message}
              helperText="Only lowercase letters and numbers"
              fullWidth
              required
              {...register('slug', {
                onChange: () => {
                  slugManuallyEdited.current = true;
                },
              })}
            />
            <Hash className="absolute right-3 top-9 w-4 h-4 text-ki-on-surface-variant/50 pointer-events-none" />
          </div>
          {slug && !errors.slug && (
            <p className="mt-1.5 font-inter text-xs text-ki-on-surface-variant">
              Your dashboard will be at:{' '}
              <span className="font-medium text-ki-primary">
                {slug}.{APP_DOMAIN}
              </span>
            </p>
          )}
        </div>

        {/* Full name */}
        <div className="relative">
          <Input
            label="Your Full Name"
            type="text"
            placeholder="John Doe"
            error={errors.ownerName?.message}
            autoComplete="name"
            fullWidth
            required
            {...register('ownerName')}
          />
          <User className="absolute right-3 top-9 w-4 h-4 text-ki-on-surface-variant/50 pointer-events-none" />
        </div>

        {/* Email */}
        <div className="relative">
          <Input
            label="Work Email"
            type="email"
            placeholder="name@company.com"
            error={errors.ownerEmail?.message}
            autoComplete="email"
            fullWidth
            required
            {...register('ownerEmail')}
          />
          <Mail className="absolute right-3 top-9 w-4 h-4 text-ki-on-surface-variant/50 pointer-events-none" />
        </div>

        {/* Mobile (optional) */}
        <div className="relative">
          <Input
            label="Mobile Number (optional)"
            type="tel"
            placeholder="+44 7700 900000"
            error={errors.ownerMobile?.message}
            autoComplete="tel"
            fullWidth
            {...register('ownerMobile')}
          />
          <Phone className="absolute right-3 top-9 w-4 h-4 text-ki-on-surface-variant/50 pointer-events-none" />
        </div>

        {/* Password */}
        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Min. 8 characters"
            error={errors.password?.message}
            helperText="Must include uppercase and a number"
            autoComplete="new-password"
            fullWidth
            required
            {...register('password')}
          />
          <button
            type="button"
            className="absolute right-3 top-9 text-ki-on-surface-variant hover:text-ki-on-surface transition-colors"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {/* Terms */}
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            id="terms"
            className="mt-0.5 w-4 h-4 rounded border-ki-outline-variant text-ki-primary accent-ki-primary cursor-pointer"
            {...register('terms')}
          />
          <label htmlFor="terms" className="font-inter text-sm text-ki-on-surface-variant cursor-pointer">
            I agree to the{' '}
            <Link href="/terms" className="text-ki-primary hover:underline">Terms of Service</Link>
            {' '}and{' '}
            <Link href="/privacy" className="text-ki-primary hover:underline">Privacy Policy</Link>.
          </label>
        </div>
        {errors.terms && (
          <p className="text-xs text-ki-error">{errors.terms.message}</p>
        )}

        <Button type="submit" variant="primary" size="lg" fullWidth loading={isLoading}>
          <span>Create account</span>
          <ArrowRight className="ml-2 w-4 h-4" />
        </Button>
      </form>

      {/* Switch to login */}
      <p className="text-center font-inter text-sm text-ki-on-surface-variant">
        Already have an account?{' '}
        <Link href="/login" className="text-ki-primary font-bold hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
