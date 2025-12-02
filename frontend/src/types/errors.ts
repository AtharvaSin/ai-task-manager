/**
 * Centralized error types for consistent error handling across the frontend.
 *
 * These types replace scattered `any` types in error handlers and provide
 * type-safe error handling throughout the application.
 */

/**
 * Standard API error response from the backend.
 */
export interface APIError {
  status: number;
  message: string;
  detail?: string;
  code?: string;
}

/**
 * Axios error response structure.
 */
export interface AxiosErrorResponse {
  response?: {
    status: number;
    data?: {
      detail?: string;
      message?: string;
      error?: string;
    };
  };
  message?: string;
  code?: string;
}

/**
 * Type guard to check if an error is an Axios error with response.
 */
export function isAxiosError(error: unknown): error is AxiosErrorResponse {
  return (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  );
}

/**
 * Type guard to check if an error is a standard Error object.
 */
export function isError(error: unknown): error is Error {
  return error instanceof Error;
}

/**
 * Extract a user-friendly error message from various error types.
 */
export function getErrorMessage(error: unknown, fallback = 'An unexpected error occurred'): string {
  // Handle Axios errors
  if (isAxiosError(error)) {
    const data = error.response?.data;
    if (data?.detail) return data.detail;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
    if (error.message) return error.message;
    return fallback;
  }

  // Handle standard Error objects
  if (isError(error)) {
    return error.message;
  }

  // Handle string errors
  if (typeof error === 'string') {
    return error;
  }

  // Fallback
  return fallback;
}

/**
 * Extract error status code from various error types.
 */
export function getErrorStatus(error: unknown): number | undefined {
  if (isAxiosError(error)) {
    return error.response?.status;
  }
  return undefined;
}

/**
 * Common HTTP error status codes.
 */
export const HTTP_STATUS = {
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

/**
 * Check if error is an authentication error.
 */
export function isAuthError(error: unknown): boolean {
  const status = getErrorStatus(error);
  return status === HTTP_STATUS.UNAUTHORIZED || status === HTTP_STATUS.FORBIDDEN;
}

/**
 * Check if error is a validation error.
 */
export function isValidationError(error: unknown): boolean {
  const status = getErrorStatus(error);
  return status === HTTP_STATUS.BAD_REQUEST || status === HTTP_STATUS.UNPROCESSABLE_ENTITY;
}

/**
 * Check if error is a server error.
 */
export function isServerError(error: unknown): boolean {
  const status = getErrorStatus(error);
  return status !== undefined && status >= 500;
}
