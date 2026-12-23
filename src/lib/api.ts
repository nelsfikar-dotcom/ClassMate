// API client wrapper with auth, error handling, and consistent response format

import { ApiErrorSchema, type ApiResponseSchema } from './validations';

export interface ApiClientOptions {
  baseUrl?: string;
  headers?: Record<string, string>;
}

export interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    public message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function buildUrl(baseUrl: string, path: string, params?: Record<string, string | number | boolean | undefined>): string {
  const url = new URL(path, baseUrl);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }
  return url.toString();
}

async function parseResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type');
  const isJson = contentType?.includes('application/json');

  if (!response.ok) {
    let errorData: { code: string; message: string; details?: unknown } = {
      code: 'UNKNOWN_ERROR',
      message: 'An unknown error occurred',
    };

    if (isJson) {
      try {
        const parsed = await response.json();
        if (parsed.error) {
          errorData = parsed.error;
        }
      } catch {
        // Ignore JSON parse errors for error responses
      }
    }

    throw new ApiError(
      response.status,
      errorData.code,
      errorData.message,
      errorData.details
    );
  }

  if (isJson) {
    return response.json();
  }

  return response.text() as unknown as T;
}

export function createApiClient(options: ApiClientOptions = {}) {
  const baseUrl = options.baseUrl || '';
  const defaultHeaders = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  async function request<T>(
    method: string,
    path: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const { params, headers, body, ...fetchOptions } = options;

    const url = buildUrl(baseUrl, path, params);

    const response = await fetch(url, {
      method,
      headers: {
        ...defaultHeaders,
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'include', // Include cookies for Supabase auth
      ...fetchOptions,
    });

    return parseResponse<T>(response);
  }

  return {
    get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, options),
    post: <T>(path: string, body?: BodyInit | null, options?: RequestOptions) =>
      request<T>('POST', path, { ...options, body }),
    put: <T>(path: string, body?: BodyInit | null, options?: RequestOptions) =>
      request<T>('PUT', path, { ...options, body }),
    patch: <T>(path: string, body?: BodyInit | null, options?: RequestOptions) =>
      request<T>('PATCH', path, { ...options, body }),
    delete: <T>(path: string, options?: RequestOptions) => request<T>('DELETE', path, options),
  };
}

// Browser client singleton
let browserApiClient: ReturnType<typeof createApiClient> | undefined;

export function getApiClient(): ReturnType<typeof createApiClient> {
  if (typeof window === 'undefined') {
    // Server: create new client with server base URL
    return createApiClient({ baseUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000' });
  }
  if (!browserApiClient) {
    browserApiClient = createApiClient({ baseUrl: '' }); // Relative URLs in browser
  }
  return browserApiClient;
}

// Helper functions for common API patterns
export async function handleApiResponse<T>(
  promise: Promise<T>
): Promise<{ data: T | null; error: ApiError | null }> {
  try {
    const data = await promise;
    return { data, error: null };
  } catch (error) {
    if (error instanceof ApiError) {
      return { data: null, error };
    }
    return {
      data: null,
      error: new ApiError(500, 'INTERNAL_ERROR', 'An unexpected error occurred'),
    };
  }
}

// Type guard for ApiError
export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

// Common error codes
export const ErrorCodes = {
  UNAUTHENTICATED: 'UNAUTHENTICATED',
  FORBIDDEN: 'FORBIDDEN',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  CAPACITY_EXCEEDED: 'CAPACITY_EXCEEDED',
  WEIGHT_INVALID: 'WEIGHT_INVALID',
  INVALID_STATUS_TRANSITION: 'INVALID_STATUS_TRANSITION',
  GRADE_POLICY_NOT_FOUND: 'GRADE_POLICY_NOT_FOUND',
  CROSS_CLASS_VIOLATION: 'CROSS_CLASS_VIOLATION',
  SCHEMA_NOT_DRAFT: 'SCHEMA_NOT_DRAFT',
  SCHEMA_ALREADY_PUBLISHED: 'SCHEMA_ALREADY_PUBLISHED',
  SCHEMA_VERSION_CONFLICT: 'SCHEMA_VERSION_CONFLICT',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];

export type ApiResult<T> = {
  success: boolean;
  data: T;
  error?: string | { code?: string; message?: string; details?: unknown };
};

export async function fetchApi<T>(url: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    credentials: 'include',
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const result = (await response.json()) as ApiResult<T>;
  if (!response.ok || result.success === false) {
    const message =
      typeof result.error === 'string'
        ? result.error
        : result.error?.message || 'Permintaan gagal.';
    throw new Error(message);
  }
  return result.data;
}