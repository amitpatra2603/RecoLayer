'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button, Input } from '@/components/design-system/ui';
import { loginSchema, type LoginFormData } from '../schemas/login.schema';

interface LoginFormProps {
  onSubmit: (data: LoginFormData) => void | Promise<void>;
  isLoading?: boolean;
  error?: string;
}

export function LoginForm({ onSubmit, isLoading, error }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="font-geist text-3xl font-semibold text-ki-on-surface">Welcome back</h2>
        <p className="font-inter text-base text-ki-on-surface-variant mt-2">
          Please enter your details to sign in.
        </p>
      </div>

      {/* Global error */}
      {error && (
        <div className="p-3 bg-ki-error-container rounded-lg text-sm text-ki-error">
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Input
          label="Email Address"
          type="email"
          placeholder="name@company.com"
          error={errors.email?.message}
          autoComplete="email"
          fullWidth
          {...register('email')}
        />

        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <label className="font-geist text-sm font-medium text-ki-on-surface">Password</label>
            <Link
              href="/forgot-password"
              className="font-geist text-sm text-ki-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              error={errors.password?.message}
              autoComplete="current-password"
              fullWidth
              {...register('password')}
            />
            <button
              type="button"
              className="absolute right-3 top-3 text-ki-on-surface-variant hover:text-ki-on-surface transition-colors"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={isLoading}
          className="mt-2"
        >
          <span>Sign in</span>
          <ArrowRight className="ml-2 w-4 h-4" />
        </Button>
      </form>

      {/* Switch to register */}
      <p className="text-center font-inter text-sm text-ki-on-surface-variant">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="text-ki-primary font-bold hover:underline">
          Create account
        </Link>
      </p>
    </div>
  );
}
