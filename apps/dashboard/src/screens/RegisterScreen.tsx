'use client';

import { AuthLayout } from '@/components/ui/templates';
import { RegisterForm } from '@/modules/auth/components/RegisterForm';
import { useRegister } from '@/modules/auth/hooks/useRegister';
import type { RegisterFormData } from '@/modules/auth/schemas/register.schema';

export function RegisterScreen() {
  const { mutate, isPending, errorMessage } = useRegister();

  const handleRegister = (data: RegisterFormData) => {
    mutate({
      companyName: data.companyName,
      slug: data.slug,
      ownerName: data.ownerName,
      ownerEmail: data.ownerEmail,
      ownerMobile: data.ownerMobile || undefined,
      password: data.password,
    });
  };

  return (
    <AuthLayout>
      <RegisterForm onSubmit={handleRegister} isLoading={isPending} error={errorMessage ?? undefined} />
    </AuthLayout>
  );
}
