import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import type { AuthMeResponse, GoogleLinkIdTokenInput } from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import { AUDIT_LOGGER, type SecurityAuditLogger } from '../../../common/auth/audit-logger.token';
import { GoogleTokenInvalidError } from '../domain/auth.errors';
import {
  AUTH_REPOSITORY,
  GOOGLE_ID_TOKEN_VERIFIER,
  type AuthRepository,
  type GoogleIdTokenVerifier,
} from '../domain/auth.repositories';
import { AuthService } from './auth.service';
import type { RequestMetadata } from './impersonation.service';

@Injectable()
export class GoogleLinkService {
  constructor(
    @Inject(AUTH_REPOSITORY) private readonly authRepo: AuthRepository,
    @Inject(GOOGLE_ID_TOKEN_VERIFIER) private readonly googleVerifier: GoogleIdTokenVerifier,
    @Inject(AuthService) private readonly authService: AuthService,
    @Inject(AUDIT_LOGGER) private readonly auditLogger: SecurityAuditLogger,
  ) {}

  async linkWithIdToken(
    actor: ActorContext,
    input: GoogleLinkIdTokenInput,
    reqMeta: RequestMetadata,
  ): Promise<AuthMeResponse> {
    if (!actor.userId) {
      throw new UnauthorizedException('Silakan masuk terlebih dahulu.');
    }

    const verified = await this.googleVerifier.verify(input.idToken);
    if (!verified.emailVerified || !verified.email) {
      throw new GoogleTokenInvalidError('Alamat email Google belum terverifikasi.');
    }

    const normalizedEmail = verified.email.trim().toLowerCase();
    await this.authRepo.linkGoogleAccount({
      userId: actor.userId,
      googleAccountId: verified.sub,
      email: normalizedEmail,
    });

    await this.auditLogger.log({
      eventType: 'OAUTH_LINKED',
      realUserId: actor.userId,
      effectiveUserId: actor.userId,
      branchId: actor.branchId,
      metadata: { provider: 'google', method: 'id_token' },
      ipAddress: reqMeta.ipAddress,
      requestId: reqMeta.requestId,
    });

    return this.authService.getMe(actor);
  }
}
