import crypto from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type {
  AuthMeResponse,
  WaOtpRequestInput,
  WaOtpRequestResponse,
  WaOtpVerifyInput,
} from '@sakura/shared';
import { AUDIT_LOGGER, type SecurityAuditLogger } from '../../../common/auth/audit-logger.token';
import { OtpInvalidOrExpiredError, OtpRateLimitedError } from '../domain/auth.errors';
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

const OTP_TTL_SECONDS = 300;
const OTP_COOLDOWN_SECONDS = 60;
const OTP_MAX_ATTEMPTS = 5;

function hashOtp(code: string): string {
  return crypto.createHash('sha256').update(code).digest('hex');
}

function generateSixDigitOtp(): string {
  if (process.env.NODE_ENV !== 'production') {
    const devFixedOtp = process.env.DEV_FIXED_WA_OTP?.trim();
    if (devFixedOtp && /^\d{6}$/.test(devFixedOtp)) {
      return devFixedOtp;
    }
  }
  const num = crypto.randomInt(0, 1_000_000);
  return String(num).padStart(6, '0');
}

@Injectable()
export class WaOtpService {
  constructor(
    @Inject(AUTH_REPOSITORY) private readonly authRepo: AuthRepository,
    @Inject(OTP_STORE) private readonly otpStore: OtpStore,
    @Inject(WHATSAPP_OTP_SENDER) private readonly otpSender: WhatsappOtpSender,
    @Inject(AUDIT_LOGGER) private readonly auditLogger: SecurityAuditLogger,
  ) {}

  async requestOtp(
    input: WaOtpRequestInput,
    reqMeta: RequestMetadata,
  ): Promise<WaOtpRequestResponse> {
    const canProceed = await this.otpStore.acquireCooldown(
      input.phoneWhatsapp,
      OTP_COOLDOWN_SECONDS,
    );
    if (!canProceed) {
      throw new OtpRateLimitedError('Harap tunggu 60 detik sebelum meminta kode OTP baru.');
    }

    const parentUser = await this.authRepo.findActiveParentByPhone(input.phoneWhatsapp);
    if (parentUser) {
      const code = generateSixDigitOtp();
      await this.otpStore.setOtp(input.phoneWhatsapp, hashOtp(code), OTP_TTL_SECONDS);
      await this.otpStore.resetAttempts(input.phoneWhatsapp);
      await this.otpSender.sendOtp({
        phoneWhatsapp: input.phoneWhatsapp,
        code,
        branchId: parentUser.branchId,
        branchCode: parentUser.branchCode,
      });

      await this.auditLogger.log({
        eventType: 'WA_OTP_REQUESTED',
        realUserId: parentUser.id,
        effectiveUserId: parentUser.id,
        branchId: parentUser.branchId,
        metadata: { phoneSuffix: input.phoneWhatsapp.slice(-4) },
        ipAddress: reqMeta.ipAddress,
        requestId: reqMeta.requestId,
      });
    }

    // Generic response prevents phone enumeration
    return {
      ok: true,
      message: 'Jika nomor WhatsApp terdaftar sebagai Orang Tua aktif, kode OTP telah dikirim.',
      expiresInSeconds: OTP_TTL_SECONDS,
    };
  }

  async verifyOtp(
    input: WaOtpVerifyInput,
    reqMeta: RequestMetadata,
  ): Promise<{ token: string; authMe: AuthMeResponse }> {
    const attempts = await this.otpStore.incrementAttempts(input.phoneWhatsapp, OTP_TTL_SECONDS);
    if (attempts > OTP_MAX_ATTEMPTS) {
      await this.otpStore.deleteOtp(input.phoneWhatsapp);
      throw new OtpRateLimitedError('Batas percobaan OTP terlampaui. Minta kode OTP baru.');
    }

    const storedHash = await this.otpStore.getOtp(input.phoneWhatsapp);
    if (!storedHash) {
      throw new OtpInvalidOrExpiredError();
    }

    const expected = Buffer.from(storedHash, 'hex');
    const candidate = Buffer.from(hashOtp(input.code), 'hex');
    if (expected.length !== candidate.length || !crypto.timingSafeEqual(expected, candidate)) {
      throw new OtpInvalidOrExpiredError();
    }

    const parentUser = await this.authRepo.findActiveParentByPhone(input.phoneWhatsapp);
    if (!parentUser) {
      throw new OtpInvalidOrExpiredError();
    }

    await this.otpStore.deleteOtp(input.phoneWhatsapp);
    await this.otpStore.resetAttempts(input.phoneWhatsapp);

    const sessionId = crypto.randomUUID();
    const token = crypto.randomBytes(32).toString('base64url');
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000);

    await this.authRepo.createSession({
      id: sessionId,
      token,
      userId: parentUser.id,
      expiresAt,
      ipAddress: reqMeta.ipAddress,
      userAgent: reqMeta.userAgent,
    });
    await this.authRepo.touchLastLogin(parentUser.id, now);

    await this.auditLogger.log({
      eventType: 'WA_OTP_VERIFIED',
      realUserId: parentUser.id,
      effectiveUserId: parentUser.id,
      branchId: parentUser.branchId,
      metadata: { phoneSuffix: input.phoneWhatsapp.slice(-4) },
      ipAddress: reqMeta.ipAddress,
      requestId: reqMeta.requestId,
    });

    return {
      token,
      authMe: buildFallbackAuthMeResponse(parentUser),
    };
  }
}
