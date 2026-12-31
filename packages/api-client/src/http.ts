import { apiErrorResponseSchema } from '@sakura/shared';
import type { ZodType, ZodTypeDef } from 'zod';

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
    public readonly requestId?: string,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

export interface HttpClientConfig {
  baseUrl: string;
  getHeaders?: () => Record<string, string> | undefined;
  fetchImpl?: typeof fetch;
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  signal?: AbortSignal;
}

function buildUrl(
  baseUrl: string,
  path: string,
  query?: Record<string, string | number | boolean | undefined | null>,
): string {
  const normalizedBase = baseUrl.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${normalizedBase}${normalizedPath}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === '') continue;
      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

export function createHttpClient(config: HttpClientConfig) {
  const fetchFn = config.fetchImpl ?? fetch;

  async function request<T>(
    path: string,
    options: RequestOptions,
    schema?: ZodType<T, ZodTypeDef, unknown>,
  ): Promise<T> {
    const url = buildUrl(config.baseUrl, path, options.query);
    const customHeaders = config.getHeaders?.() ?? {};
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...customHeaders,
    };

    const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
    if (options.body !== undefined && !isFormData) {
      headers['Content-Type'] = 'application/json';
    }

    const response = await fetchFn(url, {
      method: options.method ?? 'GET',
      headers,
      credentials: 'include',
      body:
        options.body === undefined
          ? undefined
          : isFormData
            ? (options.body as FormData)
            : JSON.stringify(options.body),
      signal: options.signal,
    });

    if (!response.ok) {
      let rawBody: unknown;
      try {
        rawBody = await response.json();
      } catch {
        rawBody = null;
      }

      const parsedError = apiErrorResponseSchema.safeParse(rawBody);
      if (parsedError.success) {
        throw new ApiClientError(
          response.status,
          parsedError.data.code,
          parsedError.data.message,
          parsedError.data.details,
          parsedError.data.requestId,
        );
      }

      throw new ApiClientError(
        response.status,
        'HTTP_ERROR',
        `Permintaan gagal dengan status ${response.status}.`,
        rawBody,
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const json: unknown = await response.json();
    if (schema) {
      return schema.parse(json);
    }
    return json as T;
  }

  return { request };
}
