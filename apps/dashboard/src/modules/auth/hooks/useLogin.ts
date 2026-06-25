'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { authApi } from '../services/authApi';
import { getApiError } from '@/lib/api';
import type { LoginPayload } from '../types/auth.types';

export function useLogin() {
  const router = useRouter();
  const { login } = useAuth();

  const mutation = useMutation({
    mutationFn: (data: LoginPayload) => authApi.login(data),
    onSuccess: ({ accessToken, refreshToken, user }) => {
      login(user, accessToken, refreshToken);
      router.push('/dashboard');
    },
  });

  return {
    ...mutation,
    errorMessage: mutation.error ? getApiError(mutation.error) : null,
  };
}
