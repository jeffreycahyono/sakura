import type { OpenApiResponseSpec } from '../types';

export const ERROR_REF = 'ApiErrorResponseDto';

export function errorResponse(description: string): OpenApiResponseSpec {
  return {
    description,
    schemaRef: ERROR_REF,
  };
}

export function stdErrors(
  overrides: Partial<Record<'400' | '401' | '403' | '404' | '409' | '413' | '422' | '429' | '500' | '502' | '503', string>> = {},
): Record<string, OpenApiResponseSpec> {
  const out: Record<string, OpenApiResponseSpec> = {};
  for (const [status, desc] of Object.entries(overrides)) {
    if (desc) {
      out[status] = errorResponse(desc);
    }
  }
  if (!out['500']) {
    out['500'] = errorResponse('Unexpected internal server error (`INTERNAL_SERVER_ERROR`).');
  }
  return out;
}

export const AUTH_401 =
  'Missing, invalid, or expired session cookie/bearer token (when `AUTH_MODE=enforced`).';
export const ROLE_403 =
  'Authenticated actor lacks the required role or attempts a forbidden cross-branch/impersonated action.';
export const VALIDATION_400 =
  'Request path, query, or body failed Zod schema validation (`HTTP_ERROR` / `INVALID_IDENTIFIER`).';
