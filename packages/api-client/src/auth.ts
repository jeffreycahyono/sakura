import {
  authMeResponseSchema,
  paginatedImpersonationAuditResponseSchema,
  paginatedImpersonationTargetsResponseSchema,
  paginatedSecurityAuditResponseSchema,
  publicAuthConfigResponseSchema,
  waOtpRequestResponseSchema,
  type AuthMeResponse,
  type ChangePasswordInput,
  type GoogleLinkIdTokenInput,
  type ListImpersonationAuditQuery,
  type ListImpersonationTargetsQuery,
  type ListSecurityAuditQuery,
  type LoginWithPasswordInput,
  type PaginatedImpersonationAuditResponse,
  type PaginatedImpersonationTargetsResponse,
  type PaginatedSecurityAuditResponse,
  type PublicAuthConfigResponse,
  type StartImpersonationInput,
  type WaMagicVerifyInput,
  type WaOtpRequestInput,
  type WaOtpRequestResponse,
  type WaOtpVerifyInput,
} from '@sakura/shared';
import { z } from 'zod';
import type { RequestOptions } from './http.js';

type RequestFn = <T>(
  path: string,
  options: RequestOptions,
  schema?: z.ZodType<T, z.ZodTypeDef, unknown>,
) => Promise<T>;

const okSchema = z.object({ ok: z.literal(true) });
const socialSignInResponseSchema = z.object({
  url: z.string().url().optional(),
  redirect: z.boolean().optional(),
});

export function createAuthApiModules(request: RequestFn, baseUrl: string) {
  const normalizedBase = baseUrl.replace(/\/+$/, '');

  return {
    auth: {
      me: (): Promise<AuthMeResponse> =>
        request('/api/v1/auth/me', { method: 'GET' }, authMeResponseSchema),
      loginWithPassword: (input: LoginWithPasswordInput): Promise<AuthMeResponse> =>
        request('/api/v1/auth/login', { method: 'POST', body: input }, authMeResponseSchema),
      logout: (): Promise<void> =>
        request<void>('/api/v1/auth/logout', { method: 'POST' }),
      changePassword: (input: ChangePasswordInput): Promise<{ ok: true }> =>
        request('/api/v1/auth/password/change', { method: 'POST', body: input }, okSchema),
      requestWaOtp: (input: WaOtpRequestInput): Promise<WaOtpRequestResponse> =>
        request(
          '/api/v1/auth/wa-otp/request',
          { method: 'POST', body: input },
          waOtpRequestResponseSchema,
        ),
      verifyWaOtp: (input: WaOtpVerifyInput): Promise<AuthMeResponse> =>
        request('/api/v1/auth/wa-otp/verify', { method: 'POST', body: input }, authMeResponseSchema),
      getPublicConfig: (): Promise<PublicAuthConfigResponse> =>
        request('/api/v1/auth/public-config', { method: 'GET' }, publicAuthConfigResponseSchema),
      verifyWaMagicLink: (input: WaMagicVerifyInput): Promise<AuthMeResponse> =>
        request(
          '/api/v1/auth/wa-magic/verify',
          { method: 'POST', body: input },
          authMeResponseSchema,
        ),
      linkGoogleIdToken: (input: GoogleLinkIdTokenInput): Promise<AuthMeResponse> =>
        request(
          '/api/v1/auth/google/link-id-token',
          { method: 'POST', body: input },
          authMeResponseSchema,
        ),
      initiateGoogleLink: async (
        callbackURL: string,
      ): Promise<{ url?: string; redirect?: boolean }> =>
        request(
          '/api/auth/link-social',
          {
            method: 'POST',
            body: {
              provider: 'google',
              callbackURL,
            },
          },
          socialSignInResponseSchema,
        ),
      initiateGoogleSignIn: async (callbackURL: string): Promise<{ url?: string; redirect?: boolean }> =>
        request(
          '/api/auth/sign-in/social',
          {
            method: 'POST',
            body: {
              provider: 'google',
              callbackURL,
            },
          },
          socialSignInResponseSchema,
        ),
      getGoogleSignInFallbackUrl: (callbackURL: string): string =>
        `${normalizedBase}/api/auth/sign-in/social?provider=google&callbackURL=${encodeURIComponent(callbackURL)}`,
    },
    impersonation: {
      listTargets: (
        query?: Partial<ListImpersonationTargetsQuery>,
      ): Promise<PaginatedImpersonationTargetsResponse> =>
        request(
          '/api/v1/auth/impersonation/targets',
          { method: 'GET', query: query as Record<string, string | number | boolean | undefined> },
          paginatedImpersonationTargetsResponseSchema,
        ),
      start: (input: StartImpersonationInput): Promise<AuthMeResponse> =>
        request(
          '/api/v1/auth/impersonation/start',
          { method: 'POST', body: input },
          authMeResponseSchema,
        ),
      stop: (): Promise<AuthMeResponse> =>
        request('/api/v1/auth/impersonation/stop', { method: 'POST' }, authMeResponseSchema),
    },
    audit: {
      listImpersonationLogs: (
        query?: Partial<ListImpersonationAuditQuery>,
      ): Promise<PaginatedImpersonationAuditResponse> =>
        request(
          '/api/v1/audit/impersonation',
          { method: 'GET', query: query as Record<string, string | number | boolean | undefined> },
          paginatedImpersonationAuditResponseSchema,
        ),
      listSecurityLogs: (
        query?: Partial<ListSecurityAuditQuery>,
      ): Promise<PaginatedSecurityAuditResponse> =>
        request(
          '/api/v1/audit/security',
          { method: 'GET', query: query as Record<string, string | number | boolean | undefined> },
          paginatedSecurityAuditResponseSchema,
        ),
    },
  };
}
