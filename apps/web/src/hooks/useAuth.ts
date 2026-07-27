import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { LoginInput, RegisterInput } from '@/lib/validations';

export function useMe() {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['me'],
    queryFn: () => api.get('/auth/me').then(r => r.data.data),
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogin() {
  const { setAuth } = useAuthStore();
  return useMutation({
    mutationFn: (data: LoginInput) => api.post('/auth/login', data).then(r => r.data.data),
    onSuccess: ({ user, accessToken, refreshToken }) => setAuth(user, accessToken, refreshToken),
  });
}

export function useRegister() {
  const { setAuth } = useAuthStore();
  return useMutation({
    mutationFn: (data: RegisterInput) => api.post('/auth/register', data).then(r => r.data.data),
    onSuccess: ({ user, accessToken, refreshToken }) => setAuth(user, accessToken, refreshToken),
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) => api.post('/auth/forgot-password', { email }).then(r => r.data),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (data: { token: string; password: string }) => api.post('/auth/reset-password', data).then(r => r.data),
  });
}
