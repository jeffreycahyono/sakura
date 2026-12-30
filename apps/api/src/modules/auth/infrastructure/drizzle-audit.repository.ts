import { Inject, Injectable } from '@nestjs/common';
import {
  branches,
  impersonationAuditLogs,
  securityAuditLogs,
  users,
  withSystemAuthContext,
  type DbClient,
} from '@sakura/db';
import type {
  ImpersonationAuditLogDto,
  ImpersonationEndReason,
  ListImpersonationAuditQuery,
  ListSecurityAuditQuery,
  SecurityAuditLogDto,
} from '@sakura/shared';
import { and, desc, eq, sql, type SQL } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import type { LogSecurityEventInput } from '../../../common/auth/audit-logger.token';
import { DB_CLIENT } from '../../../common/database/database.module';
import type { AuditRepository } from '../domain/auth.repositories';

@Injectable()
export class DrizzleAuditRepository implements AuditRepository {
  constructor(@Inject(DB_CLIENT) private readonly dbClient: DbClient) {}

  async logSecurityEvent(input: LogSecurityEventInput): Promise<void> {
    await withSystemAuthContext(this.dbClient.db, async (tx) => {
      await tx.insert(securityAuditLogs).values({
        eventType: input.eventType,
        realUserId: input.realUserId,
        effectiveUserId: input.effectiveUserId,
        impersonationAuditLogId: input.impersonationAuditLogId ?? null,
        branchId: input.branchId ?? null,
        resourceType: input.resourceType ?? null,
        resourceId: input.resourceId ?? null,
        metadata: input.metadata ?? {},
        ipAddress: input.ipAddress ?? null,
        requestId: input.requestId ?? null,
      });
    });
  }

