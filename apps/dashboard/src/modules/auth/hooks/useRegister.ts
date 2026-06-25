'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { authApi } from '../services/authApi';
import { getApiError } from '@/lib/api';
import type { RegisterTenantPayload } from '../types/auth.types';

export function useRegister() {
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: (data: RegisterTenantPayload) => authApi.register(data),
    onSuccess: ({ loginUrl, message }) => {
      router.push(
        `/register/success?loginUrl=${encodeURIComponent(loginUrl)}&message=${encodeURIComponent(message)}`,
      );
    },
  });

  return {
    ...mutation,
    errorMessage: mutation.error ? getApiError(mutation.error) : null,
  };
}
