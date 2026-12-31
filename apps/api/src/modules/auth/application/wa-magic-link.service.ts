import crypto from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { buildMagicLoginUrl, type AuthMeResponse, type WaMagicVerifyInput } from '@sakura/shared';
import { AUDIT_LOGGER, type SecurityAuditLogger } from '../../../common/auth/audit-logger.token';
import { MagicLinkInvalidOrExpiredError } from '../domain/auth.errors';
import {
  AUTH_REPOSITORY,
  OTP_STORE,
  WHATSAPP_OTP_SENDER,
  type AuthRepository,
  type OtpStore,
  type WhatsappOtpSender,
} from '../domain/auth.repositories';
import { SESSION_TTL_SECONDS } from './auth-cookie.util';
import { buildFallbackAuthMeResponse } from './auth-response.mapper';
import type { RequestMetadata } from './impersonation.service';

const MAGIC_TOKEN_TTL_SECONDS = 600;
const MAGIC_TOKEN_TTL_MINUTES = 10;
const MAGIC_COOLDOWN_SECONDS = 60;
const MAGIC_HOURLY_MAX = 5;

function hashMagicToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export type IssueMagicLinkResult =
  | { issued: true }
  | { issued: false; reason: 'RATE_LIMITED' | 'NOT_FOUND' };

@Injectable()
export class WaMagicLinkService {
  constructor(
    @Inject(AUTH_REPOSITORY) private readonly authRepo: AuthRepository,
    @Inject(OTP_STORE) private readonly otpStore: OtpStore,
    @Inject(WHATSAPP_OTP_SENDER) private readonly otpSender: WhatsappOtpSender,
    @Inject(AUDIT_LOGGER) private readonly auditLogger: SecurityAuditLogger,
  ) {}

  async issueForInboundParent(params: {
    phoneWhatsapp: string;
    branchId: string | null;
    branchCode: string | null;
  }): Promise<IssueMagicLinkResult> {
    const cooledDown = await this.otpStore.acquireMagicCooldown(
      params.phoneWhatsapp,
      MAGIC_COOLDOWN_SECONDS,
    );
    if (!cooledDown) {
      return { issued: false, reason: 'RATE_LIMITED' };
    }

    const withinHourlyLimit = await this.otpStore.checkRateLimit(
      `magic:${params.phoneWhatsapp}`,
      MAGIC_HOURLY_MAX,
      3600,
    );
    if (!withinHourlyLimit) {
      return { issued: false, reason: 'RATE_LIMITED' };
    }

    const parentUser = await this.authRepo.findActiveParentByPhone(params.phoneWhatsapp);
    if (!parentUser) {
      return { issued: false, reason: 'NOT_FOUND' };
    }

    const rawToken = crypto.randomBytes(32).toString('base64url');
    const tokenHash = hashMagicToken(rawToken);
    await this.otpStore.setMagicToken(tokenHash, parentUser.id, MAGIC_TOKEN_TTL_SECONDS);

    const portalBaseUrl = process.env.PARENTS_PWA_PUBLIC_URL?.trim() || 'http://localhost:5174';
    const magicUrl = buildMagicLoginUrl(portalBaseUrl, rawToken);

    await this.otpSender.sendMagicLoginLink({
      phoneWhatsapp: params.phoneWhatsapp,
      parentName: parentUser.fullName,
      magicUrl,
      ttlMinutes: MAGIC_TOKEN_TTL_MINUTES,
      branchId: params.branchId ?? parentUser.branchId,
      branchCode: params.branchCode ?? parentUser.branchCode,
    });

    await this.auditLogger.log({
      eventType: 'WA_MAGIC_LINK_ISSUED',
      realUserId: parentUser.id,
      effectiveUserId: parentUser.id,
      branchId: params.branchId ?? parentUser.branchId,
      metadata: { phoneSuffix: params.phoneWhatsapp.slice(-4) },
      ipAddress: null,
      requestId: null,
    });

    return { issued: true };
  }

  async verifyMagicToken(
    input: WaMagicVerifyInput,
    reqMeta: RequestMetadata,
  ): Promise<{ token: string; authMe: AuthMeResponse }> {
    const tokenHash = hashMagicToken(input.token);
    const userId = await this.otpStore.consumeMagicToken(tokenHash);
    if (!userId) {
      throw new MagicLinkInvalidOrExpiredError();
    }

    const user = await this.authRepo.findUserSummaryById(userId);
    if (!user || !user.isActive || user.role !== 'PARENT') {
      throw new MagicLinkInvalidOrExpiredError();
    }

    const sessionId = crypto.randomUUID();
    const sessionToken = crypto.randomBytes(32).toString('base64url');
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000);

    await this.authRepo.createSession({
      id: sessionId,
      token: sessionToken,
      userId: user.id,
      expiresAt,
      ipAddress: reqMeta.ipAddress,
      userAgent: reqMeta.userAgent,
    });
    await this.authRepo.touchLastLogin(user.id, now);

    await this.auditLogger.log({
      eventType: 'WA_MAGIC_LINK_VERIFIED',
      realUserId: user.id,
      effectiveUserId: user.id,
      branchId: user.branchId,
      metadata: { phoneSuffix: user.phoneWhatsapp ? user.phoneWhatsapp.slice(-4) : null },
      ipAddress: reqMeta.ipAddress,
      requestId: reqMeta.requestId,
    });

    return {
      token: sessionToken,
      authMe: buildFallbackAuthMeResponse(user),
    };
  }
}
