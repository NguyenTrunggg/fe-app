/**
 * API Response wrapper structure từ Backend
 */
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

/**
 * API Error response structure
 * Backend có thể trả về 2 format:
 * 1. { success: false, message: "...", errors: [...] } - từ errorResponse()
 * 2. { success: false, error: { message: "...", code: "..." } } - từ errorHandler với AppError
 */
export interface ApiErrorResponse {
  success: boolean;
  message?: string; // Format 1
  error?: {
    // Format 2
    message: string;
    code?: string;
    details?: any;
    suggestions?: string[];
  };
  errors?: Array<{
    field: string;
    message: string;
  }>;
}

