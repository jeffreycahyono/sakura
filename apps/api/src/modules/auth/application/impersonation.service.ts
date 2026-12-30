import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import {
  canImpersonate,
  getAllowedImpersonationTargetRoles,
  type AuthMeResponse,
  type ListImpersonationTargetsQuery,
  type PaginatedImpersonationTargetsResponse,
  type StartImpersonationInput,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import { AUDIT_LOGGER, type SecurityAuditLogger } from '../../../common/auth/audit-logger.token';
import {
  ImpersonationNotAllowedError,
  TargetUserNotFoundError,
} from '../domain/auth.errors';
import { AUTH_REPOSITORY, type AuthRepository } from '../domain/auth.repositories';
import { mapSessionToAuthMeResponse } from './auth-response.mapper';

export interface RequestMetadata {
  ipAddress: string | null;
  userAgent: string | null;
  requestId: string | null;
}

function getImpersonationTtlMs(): number {
  const rawMinutes = Number(process.env.IMPERSONATION_TTL_MINUTES ?? '60');
  const safeMinutes = Number.isFinite(rawMinutes)
    ? Math.min(120, Math.max(5, Math.floor(rawMinutes)))
    : 60;
  return safeMinutes * 60_000;
}

@Injectable()
export class ImpersonationService {
  constructor(
    @Inject(AUTH_REPOSITORY) private readonly authRepo: AuthRepository,
    @Inject(AUDIT_LOGGER) private readonly auditLogger: SecurityAuditLogger,
  ) {}

  private resolveRealActorId(actor: ActorContext): string | null {
    return actor.impersonation?.realUserId ?? actor.userId;
  }

  async listTargets(
    actor: ActorContext,
    query: ListImpersonationTargetsQuery,
  ): Promise<PaginatedImpersonationTargetsResponse> {
    const realUserId = this.resolveRealActorId(actor);
    if (!realUserId) {
      throw new UnauthorizedException('Sesi autentikasi tidak valid.');
    }

    const realUser = await this.authRepo.findUserSummaryById(realUserId);
    if (!realUser || !realUser.isActive) {
      throw new ImpersonationNotAllowedError(
        'ACTOR_INACTIVE',
        'Akun Anda tidak aktif dan tidak dapat menggunakan Mode Login Sebagai.',
      );
    }

    const allowedRoles = getAllowedImpersonationTargetRoles(realUser.role);
    if (allowedRoles.length === 0) {
      throw new ImpersonationNotAllowedError(
        'IMPERSONATION_ROLE_FORBIDDEN',
        'Peran Anda tidak diizinkan menggunakan Mode Login Sebagai.',
      );
    }

    const forcedBranchId = realUser.role === 'BRANCH_ADMIN' ? realUser.branchId : null;
    const { data, total } = await this.authRepo.listImpersonationTargets({
      realUserId: realUser.id,
      allowedRoles,
      forcedBranchId,
      query,
    });

    return {
      data,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / query.pageSize),
      },
    };
  }

  async start(
    actor: ActorContext,
    input: StartImpersonationInput,
    reqMeta: RequestMetadata,
    now: Date = new Date(),
  ): Promise<AuthMeResponse> {
    if (!actor.sessionId) {
      throw new UnauthorizedException('Mode Login Sebagai membutuhkan sesi login aktif.');
    }

    const session = await this.authRepo.findSessionById(actor.sessionId);
    if (!session) {
      throw new UnauthorizedException('Sesi tidak ditemukan.');
    }

    const realUser = session.realUser;
    const targetUser = await this.authRepo.findUserSummaryById(input.targetUserId);
    if (!targetUser) {
      throw new TargetUserNotFoundError(input.targetUserId);
    }

    const check = canImpersonate(
      {
        userId: realUser.id,
        role: realUser.role,
        branchId: realUser.branchId,
        isActive: realUser.isActive,
      },
      {
        id: targetUser.id,
        role: targetUser.role,
        branchId: targetUser.branchId,
        isActive: targetUser.isActive,
      },
    );

    if (!check.ok) {
      throw new ImpersonationNotAllowedError(check.code, check.message);
    }

    const expiresAt = new Date(now.getTime() + getImpersonationTtlMs());
    const { auditLogId } = await this.authRepo.startImpersonation({
      sessionId: session.id,
      impersonatorUserId: realUser.id,
      impersonatorRole: realUser.role,
      impersonatorBranchId: realUser.branchId,
      targetUserId: targetUser.id,
      targetRole: targetUser.role,
      targetBranchId: targetUser.branchId,
      reason: input.reason ?? null,
      ipAddress: reqMeta.ipAddress,
      userAgent: reqMeta.userAgent,
      expiresAt,
      previousAuditLogId: session.impersonationAuditLogId,
    });

    await this.auditLogger.log({
      eventType: 'IMPERSONATION_STARTED',
      realUserId: realUser.id,
      effectiveUserId: targetUser.id,
      impersonationAuditLogId: auditLogId,
      branchId: targetUser.branchId,
      resourceType: 'user',
      resourceId: targetUser.id,
      metadata: {
        realRole: realUser.role,
        targetRole: targetUser.role,
        reason: input.reason ?? null,
        expiresAt: expiresAt.toISOString(),
      },
      ipAddress: reqMeta.ipAddress,
      requestId: reqMeta.requestId,
    });

    const refreshed = await this.authRepo.findSessionById(session.id);
    if (!refreshed) {
      throw new UnauthorizedException('Sesi tidak ditemukan setelah aktivasi Login Sebagai.');
    }
    return mapSessionToAuthMeResponse(refreshed, true);
  }

  async stop(actor: ActorContext, reqMeta: RequestMetadata): Promise<AuthMeResponse> {
    if (!actor.sessionId) {
      throw new UnauthorizedException('Sesi autentikasi tidak valid.');
    }

    const session = await this.authRepo.findSessionById(actor.sessionId);
    if (!session) {
      throw new UnauthorizedException('Sesi tidak ditemukan.');
    }

    const previousAuditId = session.impersonationAuditLogId;
    const previousTargetId = session.impersonatedUserId;

    if (previousAuditId || previousTargetId) {
      await this.authRepo.clearImpersonation(session.id, previousAuditId, 'MANUAL_EXIT');

      await this.auditLogger.log({
        eventType: 'IMPERSONATION_STOPPED',
        realUserId: session.realUser.id,
        effectiveUserId: session.realUser.id,
        impersonationAuditLogId: previousAuditId,
        branchId: session.realUser.branchId,
        resourceType: 'user',
        resourceId: previousTargetId,
        metadata: { endedReason: 'MANUAL_EXIT' },
        ipAddress: reqMeta.ipAddress,
        requestId: reqMeta.requestId,
      });
    }

    const refreshed = await this.authRepo.findSessionById(session.id);
    if (!refreshed) {
      throw new UnauthorizedException('Sesi tidak ditemukan.');
    }
    return mapSessionToAuthMeResponse(refreshed, false);
  }
}
