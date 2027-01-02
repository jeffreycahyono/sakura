import {
  listImpersonationAuditQuerySchema,
  listImpersonationTargetsQuerySchema,
  listSecurityAuditQuerySchema,
} from '@sakura/shared';
import type { OpenApiOperationSpec } from '../types';
import { AUTH_401, ROLE_403, VALIDATION_400, stdErrors } from './helpers';

export const CORE_OPERATIONS: readonly OpenApiOperationSpec[] = [
  // ---------------------------------------------------------------------------
  // Health
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/health/live',
    tag: 'Health',
    operationId: 'getHealthLive',
    summary: 'Check API liveness probe',
    security: [],
    prerequisites: ['Public endpoint — no authentication or headers required.'],
    relatedEndpoints: [
      'Next step: Call `GET /health/ready` (`getHealthReady`) to verify PostgreSQL and S3 storage dependencies.',
    ],
    sideEffects: ['Read-only; no database or storage I/O. Safe for high-frequency container probes.'],
    responses: {
      '200': {
        description: 'API process is alive and responding.',
        schemaRef: 'HealthLiveResponseDto',
      },
      ...stdErrors(),
    },
  },
  {
    method: 'get',
    path: '/health/ready',
    tag: 'Health',
    operationId: 'getHealthReady',
    summary: 'Check API readiness and dependency connectivity',
    security: [],
    prerequisites: ['Public endpoint — no authentication required.'],
    relatedEndpoints: [
      'Related: Pair with `GET /health/live` (`getHealthLive`) for orchestrator health checks.',
      'Related: Call `GET /api/v1/whatsapp/readiness` (`getWhatsappReadiness`) for WAHA & Parents OTP diagnostics.',
    ],
    sideEffects: ['Executes `SELECT 1` against PostgreSQL and `HeadBucket` against S3 Object Storage.'],
    responses: {
      '200': {
        description: 'PostgreSQL and S3 object storage are reachable.',
        schemaRef: 'HealthReadyResponseDto',
      },
      ...stdErrors({
        '503': 'PostgreSQL or S3 storage dependency is unreachable.',
      }),
    },
  },

  // ---------------------------------------------------------------------------
  // Auth
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/api/v1/auth/public-config',
    tag: 'Auth',
    operationId: 'getPublicAuthConfig',
    summary: 'Get public login configuration for Parents Portal',
    security: [],
    prerequisites: ['Public endpoint — no authentication required.'],
    relatedEndpoints: [
      'Next step (Parents OTP): Call `POST /api/v1/auth/wa-otp/request` (`requestWaOtp`).',
      'Next step (Google OAuth2): Use `/api/auth/{path}` (`handleBetterAuth`).',
    ],
    sideEffects: ['Read-only; queries active branch contact numbers without exposing PII.'],
    responses: {
      '200': {
        description: 'Public Google OAuth2 toggle/client ID and branch WhatsApp contact list.',
        schemaRef: 'PublicAuthConfigResponseDto',
      },
      ...stdErrors(),
    },
  },
  {
    method: 'get',
    path: '/api/v1/auth/me',
    tag: 'Auth',
    operationId: 'getCurrentAuthSession',
    summary: 'Get active session profile and capabilities',
    prerequisites: [
      'Authenticated session via `sakura.session_token` cookie or `Authorization: Bearer <token>`.',
    ],
    relatedEndpoints: [
      'Prerequisite: Authenticate via `POST /api/v1/auth/wa-otp/verify` (`verifyWaOtp`), `POST /api/v1/auth/wa-magic/verify` (`verifyWaMagicLink`), or Better Auth `/api/auth/{path}` (`handleBetterAuth`).',
      'Next step (Impersonation): If `capabilities.canImpersonate` is `true`, list targets with `GET /api/v1/auth/impersonation/targets` (`listImpersonationTargets`).',
      'Next step (Parent portal): Parents can load household/children via `GET /api/v1/parents/me` (`getCurrentParentProfile`).',
    ],
    sideEffects: ['Read-only; transparently clears expired or invalid impersonation state on session lookup.'],
    responses: {
      '200': {
        description: 'Current realUser, effectiveUser, active impersonation metadata, and RBAC capabilities.',
        schemaRef: 'AuthMeResponseDto',
        links: {
          listImpersonationTargets: {
            operationId: 'listImpersonationTargets',
            description: 'Browse users eligible for impersonation when `capabilities.canImpersonate` is true.',
          },
          getParentProfile: {
            operationId: 'getCurrentParentProfile',
            description: 'Load linked household and children balances when `effectiveUser.role` is `PARENT`.',
          },
        },
      },
      ...stdErrors({
        '401': AUTH_401,
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/auth/login',
    tag: 'Auth',
    operationId: 'loginWithPassword',
    summary: 'Password login (disabled for security)',
    deprecated: true,
    security: [],
    prerequisites: ['Public endpoint. Password authentication is permanently disabled by security policy.'],
    relatedEndpoints: [
      'Use instead (Staff & Parents): Google OAuth2 via `/api/auth/{path}` (`handleBetterAuth`).',
      'Use instead (Parents): `POST /api/v1/auth/wa-otp/request` (`requestWaOtp`) + `POST /api/v1/auth/wa-otp/verify` (`verifyWaOtp`).',
    ],
    sideEffects: ['Always throws `403 PASSWORD_LOGIN_DISABLED`; creates no session.'],
    requestBody: {
      schemaRef: 'LoginWithPasswordInputDto',
      required: false,
      description: 'Legacy payload (ignored because endpoint always returns 403).',
    },
    responses: {
      ...stdErrors({
        '403': 'Password login is disabled (`PASSWORD_LOGIN_DISABLED`). Use Google OAuth2 or WA OTP.',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/auth/logout',
    tag: 'Auth',
    operationId: 'logoutSession',
    summary: 'Revoke active session and clear cookies',
    prerequisites: ['Authenticated session cookie or Bearer token.'],
    relatedEndpoints: [
      'Related: If you only want to exit "Login As" without logging out, call `POST /api/v1/auth/impersonation/stop` (`stopImpersonation`).',
    ],
    sideEffects: [
      'Deletes session row from PostgreSQL.',
      'Ends any active impersonation audit log with reason `LOGOUT`.',
      'Clears `sakura.session_token` and `better-auth.session_token` cookies.',
      'Writes `LOGOUT` security audit entry.',
    ],
    responses: {
      '204': {
        description: 'Session revoked and auth cookies cleared.',
      },
      ...stdErrors({
        '401': AUTH_401,
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/auth/password/change',
    tag: 'Auth',
    operationId: 'changePassword',
    summary: 'Change password (disabled for security)',
    deprecated: true,
    prerequisites: [
      'Authenticated non-impersonated session (`@DisallowImpersonation()`).',
      'Password management is disabled — accounts authenticate via Google OAuth2 or WhatsApp OTP/Magic Link.',
    ],
    relatedEndpoints: [
      'Related: Link a Google account for parents via `POST /api/v1/auth/google/link-id-token` (`linkGoogleIdToken`).',
    ],
    sideEffects: ['Always throws `403 PASSWORD_LOGIN_DISABLED` (or `403 IMPERSONATION_ACTION_FORBIDDEN` while impersonating).'],
    requestBody: {
      schemaRef: 'ChangePasswordInputDto',
      required: false,
    },
    responses: {
      ...stdErrors({
        '401': AUTH_401,
        '403': 'Disabled (`PASSWORD_LOGIN_DISABLED`) or blocked during impersonation (`IMPERSONATION_ACTION_FORBIDDEN`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/auth/wa-otp/request',
    tag: 'Auth',
    operationId: 'requestWaOtp',
    summary: 'Send 6-digit WhatsApp OTP to registered parent',
    security: [],
    prerequisites: [
      'Public endpoint — no session required.',
      'Branch WAHA session should be in `WORKING` status (check with `GET /api/v1/whatsapp/readiness` (`getWhatsappReadiness`)).',
    ],
    relatedEndpoints: [
      'Prerequisite: Optionally fetch public branch login config via `GET /api/v1/auth/public-config` (`getPublicAuthConfig`).',
      'Next step: Submit the received 6-digit code to `POST /api/v1/auth/wa-otp/verify` (`verifyWaOtp`).',
    ],
    sideEffects: [
      'Stores hashed OTP in Valkey with short TTL.',
      'Dispatches OTP via the student branch WAHA session (anti-enumeration response when phone is unknown).',
      'Enforces per-phone/IP rate limits (`429 RATE_LIMITED`).',
      'Writes `WA_OTP_REQUESTED` security audit log.',
    ],
    requestBody: {
      schemaRef: 'WaOtpRequestInputDto',
      description: 'Parent WhatsApp number in E.164 (`+628...`) or Indonesian local (`08...`) format.',
    },
    responses: {
      '200': {
        description: 'OTP request accepted (generic message prevents phone enumeration).',
        schemaRef: 'WaOtpRequestResponseDto',
        links: {
          verifyOtp: {
            operationId: 'verifyWaOtp',
            description: 'Verify the 6-digit OTP sent to the parent WhatsApp number.',
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '429': 'Rate limit exceeded for OTP requests (`RATE_LIMITED`).',
        '503': 'WAHA service not configured or unavailable (`WAHA_NOT_CONFIGURED`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/auth/wa-otp/verify',
    tag: 'Auth',
    operationId: 'verifyWaOtp',
    summary: 'Verify WhatsApp OTP and create parent session',
    security: [],
    prerequisites: [
      'Public endpoint.',
      'A valid unexpired OTP must have been requested via `POST /api/v1/auth/wa-otp/request` (`requestWaOtp`).',
    ],
    relatedEndpoints: [
      'Prerequisite: Call `POST /api/v1/auth/wa-otp/request` (`requestWaOtp`).',
      'Next step: Call `GET /api/v1/auth/me` (`getCurrentAuthSession`) or `GET /api/v1/parents/me` (`getCurrentParentProfile`).',
      'Optional next step: Link Google One Tap via `POST /api/v1/auth/google/link-id-token` (`linkGoogleIdToken`).',
    ],
    sideEffects: [
      'Consumes the OTP in Valkey (single-use).',
      'Creates a 7-day PostgreSQL session and sets `HttpOnly` cookie `sakura.session_token`.',
      'Writes `WA_OTP_VERIFIED` security audit log.',
    ],
    requestBody: {
      schemaRef: 'WaOtpVerifyInputDto',
    },
    responses: {
      '200': {
        description: 'OTP verified; `Set-Cookie: sakura.session_token=...` returned with session context.',
        schemaRef: 'AuthMeResponseDto',
        links: {
          getCurrentSession: {
            operationId: 'getCurrentAuthSession',
            description: 'Inspect the newly established authenticated session.',
          },
          getParentProfile: {
            operationId: 'getCurrentParentProfile',
            description: 'Load linked household, co-guardians, and children.',
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '403': 'Matched account is deactivated (`ACCOUNT_INACTIVE`) or not provisioned (`ACCOUNT_NOT_PROVISIONED`).',
        '422': 'OTP code is incorrect or expired (`OTP_INVALID_OR_EXPIRED`).',
        '429': 'Too many failed verification attempts (`RATE_LIMITED`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/auth/wa-magic/verify',
    tag: 'Auth',
    operationId: 'verifyWaMagicLink',
    summary: 'Exchange WhatsApp magic login token for session',
    security: [],
    prerequisites: [
      'Public endpoint.',
      'Requires a single-use magic token sent when a parent texts `LOGIN` to the branch WhatsApp number (processed by `receiveWahaWebhook`).',
    ],
    relatedEndpoints: [
      'Prerequisite: Inbound `LOGIN` message arrives via `POST /api/v1/whatsapp/webhooks/waha` (`receiveWahaWebhook`).',
      'Next step: Load parent profile via `GET /api/v1/parents/me` (`getCurrentParentProfile`).',
    ],
    sideEffects: [
      'Marks the magic link token as consumed.',
      'Sets `HttpOnly` cookie `sakura.session_token`.',
      'Writes `WA_MAGIC_LINK_VERIFIED` audit log.',
    ],
    requestBody: {
      schemaRef: 'WaMagicVerifyInputDto',
    },
    responses: {
      '200': {
        description: 'Magic token verified and session cookie issued.',
        schemaRef: 'AuthMeResponseDto',
        links: {
          getParentProfile: {
            operationId: 'getCurrentParentProfile',
            description: 'Load linked household and children after magic link sign-in.',
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '403': 'Account is inactive (`ACCOUNT_INACTIVE`).',
        '422': 'Magic link token is invalid, expired, or already used (`MAGIC_LINK_INVALID_OR_EXPIRED`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/auth/google/link-id-token',
    tag: 'Auth',
    operationId: 'linkGoogleIdToken',
    summary: 'Link Google One Tap ID token to parent account',
    prerequisites: [
      'Authenticated session with role `PARENT`.',
      'Blocked while impersonating (`@DisallowImpersonation()`).',
    ],
    relatedEndpoints: [
      'Prerequisite: Authenticate as parent via `POST /api/v1/auth/wa-otp/verify` (`verifyWaOtp`) or `POST /api/v1/auth/wa-magic/verify` (`verifyWaMagicLink`).',
      'Next step: Verify `hasGoogleLinked: true` via `GET /api/v1/auth/me` (`getCurrentAuthSession`).',
    ],
    sideEffects: [
      'Verifies Google ID token signature and email verification claim.',
      'Links Google account record to user and writes `OAUTH_LINKED` audit log.',
    ],
    requestBody: {
      schemaRef: 'GoogleLinkIdTokenInputDto',
    },
    responses: {
      '200': {
        description: 'Google account successfully linked; returns updated session context.',
        schemaRef: 'AuthMeResponseDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': `${ROLE_403} (requires \`PARENT\` and disallows impersonation).`,
        '409': 'Google account or Gmail is already linked to another SAKURA user (`GOOGLE_ACCOUNT_ALREADY_LINKED`).',
        '422': 'Google ID token is invalid or email is unverified (`GOOGLE_TOKEN_INVALID`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/auth/{path}',
    tag: 'Auth',
    operationId: 'handleBetterAuth',
    summary: 'Proxy Better Auth Google OAuth2 and callback routes',
    security: [],
    prerequisites: [
      'Public catch-all bridge (`ALL /api/auth/*`) forwarding GET/POST requests to the Better Auth handler.',
      'Requires `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `BETTER_AUTH_URL` configured for Google OAuth2.',
    ],
    relatedEndpoints: [
      'Prerequisite: Check `googleEnabled` via `GET /api/v1/auth/public-config` (`getPublicAuthConfig`).',
      'Next step: After OAuth2 callback sets session cookies, call `GET /api/v1/auth/me` (`getCurrentAuthSession`).',
    ],
    sideEffects: [
      'Handles OAuth2 state cookies, redirects, and account linking inside Better Auth.',
      'Forwards `Set-Cookie` headers directly to the client.',
    ],
    extraParameters: [
      {
        name: 'path',
        in: 'path',
        required: true,
        description: 'Better Auth sub-route (for example `sign-in/social` or `callback/google`).',
        schema: { type: 'string', example: 'sign-in/social' },
        example: 'sign-in/social',
      },
    ],
    requestBody: {
      schemaRef: 'BetterAuthProxyPayloadDto',
      required: false,
      description: 'Opaque JSON payload forwarded for POST/PATCH/PUT Better Auth routes.',
    },
    responses: {
      '200': {
        description: 'Better Auth JSON response.',
        schemaRef: 'BetterAuthProxyResponseDto',
      },
      '302': {
        description: 'OAuth2 redirect to Google or back to the frontend callback URL with session cookies.',
      },
      ...stdErrors({
        '400': 'Malformed Better Auth request.',
        '401': 'OAuth2 state or callback verification failed.',
      }),
    },
  },
  {
    method: 'get',
    path: '/api/auth/{path}',
    tag: 'Auth',
    operationId: 'handleBetterAuthGet',
    summary: 'Handle Better Auth Google OAuth2 GET callbacks',
    security: [],
    prerequisites: [
      'Public catch-all GET bridge (`ALL /api/auth/*`) used primarily for Google OAuth2 redirect callbacks (`callback/google`) and session reads.',
    ],
    relatedEndpoints: [
      'Prerequisite: Initiate sign-in via `POST /api/auth/{path}` (`handleBetterAuth`).',
      'Next step: Load active SAKURA session via `GET /api/v1/auth/me` (`getCurrentAuthSession`).',
    ],
    sideEffects: [
      'Completes OAuth2 authorization code exchange and sets Better Auth session cookies.',
    ],
    extraParameters: [
      {
        name: 'path',
        in: 'path',
        required: true,
        description: 'Better Auth GET sub-route (for example `callback/google` or `get-session`).',
        schema: { type: 'string', example: 'callback/google' },
        example: 'callback/google',
      },
    ],
    responses: {
      '200': {
        description: 'Better Auth JSON response.',
        schemaRef: 'BetterAuthProxyResponseDto',
      },
      '302': {
        description: 'Redirect back to the frontend app with session cookie attached.',
      },
      ...stdErrors({
        '400': 'Invalid callback parameters.',
        '401': 'OAuth2 state mismatch or unauthorized callback.',
      }),
    },
  },

  // ---------------------------------------------------------------------------
  // Impersonation (Login As)
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/api/v1/auth/impersonation/targets',
    tag: 'Impersonation (Login As)',
    operationId: 'listImpersonationTargets',
    summary: 'List users eligible for Login As impersonation',
    prerequisites: [
      'Authenticated real actor must be `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN` (checked against the real user even while already impersonating).',
      '`BRANCH_ADMIN` targets are restricted to their own branch.',
    ],
    relatedEndpoints: [
      'Next step: Pass a returned `id` as `targetUserId` to `POST /api/v1/auth/impersonation/start` (`startImpersonation`).',
    ],
    sideEffects: ['Read-only; excludes inactive users and disallowed target roles. Returns `data: []` when no matches.'],
    queryParamsSchema: listImpersonationTargetsQuerySchema,
    paramDescriptions: {
      role: 'Optional filter by target user role.',
      branchId: 'Optional branch UUID filter (effective for global roles).',
      search: 'Search by user name, email, or phone.',
    },
    responses: {
      '200': {
        description: 'Paginated list of impersonation target users.',
        schemaRef: 'PaginatedImpersonationTargetsResponseDto',
        links: {
          startImpersonation: {
            operationId: 'startImpersonation',
            description: 'Start impersonating one of the returned users.',
            parameters: {
              targetUserId: '$response.body#/data/0/id',
            },
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': 'Real actor does not have impersonation privileges.',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/auth/impersonation/start',
    tag: 'Impersonation (Login As)',
    operationId: 'startImpersonation',
    summary: 'Start or switch audited Login As session',
    prerequisites: [
      'Real authenticated actor must be `SUPER_ADMIN`, `OWNER`, or `BRANCH_ADMIN`.',
      'Target user must exist, be active, and satisfy role/branch hierarchy rules.',
    ],
    relatedEndpoints: [
      'Prerequisite: Discover eligible `targetUserId` values via `GET /api/v1/auth/impersonation/targets` (`listImpersonationTargets`).',
      'Next step: Call `POST /api/v1/auth/impersonation/stop` (`stopImpersonation`) to return to the real account.',
      'Audit trail: `SUPER_ADMIN` can inspect logs via `GET /api/v1/audit/impersonation` (`listImpersonationAuditLogs`).',
    ],
    sideEffects: [
      'Closes any prior impersonation session on the token with reason `SWITCHED_TARGET`.',
      'Creates a new `impersonation_audit_logs` record with TTL expiry and logs `IMPERSONATION_STARTED`.',
      'Subsequent mutating API calls are automatically recorded as `IMPERSONATED_MUTATION`.',
    ],
    requestBody: {
      schemaRef: 'StartImpersonationInputDto',
    },
    responses: {
      '200': {
        description: 'Impersonation activated; `effectiveUser` now reflects the target user.',
        schemaRef: 'AuthMeResponseDto',
        links: {
          stopImpersonation: {
            operationId: 'stopImpersonation',
            description: 'Exit impersonation and restore the real actor context.',
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': 'Real actor cannot impersonate the requested user or branch.',
        '404': 'Target user does not exist (`USER_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/auth/impersonation/stop',
    tag: 'Impersonation (Login As)',
    operationId: 'stopImpersonation',
    summary: 'Exit Login As mode and restore real account',
    prerequisites: ['Authenticated session (safe to call even if already impersonating a `PARENT` or `TEACHER`).'],
    relatedEndpoints: [
      'Prerequisite: Started via `POST /api/v1/auth/impersonation/start` (`startImpersonation`).',
      'Next step: Verify restored session with `GET /api/v1/auth/me` (`getCurrentAuthSession`).',
    ],
    sideEffects: [
      'Clears impersonation columns on the session row.',
      'Marks the audit entry ended with `MANUAL_EXIT` and logs `IMPERSONATION_STOPPED`.',
    ],
    responses: {
      '200': {
        description: 'Returned to real authenticated actor context (`impersonation: null`).',
        schemaRef: 'AuthMeResponseDto',
      },
      ...stdErrors({
        '401': AUTH_401,
      }),
    },
  },

  // ---------------------------------------------------------------------------
  // Audit (SUPER_ADMIN Only)
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/api/v1/audit/impersonation',
    tag: 'Audit (SUPER_ADMIN Only)',
    operationId: 'listImpersonationAuditLogs',
    summary: 'List Login As impersonation audit logs',
    prerequisites: [
      'Authenticated role `SUPER_ADMIN` only.',
      'Blocked during impersonation (`@DisallowImpersonation()`).',
    ],
    relatedEndpoints: [
      'Related: Inspect mutation-level events via `GET /api/v1/audit/security` (`listSecurityAuditLogs`).',
    ],
    sideEffects: ['Read-only compliance query. Returns `data: []` when no logs match filters.'],
    queryParamsSchema: listImpersonationAuditQuerySchema,
    paramDescriptions: {
      impersonatorUserId: 'Filter by real user UUID who initiated impersonation.',
      targetUserId: 'Filter by impersonated target user UUID.',
      activeOnly: 'Return only currently active impersonation sessions when `true`.',
    },
    responses: {
      '200': {
        description: 'Paginated impersonation audit trail.',
        schemaRef: 'PaginatedImpersonationAuditResponseDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': `${ROLE_403} (requires \`SUPER_ADMIN\`, no impersonation).`,
      }),
    },
  },
  {
    method: 'get',
    path: '/api/v1/audit/security',
    tag: 'Audit (SUPER_ADMIN Only)',
    operationId: 'listSecurityAuditLogs',
    summary: 'List security and impersonated mutation audit logs',
    prerequisites: [
      'Authenticated role `SUPER_ADMIN` only.',
      'Blocked during impersonation (`@DisallowImpersonation()`).',
    ],
    relatedEndpoints: [
      'Related: Filter impersonation sessions via `GET /api/v1/audit/impersonation` (`listImpersonationAuditLogs`).',
    ],
    sideEffects: ['Read-only compliance query. Returns `data: []` when no logs match filters.'],
    queryParamsSchema: listSecurityAuditQuerySchema,
    paramDescriptions: {
      eventType: 'Filter by specific security audit event type.',
      realUserId: 'Filter by real acting user UUID.',
      effectiveUserId: 'Filter by effective user UUID (differs during impersonation).',
    },
    responses: {
      '200': {
        description: 'Paginated security audit trail.',
        schemaRef: 'PaginatedSecurityAuditResponseDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': `${ROLE_403} (requires \`SUPER_ADMIN\`, no impersonation).`,
      }),
    },
  },
];
