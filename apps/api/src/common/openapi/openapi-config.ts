import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DocumentBuilder } from '@nestjs/swagger';
import type { TagObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';

export function resolveApiPackageVersion(): string {
  try {
    const pkgPath = resolve(__dirname, '../../../package.json');
    const parsed = JSON.parse(readFileSync(pkgPath, 'utf8')) as { version?: unknown };
    if (typeof parsed.version === 'string' && parsed.version.trim().length > 0) {
      return parsed.version.trim();
    }
  } catch {
    // Fallback when running from an isolated bundle path
  }
  return process.env.npm_package_version?.trim() || '0.0.0';
}

export const OPENAPI_TAGS: readonly TagObject[] = [
  { name: 'Health', description: 'Public Kubernetes/Dokploy liveness and dependency readiness probes.' },
  { name: 'Auth', description: 'Session inspection, WhatsApp OTP / Magic Link login, Google One Tap linking, logout, and Better Auth OAuth2 bridge.' },
  { name: 'Impersonation (Login As)', description: 'Audited "Login As" flow for `SUPER_ADMIN`, `OWNER`, and `BRANCH_ADMIN` (authorized against the real actor).' },
  { name: 'Audit (SUPER_ADMIN Only)', description: 'Compliance audit logs for impersonation sessions and security/mutating events.' },
  { name: 'Branches', description: 'Sakamoto Center branch profiles (JMC Kopo TKI, Kota Baru Parahyangan), bank accounts, and academic policies.' },
  { name: 'Rooms (Optional)', description: 'Optional classroom capacity configuration per branch.' },
  { name: 'Users (Staff)', description: 'Staff accounts (`SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, `TEACHER`). Parents are created via `/api/v1/parents`.' },
  { name: 'Curriculum Grades', description: 'Official Sakamoto curriculum levels, cover colors, and certificate eligibility thresholds.' },
  { name: 'Curriculum Books', description: 'Cross-branch Sakamoto module catalog, dual-TSV import, Google Sheets sync, and bulk delete.' },
  { name: 'Curriculum Book Topics', description: 'Ordered table-of-contents subtopics and page-range lookup for fast teacher session logging.' },
  { name: 'Parents', description: 'Parent households supporting 1–5 guardian login accounts (Eager User Creation) and self-service portal view.' },
  { name: 'Students', description: 'Student profiles with multi-branch RLS, Teacher Backup read access, sibling links, soft-delete, and restore.' },
  { name: 'Student Sync', description: 'Guided Google Sheets, Excel/CSV/TSV, and paste import pipeline with optional AI mapping assist and dry-run diffing.' },
  { name: 'Storage', description: 'Multipart uploads and short-lived presigned GET URLs backed by S3 Object Storage (IDrive e2).' },
  { name: 'Web Push', description: 'VAPID public key discovery and parent PWA push notification subscriptions.' },
  { name: 'WhatsApp', description: 'WAHA Core multi-session lifecycle, QR/pairing code onboarding, readiness checks, pull fallback, and OTP smoke tests.' },
  { name: 'WhatsApp Messaging', description: 'Two-way WhatsApp conversations, message history, read receipts, unknown-number linking, and outbound sending.' },
  { name: 'WhatsApp Templates', description: 'Global and branch-scoped WhatsApp message templates with variable interpolation preview.' },
  { name: 'WhatsApp Webhooks', description: 'Public HMAC-SHA512 verified webhook receiver for WAHA Core events.' },
  { name: 'Notifications', description: 'Staff in-app notifications for inbound WhatsApp messages and WAHA session disconnects.' },
];

const API_DESCRIPTION = [
  'Production REST API for **SAKURA** (*Sistem Informasi Operasional & Pelaporan Belajar Sakamoto Center — JMC Kopo TKI & Kota Baru Parahyangan*).',
  '',
  '### Security & Multi-Tenancy',
  '- **Session Cookie (`cookieAuth`)**: Primary authentication via `HttpOnly` cookie `sakura.session_token` (also accepts Better Auth cookie `better-auth.session_token`).',
  '- **Bearer Token (`bearerAuth`)**: Accepts the same raw session token via `Authorization: Bearer <token>` for API clients and automated tests.',
  '- **Default-Deny RBAC**: All endpoints require authentication unless explicitly marked `security: []`. Roles: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, `TEACHER`, `PARENT`.',
  '- **PostgreSQL RLS**: Tenant isolation is enforced per transaction using session-derived `user_id`, `role`, and `branch_id` (only `SUPER_ADMIN` and `OWNER` span branches).',
  '- **Impersonation ("Login As")**: Sensitive routes decorated with `@DisallowImpersonation()` reject impersonated sessions with `403 IMPERSONATION_ACTION_FORBIDDEN`.',
  '- **Webhook Verification (`wahaWebhookHmac`)**: `POST /api/v1/whatsapp/webhooks/waha` is unauthenticated by session but verifies `X-Webhook-Hmac` (HMAC-SHA512) when `WAHA_WEBHOOK_SECRET` is configured.',
  '- **Development-Only Context Override**: When `NODE_ENV !== production` and `AUTH_MODE=disabled`, headers `x-dev-role`, `x-dev-branch-id`, and `x-dev-user-id` are accepted for local development only.',
  '',
  '### Conventions',
  '- **Timezone**: Timestamps are stored in UTC ISO-8601 (`TIMESTAMPTZ`) and evaluated/presented in **Asia/Jakarta (UTC+7 / WIB)** using a 24-hour clock.',
  '- **Pagination**: List endpoints return `{ data: [...], meta: { page, pageSize, total, totalPages } }`. Empty collections always return `200` with `data: []` (never `null`).',
  '- **Error Envelope**: All `4xx`/`5xx` errors return `ApiErrorResponseDto` (`{ code, message, details?, requestId }`).',
  '- **Single Source of Truth**: Component schemas and parameter constraints are derived directly from `@sakura/shared` Zod validation schemas.',
].join('\n');

export function buildOpenApiConfig() {
  const version = resolveApiPackageVersion();
  const builder = new DocumentBuilder()
    .setTitle('SAKURA API')
    .setVersion(version)
    .setDescription(API_DESCRIPTION)
    .setContact('SAKURA Engineering', 'https://sakura.sakamoto.id', 'engineering@sakamoto.id')
    .addServer('http://localhost:4000', 'Local Development API')
    .addServer('https://api.sakura.sakamoto.id', 'Production API');

  const runtimeBaseUrl = process.env.BETTER_AUTH_URL?.trim();
  if (
    runtimeBaseUrl &&
    runtimeBaseUrl !== 'http://localhost:4000' &&
    runtimeBaseUrl !== 'https://api.sakura.sakamoto.id'
  ) {
    builder.addServer(runtimeBaseUrl, 'Configured Runtime API (BETTER_AUTH_URL)');
  }

  builder
    .addCookieAuth(
      'sakura.session_token',
      {
        type: 'apiKey',
        in: 'cookie',
        name: 'sakura.session_token',
        description:
          'HttpOnly session cookie set by WA OTP (`verifyWaOtp`), WA Magic Link (`verifyWaMagicLink`), or Better Auth Google OAuth2 callback.',
      },
      'cookieAuth',
    )
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'SessionToken',
        description:
          'Raw SAKURA session token passed in `Authorization: Bearer <token>` (same token stored in `sakura.session_token`).',
      },
      'bearerAuth',
    )
    .addApiKey(
      {
        type: 'apiKey',
        in: 'header',
        name: 'X-Webhook-Hmac',
        description:
          'Hex-encoded HMAC-SHA512 signature computed over the raw JSON request body using `WAHA_WEBHOOK_SECRET`.',
      },
      'wahaWebhookHmac',
    )
    .addSecurityRequirements('cookieAuth')
    .addSecurityRequirements('bearerAuth');

  for (const tag of OPENAPI_TAGS) {
    builder.addTag(tag.name, tag.description);
  }

  return builder.build();
}
