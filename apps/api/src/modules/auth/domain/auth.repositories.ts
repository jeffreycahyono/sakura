import type {
  AuthUserSummary,
  ImpersonationAuditLogDto,
  ImpersonationEndReason,
  ListImpersonationAuditQuery,
  ListImpersonationTargetsQuery,
  ListSecurityAuditQuery,
  PublicBranchLoginInfo,
  SecurityAuditLogDto,
  UserRole,
} from '@sakura/shared';
import type { LogSecurityEventInput } from '../../../common/auth/audit-logger.token';

export interface AuthSessionWithUsers {
  id: string;
  token: string;
  userId: string;
  expiresAt: Date;
  impersonatedUserId: string | null;
  impersonationAuditLogId: string | null;
  impersonationExpiresAt: Date | null;
  realUser: AuthUserSummary;
  impersonatedUser: AuthUserSummary | null;
  activeAuditLog: {
    id: string;
    startedAt: Date;
    expiresAt: Date;
    reason: string | null;
  } | null;
}

export interface CreateSessionInput {
  id: string;
  token: string;
  userId: string;
  expiresAt: Date;
  ipAddress: string | null;
  userAgent: string | null;
}

export interface StartImpersonationPersistenceInput {
  sessionId: string;
  impersonatorUserId: string;
  impersonatorRole: UserRole;
  impersonatorBranchId: string | null;
  targetUserId: string;
  targetRole: UserRole;
  targetBranchId: string | null;
  reason: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  expiresAt: Date;
  previousAuditLogId: string | null;
}

export const AUTH_REPOSITORY = Symbol('AUTH_REPOSITORY');
export const AUDIT_REPOSITORY = Symbol('AUDIT_REPOSITORY');
export const OTP_STORE = Symbol('OTP_STORE');
export const WHATSAPP_OTP_SENDER = Symbol('WHATSAPP_OTP_SENDER');
export const GOOGLE_ID_TOKEN_VERIFIER = Symbol('GOOGLE_ID_TOKEN_VERIFIER');

export interface VerifiedGoogleToken {
  sub: string;
  email: string;
  emailVerified: boolean;
}

export interface GoogleIdTokenVerifier {
  verify(idToken: string): Promise<VerifiedGoogleToken>;
}

export interface AuthRepository {
  findUserSummaryById(userId: string): Promise<AuthUserSummary | null>;
  findUserByEmail(email: string): Promise<(AuthUserSummary & { passwordHash: string | null }) | null>;
  findActiveParentByPhone(phoneWhatsapp: string): Promise<AuthUserSummary | null>;
  findCredentialPasswordHash(userId: string): Promise<string | null>;
  upsertCredentialPassword(userId: string, passwordHash: string): Promise<void>;
  touchLastLogin(userId: string, at: Date): Promise<void>;
  createSession(input: CreateSessionInput): Promise<void>;
  findSessionByToken(token: string): Promise<AuthSessionWithUsers | null>;
  findSessionById(sessionId: string): Promise<AuthSessionWithUsers | null>;
  deleteSessionById(sessionId: string): Promise<void>;
  startImpersonation(input: StartImpersonationPersistenceInput): Promise<{ auditLogId: string; startedAt: Date }>;
  clearImpersonation(
    sessionId: string,
    auditLogId: string | null,
    endedReason: ImpersonationEndReason,
  ): Promise<void>;
  listImpersonationTargets(params: {
    realUserId: string;
    allowedRoles: readonly UserRole[];
    forcedBranchId: string | null;
    query: ListImpersonationTargetsQuery;
  }): Promise<{ data: AuthUserSummary[]; total: number }>;
  listPublicBranchLoginInfos(): Promise<PublicBranchLoginInfo[]>;
  linkGoogleAccount(params: {
    userId: string;
    googleAccountId: string;
    email: string;
  }): Promise<AuthUserSummary>;
}

export interface AuditRepository {
  logSecurityEvent(input: LogSecurityEventInput): Promise<void>;
  listImpersonationLogs(query: ListImpersonationAuditQuery): Promise<{
    data: ImpersonationAuditLogDto[];
    total: number;
  }>;
  listSecurityLogs(query: ListSecurityAuditQuery): Promise<{
    data: SecurityAuditLogDto[];
    total: number;
  }>;
}

export interface OtpStore {
  setOtp(phone: string, hashedCode: string, ttlSeconds: number): Promise<void>;
  getOtp(phone: string): Promise<string | null>;
  deleteOtp(phone: string): Promise<void>;
  acquireCooldown(phone: string, cooldownSeconds: number): Promise<boolean>;
  incrementAttempts(phone: string, ttlSeconds: number): Promise<number>;
  resetAttempts(phone: string): Promise<void>;
  checkRateLimit(key: string, maxRequests: number, windowSeconds: number): Promise<boolean>;
  setMagicToken(tokenHash: string, userId: string, ttlSeconds: number): Promise<void>;
  consumeMagicToken(tokenHash: string): Promise<string | null>;
  acquireMagicCooldown(phone: string, cooldownSeconds: number): Promise<boolean>;
}

export interface WhatsappOtpSender {
  sendOtp(params: {
    phoneWhatsapp: string;
    code: string;
    branchId: string | null;
    branchCode: string | null;
  }): Promise<void>;
  sendMagicLoginLink(params: {
    phoneWhatsapp: string;
    parentName: string;
    magicUrl: string;
    ttlMinutes: number;
    branchId: string | null;
    branchCode: string | null;
  }): Promise<void>;
}
