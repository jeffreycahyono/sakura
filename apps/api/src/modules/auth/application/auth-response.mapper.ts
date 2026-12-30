import {
  getAllowedImpersonationTargetRoles,
  getAssignableStaffRoles,
  type AuthMeResponse,
  type AuthUserSummary,
} from '@sakura/shared';
import type { AuthSessionWithUsers } from '../domain/auth.repositories';

export function buildAuthCapabilities(realUser: AuthUserSummary, effectiveUser: AuthUserSummary) {
  const allowedImpersonationRoles = getAllowedImpersonationTargetRoles(realUser.role);
  return {
    canImpersonate: allowedImpersonationRoles.length > 0,
    allowedImpersonationRoles: [...allowedImpersonationRoles],
    impersonationBranchScoped: realUser.role === 'BRANCH_ADMIN',
    assignableStaffRoles: [...getAssignableStaffRoles(effectiveUser.role)],
  };
}

export function mapSessionToAuthMeResponse(
  session: AuthSessionWithUsers,
  useImpersonation: boolean,
): AuthMeResponse {
  const effectiveUser =
    useImpersonation && session.impersonatedUser && session.activeAuditLog
      ? session.impersonatedUser
      : session.realUser;

  return {
    realUser: session.realUser,
    effectiveUser,
    impersonation:
      useImpersonation && session.impersonatedUser && session.activeAuditLog
        ? {
            auditLogId: session.activeAuditLog.id,
            startedAt: session.activeAuditLog.startedAt.toISOString(),
            expiresAt: session.activeAuditLog.expiresAt.toISOString(),
            reason: session.activeAuditLog.reason,
          }
        : null,
    capabilities: buildAuthCapabilities(session.realUser, effectiveUser),
  };
}

export function buildFallbackAuthMeResponse(user: AuthUserSummary): AuthMeResponse {
  return {
    realUser: user,
    effectiveUser: user,
    impersonation: null,
    capabilities: buildAuthCapabilities(user, user),
  };
}
