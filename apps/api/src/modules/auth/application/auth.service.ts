import crypto from 'node:crypto';
import { Inject, Injectable, Optional, UnauthorizedException } from '@nestjs/common';
import type {
  AuthMeResponse,
  ChangePasswordInput,
  LoginWithPasswordInput,
} from '@sakura/shared';
import { hashPassword, verifyPassword } from 'better-auth/crypto';
import type { ActorContext } from '../../../common/auth/actor-context';
import { AUDIT_LOGGER, type SecurityAuditLogger } from '../../../common/auth/audit-logger.token';
import { StorageService } from '../../storage/application/storage.service';
import {
  AccountInactiveError,
  CurrentPasswordInvalidError,
  InvalidCredentialsError,
  OtpRateLimitedError,
} from '../domain/auth.errors';
import {
  AUTH_REPOSITORY,
  OTP_STORE,
  type AuthRepository,
  type OtpStore,
} from '../domain/auth.repositories';
import { SESSION_TTL_SECONDS } from './auth-cookie.util';
import { buildFallbackAuthMeResponse, mapSessionToAuthMeResponse } from './auth-response.mapper';
import type { RequestMetadata } from './impersonation.service';

@Injectable()
export class AuthService {
  constructor(
    @Inject(AUTH_REPOSITORY) private readonly authRepo: AuthRepository,
    @Inject(OTP_STORE) private readonly otpStore: OtpStore,
    @Inject(AUDIT_LOGGER) private readonly auditLogger: SecurityAuditLogger,
    @Optional() @Inject(StorageService) private readonly storageService?: StorageService,
  ) {}

  private async resolveAuthMeImages(authMe: AuthMeResponse): Promise<AuthMeResponse> {
    if (!this.storageService) return authMe;
    const [realImage, effectiveImage] = await Promise.all([
      this.storageService.resolveSignedUrlForKey(authMe.realUser.image),
      this.storageService.resolveSignedUrlForKey(authMe.effectiveUser.image),
    ]);
    return {
      ...authMe,
      realUser: { ...authMe.realUser, image: realImage },
      effectiveUser: { ...authMe.effectiveUser, image: effectiveImage },
    };
  }

  async getMe(actor: ActorContext): Promise<AuthMeResponse> {
    if (actor.sessionId) {
      const session = await this.authRepo.findSessionById(actor.sessionId);
      if (!session) {
        throw new UnauthorizedException('Sesi autentikasi tidak ditemukan.');
      }
      return this.resolveAuthMeImages(
        mapSessionToAuthMeResponse(session, Boolean(actor.impersonation)),
      );
    }

    if (actor.userId) {
      const user = await this.authRepo.findUserSummaryById(actor.userId);
      if (user) return this.resolveAuthMeImages(buildFallbackAuthMeResponse(user));
    }

    throw new UnauthorizedException('Silakan masuk terlebih dahulu.');
  }

  async loginWithPassword(
    input: LoginWithPasswordInput,
    reqMeta: RequestMetadata,
  ): Promise<{ token: string; authMe: AuthMeResponse }> {
    const rateKey = `login:${reqMeta.ipAddress ?? 'unknown'}:${input.email}`;
    const allowed = await this.otpStore.checkRateLimit(rateKey, 10, 300);
    if (!allowed) {
      throw new OtpRateLimitedError('Terlalu banyak percobaan masuk. Coba lagi dalam 5 menit.');
    }

    const user = await this.authRepo.findUserByEmail(input.email);
    if (!user || !user.passwordHash) {
      await this.auditLogger.log({
        eventType: 'LOGIN_FAILED',
        realUserId: user?.id ?? null,
        effectiveUserId: user?.id ?? null,
        branchId: user?.branchId ?? null,
        metadata: { email: input.email, reason: user ? 'NO_PASSWORD' : 'UNKNOWN_EMAIL' },
        ipAddress: reqMeta.ipAddress,
        requestId: reqMeta.requestId,
      });
      throw new InvalidCredentialsError();
    }

    const passwordValid = await verifyPassword({
      hash: user.passwordHash,
      password: input.password,
    });
    if (!passwordValid) {
      await this.auditLogger.log({
        eventType: 'LOGIN_FAILED',
        realUserId: user.id,
        effectiveUserId: user.id,
        branchId: user.branchId,
        metadata: { email: input.email, reason: 'WRONG_PASSWORD' },
        ipAddress: reqMeta.ipAddress,
        requestId: reqMeta.requestId,
      });
      throw new InvalidCredentialsError();
    }

    if (!user.isActive) {
      await this.auditLogger.log({
        eventType: 'LOGIN_FAILED',
        realUserId: user.id,
        effectiveUserId: user.id,
        branchId: user.branchId,
        metadata: { email: input.email, reason: 'ACCOUNT_INACTIVE' },
        ipAddress: reqMeta.ipAddress,
        requestId: reqMeta.requestId,
      });
      throw new AccountInactiveError();
    }

    const sessionId = crypto.randomUUID();
    const token = crypto.randomBytes(32).toString('base64url');
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000);

    await this.authRepo.createSession({
      id: sessionId,
      token,
      userId: user.id,
      expiresAt,
      ipAddress: reqMeta.ipAddress,
      userAgent: reqMeta.userAgent,
    });
    await this.authRepo.touchLastLogin(user.id, now);

    const { passwordHash: _omitted, ...userSummary } = user;

    await this.auditLogger.log({
      eventType: 'LOGIN_SUCCESS',
      realUserId: user.id,
      effectiveUserId: user.id,
      branchId: user.branchId,
      metadata: { provider: 'credential' },
      ipAddress: reqMeta.ipAddress,
      requestId: reqMeta.requestId,
    });

    return {
      token,
      authMe: buildFallbackAuthMeResponse(userSummary),
    };
  }

  async logout(actor: ActorContext, reqMeta: RequestMetadata): Promise<void> {
    if (!actor.sessionId) return;

    const session = await this.authRepo.findSessionById(actor.sessionId);
    if (session?.impersonationAuditLogId) {
      await this.authRepo.clearImpersonation(session.id, session.impersonationAuditLogId, 'LOGOUT');
    }
    await this.authRepo.deleteSessionById(actor.sessionId);

    await this.auditLogger.log({
      eventType: 'LOGOUT',
      realUserId: session?.realUser.id ?? actor.userId,
      effectiveUserId: session?.realUser.id ?? actor.userId,
      impersonationAuditLogId: session?.impersonationAuditLogId ?? null,
      branchId: session?.realUser.branchId ?? actor.branchId,
      ipAddress: reqMeta.ipAddress,
      requestId: reqMeta.requestId,
    });
  }

  async changePassword(
    actor: ActorContext,
    input: ChangePasswordInput,
    reqMeta: RequestMetadata,
  ): Promise<void> {
    if (!actor.userId) {
      throw new UnauthorizedException('Silakan masuk terlebih dahulu.');
    }

    const existingHash = await this.authRepo.findCredentialPasswordHash(actor.userId);
    if (existingHash) {
      const valid = await verifyPassword({
        hash: existingHash,
        password: input.currentPassword,
      });
      if (!valid) {
        throw new CurrentPasswordInvalidError();
      }
    }

    const newHash = await hashPassword(input.newPassword);
    await this.authRepo.upsertCredentialPassword(actor.userId, newHash);

    await this.auditLogger.log({
      eventType: 'PASSWORD_CHANGED',
      realUserId: actor.userId,
      effectiveUserId: actor.userId,
      branchId: actor.branchId,
      ipAddress: reqMeta.ipAddress,
      requestId: reqMeta.requestId,
    });
  }
}
