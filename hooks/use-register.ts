import { useMutation } from '@tanstack/react-query';
import type { AxiosError } from 'axios';

import { authService } from '@/services/auth.service';
import type { RegisterRequest, RegisterResponse } from '@/types/auth.types';

interface ApiFieldError {
  field: string;
  message: string;
}

interface ApiErrorBody {
  message: string;
  errors?: ApiFieldError[];
}

export const useRegister = () =>
  useMutation<RegisterResponse, AxiosError<ApiErrorBody>, RegisterRequest>({
    mutationFn: (payload) => authService.register(payload),
  });


