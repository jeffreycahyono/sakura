import { z } from 'zod';
import {
  IMPERSONATION_END_REASONS,
  SECURITY_AUDIT_EVENT_TYPES,
  STAFF_ROLES,
  USER_ROLES,
} from '../enums.js';
import { normalizeEmail, normalizeWhatsappPhone } from '../domain/organization.js';
import { paginatedResponseSchema, paginationQuerySchema } from './common.js';

const e164PhoneRegex = /^\+[1-9]\d{7,15}$/;

const normalizedEmailSchema = z.preprocess(
  (val) => (typeof val === 'string' ? (normalizeEmail(val) ?? val) : val),
  z.string().email('Format email tidak valid.').max(150),
);

const normalizedWhatsappSchema = z.preprocess(
  (val) => (typeof val === 'string' ? (normalizeWhatsappPhone(val) ?? val) : val),
  z
    .string()
    .max(30)
    .regex(
      e164PhoneRegex,
      'Format nomor WhatsApp tidak valid (contoh: 081234567890 atau +6281234567890).',
    ),
);

const optionalTrimmedReason = (max: number) =>
  z.preprocess(
    (val) => {
      if (val === undefined || val === null) return null;
      if (typeof val !== 'string') return val;
      const trimmed = val.trim();
      return trimmed.length === 0 ? null : trimmed;
    },
    z.string().max(max).nullable().optional(),
  );

export const loginWithPasswordSchema = z.object({
  email: normalizedEmailSchema,
  password: z.string().min(1, 'Kata sandi wajib diisi.').max(128),
});
export type LoginWithPasswordInput = z.infer<typeof loginWithPasswordSchema>;

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Kata sandi saat ini wajib diisi.').max(128),
  newPassword: z
    .string()
    .min(8, 'Kata sandi baru minimal 8 karakter.')
    .max(128, 'Kata sandi baru maksimal 128 karakter.'),
});
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const waOtpRequestSchema = z.object({
  phoneWhatsapp: normalizedWhatsappSchema,
});
export type WaOtpRequestInput = z.infer<typeof waOtpRequestSchema>;

export const waOtpRequestResponseSchema = z.object({
  ok: z.boolean(),
  message: z.string(),
  expiresInSeconds: z.number().int().positive(),
});
export type WaOtpRequestResponse = z.infer<typeof waOtpRequestResponseSchema>;

export const waOtpVerifySchema = z.object({
  phoneWhatsapp: normalizedWhatsappSchema,
  code: z.string().trim().regex(/^\d{6}$/, 'Kode OTP harus terdiri dari 6 digit angka.'),
});
export type WaOtpVerifyInput = z.infer<typeof waOtpVerifySchema>;

export const waMagicVerifySchema = z.object({
  token: z.string().trim().min(16, 'Tautan masuk tidak valid.').max(256),
});
export type WaMagicVerifyInput = z.infer<typeof waMagicVerifySchema>;

export const googleLinkIdTokenSchema = z.object({
  idToken: z.string().trim().min(20, 'Token Google tidak valid.').max(4096),
});
export type GoogleLinkIdTokenInput = z.infer<typeof googleLinkIdTokenSchema>;

export const publicBranchLoginInfoSchema = z.object({
  id: z.string().uuid(),
  code: z.string(),
  name: z.string(),
  whatsappPhone: z.string().nullable(),
});
export type PublicBranchLoginInfo = z.infer<typeof publicBranchLoginInfoSchema>;

export const publicAuthConfigResponseSchema = z.object({
  googleEnabled: z.boolean(),
  googleClientId: z.string().nullable(),
  branches: z.array(publicBranchLoginInfoSchema),
});
export type PublicAuthConfigResponse = z.infer<typeof publicAuthConfigResponseSchema>;

export const vapidPublicKeyResponseSchema = z.object({
  enabled: z.boolean(),
  publicKey: z.string().nullable(),
});
export type VapidPublicKeyResponse = z.infer<typeof vapidPublicKeyResponseSchema>;

export const pushSubscriptionInputSchema = z.object({
  endpoint: z.string().url('URL endpoint notifikasi tidak valid.').max(2048),
  keys: z.object({
    p256dh: z.string().min(16).max(512),
    auth: z.string().min(8).max(256),
  }),
  deviceLabel: z.string().trim().max(120).nullable().optional(),
});
export type PushSubscriptionInput = z.infer<typeof pushSubscriptionInputSchema>;

export const pushSubscriptionDeleteSchema = z.object({
  endpoint: z.string().url('URL endpoint notifikasi tidak valid.').max(2048),
});
export type PushSubscriptionDeleteInput = z.infer<typeof pushSubscriptionDeleteSchema>;

export const pushSubscriptionStatusResponseSchema = z.object({
  subscribed: z.boolean(),
  count: z.number().int().min(0),
});
export type PushSubscriptionStatusResponse = z.infer<typeof pushSubscriptionStatusResponseSchema>;

export const pushTestResponseSchema = z.object({
  sent: z.number().int().min(0),
  failed: z.number().int().min(0),
});
export type PushTestResponse = z.infer<typeof pushTestResponseSchema>;

