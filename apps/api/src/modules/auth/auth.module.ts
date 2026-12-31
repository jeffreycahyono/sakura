import { Global, Module } from '@nestjs/common';
import { AUDIT_LOGGER } from '../../common/auth/audit-logger.token';
import { SESSION_RESOLVER } from '../../common/auth/session-resolver.token';
import { AuditService } from './application/audit.service';
import { AuthService } from './application/auth.service';
import { BetterAuthService } from './application/better-auth.service';
import { GoogleLinkService } from './application/google-link.service';
import { ImpersonationService } from './application/impersonation.service';
import { SessionResolverService } from './application/session-resolver.service';
import { WaMagicLinkService } from './application/wa-magic-link.service';
import { WaOtpService } from './application/wa-otp.service';
import {
  AUDIT_REPOSITORY,
  AUTH_REPOSITORY,
  GOOGLE_ID_TOKEN_VERIFIER,
  OTP_STORE,
  WHATSAPP_OTP_SENDER,
} from './domain/auth.repositories';
import { DrizzleAuditRepository } from './infrastructure/drizzle-audit.repository';
import { DrizzleAuthRepository } from './infrastructure/drizzle-auth.repository';
import { GoogleOAuth2IdTokenVerifier } from './infrastructure/google-id-token.verifier';
import { ValkeyOtpStore } from './infrastructure/valkey-otp.store';
import { WahaOtpSender } from './infrastructure/whatsapp-otp-sender';
import { AuditController } from './presentation/audit.controller';
import { AuthController } from './presentation/auth.controller';
import { ImpersonationController } from './presentation/impersonation.controller';

@Global()
@Module({
  controllers: [AuthController, ImpersonationController, AuditController],
  providers: [
    { provide: AUTH_REPOSITORY, useClass: DrizzleAuthRepository },
    { provide: AUDIT_REPOSITORY, useClass: DrizzleAuditRepository },
    { provide: OTP_STORE, useClass: ValkeyOtpStore },
    { provide: WHATSAPP_OTP_SENDER, useClass: WahaOtpSender },
    { provide: GOOGLE_ID_TOKEN_VERIFIER, useClass: GoogleOAuth2IdTokenVerifier },
    AuditService,
    { provide: AUDIT_LOGGER, useExisting: AuditService },
    SessionResolverService,
    { provide: SESSION_RESOLVER, useExisting: SessionResolverService },
    BetterAuthService,
    AuthService,
    ImpersonationService,
    WaOtpService,
    WaMagicLinkService,
    GoogleLinkService,
  ],
  exports: [
    AUTH_REPOSITORY,
    AUDIT_REPOSITORY,
    AUDIT_LOGGER,
    SESSION_RESOLVER,
    OTP_STORE,
    WHATSAPP_OTP_SENDER,
    AuditService,
    AuthService,
    ImpersonationService,
    SessionResolverService,
    WaOtpService,
    WaMagicLinkService,
    GoogleLinkService,
  ],
})
export class AuthModule {}
