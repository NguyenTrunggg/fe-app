import { useMutation } from '@tanstack/react-query';
import type { AxiosError } from 'axios';

import { authService } from '@/services/auth.service';
import type { LoginRequest, LoginResponse } from '@/types/auth.types';

interface ApiFieldError {
  field: string;
  message: string;
}

interface ApiErrorBody {
  message: string;
  errors?: ApiFieldError[];
}

export const useLogin = () =>
  useMutation<LoginResponse, AxiosError<ApiErrorBody>, LoginRequest>({
    mutationFn: (payload) => authService.login(payload),
  });


