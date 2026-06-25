'use client';

import { AuthLayout } from '@/components/ui/templates';
import { LoginForm } from '@/modules/auth/components/LoginForm';
import { useLogin } from '@/modules/auth/hooks/useLogin';
import type { LoginFormData } from '@/modules/auth/schemas/login.schema';

export function LoginScreen() {
  const { mutate, isPending, errorMessage } = useLogin();

  const handleLogin = (data: LoginFormData) => {
    mutate(data);
  };

  return (
    <AuthLayout>
      <LoginForm onSubmit={handleLogin} isLoading={isPending} error={errorMessage ?? undefined} />
    </AuthLayout>
  );
}
