import { Inject, Injectable } from '@nestjs/common';
import { isGlobalRole, isImpersonationExpired } from '@sakura/shared';
import type { ActorContext, RequestWithActor } from '../../../common/auth/actor-context';
import type { SessionResolver } from '../../../common/auth/session-resolver.token';
import { AUTH_REPOSITORY, type AuthRepository } from '../domain/auth.repositories';
import { extractSessionTokenFromRequest } from './auth-cookie.util';

@Injectable()
export class SessionResolverService implements SessionResolver {
  constructor(@Inject(AUTH_REPOSITORY) private readonly authRepo: AuthRepository) {}

  async resolveFromRequest(request: RequestWithActor): Promise<ActorContext | null> {
    const token = extractSessionTokenFromRequest(request);
    if (!token) return null;

    const session = await this.authRepo.findSessionByToken(token);
    if (!session) return null;

    const now = new Date();
    if (session.expiresAt.getTime() <= now.getTime()) {
      if (session.impersonationAuditLogId) {
        await this.authRepo.clearImpersonation(session.id, session.impersonationAuditLogId, 'EXPIRED');
      }
      await this.authRepo.deleteSessionById(session.id);
      return null;
    }

    if (!session.realUser.isActive) {
      if (session.impersonationAuditLogId) {
        await this.authRepo.clearImpersonation(session.id, session.impersonationAuditLogId, 'REVOKED');
      }
      await this.authRepo.deleteSessionById(session.id);
      return null;
    }

    // Active impersonation checks: TTL expiry + target active status
    if (session.impersonatedUserId) {
      const expiresAt = session.impersonationExpiresAt ?? session.activeAuditLog?.expiresAt ?? null;
      if (!expiresAt || isImpersonationExpired(expiresAt, now)) {
        await this.authRepo.clearImpersonation(session.id, session.impersonationAuditLogId, 'EXPIRED');
      } else if (!session.impersonatedUser || !session.impersonatedUser.isActive) {
        await this.authRepo.clearImpersonation(
          session.id,
          session.impersonationAuditLogId,
          'TARGET_INACTIVE',
        );
      } else if (session.activeAuditLog) {
        const target = session.impersonatedUser;
        return {
          userId: target.id,
          role: target.role,
          branchId: isGlobalRole(target.role) ? null : target.branchId,
          impersonatedByUserId: session.realUser.id,
          sessionId: session.id,
          impersonation: {
            auditLogId: session.activeAuditLog.id,
            realUserId: session.realUser.id,
            realRole: session.realUser.role,
            realBranchId: session.realUser.branchId,
            realFullName: session.realUser.fullName,
            startedAt: session.activeAuditLog.startedAt.toISOString(),
            expiresAt: session.activeAuditLog.expiresAt.toISOString(),
            reason: session.activeAuditLog.reason,
          },
        };
      }
    }

    return {
      userId: session.realUser.id,
      role: session.realUser.role,
      branchId: isGlobalRole(session.realUser.role) ? null : session.realUser.branchId,
      impersonatedByUserId: null,
      impersonation: null,
      sessionId: session.id,
    };
  }
}