export const authUserSummarySchema = z.object({
  id: z.string().uuid(),
  role: z.enum(USER_ROLES),
  branchId: z.string().uuid().nullable(),
  branchCode: z.string().nullable(),
  branchName: z.string().nullable(),
  email: z.string().nullable(),
  phoneWhatsapp: z.string().nullable(),
  fullName: z.string(),
  nickname: z.string().nullable(),
  image: z.string().nullable(),
  isActive: z.boolean(),
  hasGoogleLinked: z.boolean().default(false),
});
export type AuthUserSummary = z.infer<typeof authUserSummarySchema>;

export const impersonationSessionInfoSchema = z.object({
  auditLogId: z.string().uuid(),
  startedAt: z.string(),
  expiresAt: z.string(),
  reason: z.string().nullable(),
});
export type ImpersonationSessionInfo = z.infer<typeof impersonationSessionInfoSchema>;

export const authCapabilitiesSchema = z.object({
  canImpersonate: z.boolean(),
  allowedImpersonationRoles: z.array(z.enum(USER_ROLES)),
  impersonationBranchScoped: z.boolean(),
  assignableStaffRoles: z.array(z.enum(STAFF_ROLES)),
});
export type AuthCapabilities = z.infer<typeof authCapabilitiesSchema>;

export const authMeResponseSchema = z.object({
  realUser: authUserSummarySchema,
  effectiveUser: authUserSummarySchema,
  impersonation: impersonationSessionInfoSchema.nullable(),
  capabilities: authCapabilitiesSchema,
});
export type AuthMeResponse = z.infer<typeof authMeResponseSchema>;

export const listImpersonationTargetsQuerySchema = paginationQuerySchema.extend({
  role: z.enum(USER_ROLES).optional(),
  branchId: z.string().uuid().optional(),
  search: z.string().trim().optional(),
});
export type ListImpersonationTargetsQuery = z.infer<typeof listImpersonationTargetsQuerySchema>;

export const paginatedImpersonationTargetsResponseSchema =
  paginatedResponseSchema(authUserSummarySchema);
export type PaginatedImpersonationTargetsResponse = z.infer<
  typeof paginatedImpersonationTargetsResponseSchema
>;

export const startImpersonationSchema = z.object({
  targetUserId: z.string().uuid('ID pengguna tujuan tidak valid.'),
  reason: optionalTrimmedReason(300),
});
export type StartImpersonationInput = z.infer<typeof startImpersonationSchema>;

export const impersonationAuditLogSchema = z.object({
  id: z.string().uuid(),
  sessionId: z.string(),
  impersonatorUserId: z.string().uuid(),
  impersonatorName: z.string().nullable(),
  impersonatorRole: z.enum(USER_ROLES),
  impersonatorBranchId: z.string().uuid().nullable(),
  impersonatorBranchCode: z.string().nullable(),
  targetUserId: z.string().uuid(),
  targetName: z.string().nullable(),
  targetRole: z.enum(USER_ROLES),
  targetBranchId: z.string().uuid().nullable(),
  targetBranchCode: z.string().nullable(),
  reason: z.string().nullable(),
  ipAddress: z.string().nullable(),
  userAgent: z.string().nullable(),
  startedAt: z.string(),
  expiresAt: z.string(),
  endedAt: z.string().nullable(),
  endedReason: z.enum(IMPERSONATION_END_REASONS).nullable(),
});
export type ImpersonationAuditLogDto = z.infer<typeof impersonationAuditLogSchema>;

export const listImpersonationAuditQuerySchema = paginationQuerySchema.extend({
  impersonatorUserId: z.string().uuid().optional(),
  targetUserId: z.string().uuid().optional(),
  activeOnly: z.preprocess((val) => {
    if (val === undefined || val === '') return undefined;
    if (typeof val === 'boolean') return val;
    if (val === 'true' || val === '1') return true;
    if (val === 'false' || val === '0') return false;
    return val;
  }, z.boolean().optional()),
});
export type ListImpersonationAuditQuery = z.infer<typeof listImpersonationAuditQuerySchema>;

export const paginatedImpersonationAuditResponseSchema = paginatedResponseSchema(
  impersonationAuditLogSchema,
);
export type PaginatedImpersonationAuditResponse = z.infer<
  typeof paginatedImpersonationAuditResponseSchema
>;

export const securityAuditLogSchema = z.object({
  id: z.string().uuid(),
  eventType: z.string(),
  realUserId: z.string().uuid().nullable(),
  realUserName: z.string().nullable(),
  effectiveUserId: z.string().uuid().nullable(),
  effectiveUserName: z.string().nullable(),
  impersonationAuditLogId: z.string().uuid().nullable(),
  branchId: z.string().uuid().nullable(),
  branchCode: z.string().nullable(),
  resourceType: z.string().nullable(),
  resourceId: z.string().nullable(),
  metadata: z.record(z.unknown()),
  ipAddress: z.string().nullable(),
  requestId: z.string().nullable(),
  createdAt: z.string(),
});
export type SecurityAuditLogDto = z.infer<typeof securityAuditLogSchema>;

export const listSecurityAuditQuerySchema = paginationQuerySchema.extend({
  eventType: z.enum(SECURITY_AUDIT_EVENT_TYPES).optional(),
  realUserId: z.string().uuid().optional(),
  effectiveUserId: z.string().uuid().optional(),
});
export type ListSecurityAuditQuery = z.infer<typeof listSecurityAuditQuerySchema>;

export const paginatedSecurityAuditResponseSchema = paginatedResponseSchema(securityAuditLogSchema);
export type PaginatedSecurityAuditResponse = z.infer<typeof paginatedSecurityAuditResponseSchema>;