  async listImpersonationLogs(query: ListImpersonationAuditQuery): Promise<{
    data: ImpersonationAuditLogDto[];
    total: number;
  }> {
    return withSystemAuthContext(this.dbClient.db, async (tx) => {
      const impUser = alias(users, 'imp_user');
      const tgtUser = alias(users, 'tgt_user');
      const impBranch = alias(branches, 'imp_branch');
      const tgtBranch = alias(branches, 'tgt_branch');

      const conditions: SQL[] = [];
      if (query.impersonatorUserId) {
        conditions.push(eq(impersonationAuditLogs.impersonatorUserId, query.impersonatorUserId));
      }
      if (query.targetUserId) {
        conditions.push(eq(impersonationAuditLogs.targetUserId, query.targetUserId));
      }
      if (query.activeOnly) {
        conditions.push(sql`${impersonationAuditLogs.endedAt} IS NULL`);
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
      const offset = (query.page - 1) * query.pageSize;

      const [countRow] = await tx
        .select({ total: sql<number>`COUNT(*)::int` })
        .from(impersonationAuditLogs)
        .where(whereClause);

      const rows = await tx
        .select({
          id: impersonationAuditLogs.id,
          sessionId: impersonationAuditLogs.sessionId,
          impersonatorUserId: impersonationAuditLogs.impersonatorUserId,
          impersonatorName: impUser.fullName,
          impersonatorRole: impersonationAuditLogs.impersonatorRole,
          impersonatorBranchId: impersonationAuditLogs.impersonatorBranchId,
          impersonatorBranchCode: impBranch.code,
          targetUserId: impersonationAuditLogs.targetUserId,
          targetName: tgtUser.fullName,
          targetRole: impersonationAuditLogs.targetRole,
          targetBranchId: impersonationAuditLogs.targetBranchId,
          targetBranchCode: tgtBranch.code,
          reason: impersonationAuditLogs.reason,
          ipAddress: impersonationAuditLogs.ipAddress,
          userAgent: impersonationAuditLogs.userAgent,
          startedAt: impersonationAuditLogs.startedAt,
          expiresAt: impersonationAuditLogs.expiresAt,
          endedAt: impersonationAuditLogs.endedAt,
          endedReason: impersonationAuditLogs.endedReason,
        })
        .from(impersonationAuditLogs)
        .leftJoin(impUser, eq(impersonationAuditLogs.impersonatorUserId, impUser.id))
        .leftJoin(tgtUser, eq(impersonationAuditLogs.targetUserId, tgtUser.id))
        .leftJoin(impBranch, eq(impersonationAuditLogs.impersonatorBranchId, impBranch.id))
        .leftJoin(tgtBranch, eq(impersonationAuditLogs.targetBranchId, tgtBranch.id))
        .where(whereClause)
        .orderBy(desc(impersonationAuditLogs.startedAt))
        .limit(query.pageSize)
        .offset(offset);

      return {
        data: rows.map((row) => ({
          id: row.id,
          sessionId: row.sessionId,
          impersonatorUserId: row.impersonatorUserId,
          impersonatorName: row.impersonatorName ?? null,
          impersonatorRole: row.impersonatorRole,
          impersonatorBranchId: row.impersonatorBranchId,
          impersonatorBranchCode: row.impersonatorBranchCode ?? null,
          targetUserId: row.targetUserId,
          targetName: row.targetName ?? null,
          targetRole: row.targetRole,
          targetBranchId: row.targetBranchId,
          targetBranchCode: row.targetBranchCode ?? null,
          reason: row.reason,
          ipAddress: row.ipAddress,
          userAgent: row.userAgent,
          startedAt: row.startedAt.toISOString(),
          expiresAt: row.expiresAt.toISOString(),
          endedAt: row.endedAt ? row.endedAt.toISOString() : null,
          endedReason: (row.endedReason as ImpersonationEndReason | null) ?? null,
        })),
        total: Number(countRow?.total ?? 0),
      };
    });
  }

  async listSecurityLogs(query: ListSecurityAuditQuery): Promise<{
    data: SecurityAuditLogDto[];
    total: number;
  }> {
    return withSystemAuthContext(this.dbClient.db, async (tx) => {
      const realUser = alias(users, 'sec_real_user');
      const effUser = alias(users, 'sec_eff_user');

      const conditions: SQL[] = [];
      if (query.eventType) {
        conditions.push(eq(securityAuditLogs.eventType, query.eventType));
      }
      if (query.realUserId) {
        conditions.push(eq(securityAuditLogs.realUserId, query.realUserId));
      }
      if (query.effectiveUserId) {
        conditions.push(eq(securityAuditLogs.effectiveUserId, query.effectiveUserId));
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
      const offset = (query.page - 1) * query.pageSize;

      const [countRow] = await tx
        .select({ total: sql<number>`COUNT(*)::int` })
        .from(securityAuditLogs)
        .where(whereClause);

      const rows = await tx
        .select({
          id: securityAuditLogs.id,
          eventType: securityAuditLogs.eventType,
          realUserId: securityAuditLogs.realUserId,
          realUserName: realUser.fullName,
          effectiveUserId: securityAuditLogs.effectiveUserId,
          effectiveUserName: effUser.fullName,
          impersonationAuditLogId: securityAuditLogs.impersonationAuditLogId,
          branchId: securityAuditLogs.branchId,
          branchCode: branches.code,
          resourceType: securityAuditLogs.resourceType,
          resourceId: securityAuditLogs.resourceId,
          metadata: securityAuditLogs.metadata,
          ipAddress: securityAuditLogs.ipAddress,
          requestId: securityAuditLogs.requestId,
          createdAt: securityAuditLogs.createdAt,
        })
        .from(securityAuditLogs)
        .leftJoin(realUser, eq(securityAuditLogs.realUserId, realUser.id))
        .leftJoin(effUser, eq(securityAuditLogs.effectiveUserId, effUser.id))
        .leftJoin(branches, eq(securityAuditLogs.branchId, branches.id))
        .where(whereClause)
        .orderBy(desc(securityAuditLogs.createdAt))
        .limit(query.pageSize)
        .offset(offset);

      return {
        data: rows.map((row) => ({
          id: row.id,
          eventType: row.eventType,
          realUserId: row.realUserId,
          realUserName: row.realUserName ?? null,
          effectiveUserId: row.effectiveUserId,
          effectiveUserName: row.effectiveUserName ?? null,
          impersonationAuditLogId: row.impersonationAuditLogId,
          branchId: row.branchId,
          branchCode: row.branchCode ?? null,
          resourceType: row.resourceType,
          resourceId: row.resourceId,
          metadata: row.metadata ?? {},
          ipAddress: row.ipAddress,
          requestId: row.requestId,
          createdAt: row.createdAt.toISOString(),
        })),
        total: Number(countRow?.total ?? 0),
      };
    });
  }
}
