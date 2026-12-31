import { Inject, Injectable } from '@nestjs/common';
import {
  authAccounts,
  authSessions,
  branches,
  impersonationAuditLogs,
  parentMembers,
  users,
  withSystemAuthContext,
  type DbClient,
} from '@sakura/db';
import type {
  AuthUserSummary,
  ImpersonationEndReason,
  ListImpersonationTargetsQuery,
  UserRole,
} from '@sakura/shared';
import { and, asc, eq, ilike, inArray, ne, or, sql, type SQL } from 'drizzle-orm';
import { DB_CLIENT } from '../../../common/database/database.module';
import type {
  AuthRepository,
  AuthSessionWithUsers,
  CreateSessionInput,
  StartImpersonationPersistenceInput,
} from '../domain/auth.repositories';

const userSummarySelection = {
  id: users.id,
  role: users.role,
  branchId: users.branchId,
  branchCode: branches.code,
  branchName: branches.name,
  email: users.email,
  phoneWhatsapp: users.phoneWhatsapp,
  fullName: users.fullName,
  nickname: users.nickname,
  image: users.image,
  isActive: users.isActive,
};

@Injectable()
export class DrizzleAuthRepository implements AuthRepository {
  constructor(@Inject(DB_CLIENT) private readonly dbClient: DbClient) {}

  async findUserSummaryById(userId: string): Promise<AuthUserSummary | null> {
    return withSystemAuthContext(this.dbClient.db, async (tx) => {
      const [row] = await tx
        .select(userSummarySelection)
        .from(users)
        .leftJoin(branches, eq(users.branchId, branches.id))
        .where(eq(users.id, userId))
        .limit(1);
      return row ?? null;
    });
  }

  async findUserByEmail(
    email: string,
  ): Promise<(AuthUserSummary & { passwordHash: string | null }) | null> {
    return withSystemAuthContext(this.dbClient.db, async (tx) => {
      const [row] = await tx
        .select({
          ...userSummarySelection,
          passwordHash: authAccounts.password,
        })
        .from(users)
        .leftJoin(branches, eq(users.branchId, branches.id))
        .leftJoin(
          authAccounts,
          and(eq(authAccounts.userId, users.id), eq(authAccounts.providerId, 'credential')),
        )
        .where(sql`LOWER(${users.email}) = LOWER(${email})`)
        .limit(1);
      return row ?? null;
    });
  }

  async findActiveParentByPhone(phoneWhatsapp: string): Promise<AuthUserSummary | null> {
    return withSystemAuthContext(this.dbClient.db, async (tx) => {
      const [row] = await tx
        .select(userSummarySelection)
        .from(users)
        .leftJoin(branches, eq(users.branchId, branches.id))
        .where(
          and(
            eq(users.phoneWhatsapp, phoneWhatsapp),
            eq(users.role, 'PARENT'),
            eq(users.isActive, true),
          ),
        )
        .limit(1);

      if (!row) return null;
      if (row.branchId && row.branchCode) return row;

      // Fallback: resolve parent household branch via parent_members when users.branch_id is null
      const [pm] = await tx
        .select({
          branchId: parentMembers.branchId,
          branchCode: branches.code,
          branchName: branches.name,
        })
        .from(parentMembers)
        .innerJoin(branches, eq(parentMembers.branchId, branches.id))
        .where(eq(parentMembers.userId, row.id))
        .limit(1);

      if (!pm) return row;
      return {
        ...row,
        branchId: row.branchId ?? pm.branchId,
        branchCode: row.branchCode ?? pm.branchCode,
        branchName: row.branchName ?? pm.branchName,
      };
    });
  }

  async findCredentialPasswordHash(userId: string): Promise<string | null> {
    return withSystemAuthContext(this.dbClient.db, async (tx) => {
      const [row] = await tx
        .select({ password: authAccounts.password })
        .from(authAccounts)
        .where(and(eq(authAccounts.userId, userId), eq(authAccounts.providerId, 'credential')))
        .limit(1);
      return row?.password ?? null;
    });
  }

  async upsertCredentialPassword(userId: string, passwordHash: string): Promise<void> {
    await withSystemAuthContext(this.dbClient.db, async (tx) => {
      const now = new Date();
      await tx
        .insert(authAccounts)
        .values({
          id: `cred-${userId}`,
          userId,
          accountId: userId,
          providerId: 'credential',
          password: passwordHash,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [authAccounts.providerId, authAccounts.accountId],
          set: { password: passwordHash, updatedAt: now },
        });

      await tx
        .update(users)
        .set({ passwordChangedAt: now, updatedAt: now })
        .where(eq(users.id, userId));
    });
  }

  async touchLastLogin(userId: string, at: Date): Promise<void> {
    await withSystemAuthContext(this.dbClient.db, async (tx) => {
      await tx
        .update(users)
        .set({ lastLoginAt: at, updatedAt: at })
        .where(eq(users.id, userId));
    });
  }

  async createSession(input: CreateSessionInput): Promise<void> {
    await withSystemAuthContext(this.dbClient.db, async (tx) => {
      await tx.insert(authSessions).values({
        id: input.id,
        token: input.token,
        userId: input.userId,
        expiresAt: input.expiresAt,
        ipAddress: input.ipAddress,
        userAgent: input.userAgent,
      });
    });
  }

  private async loadSessionWithUsers(
    whereClause: SQL,
  ): Promise<AuthSessionWithUsers | null> {
    return withSystemAuthContext(this.dbClient.db, async (tx) => {
      const [session] = await tx
        .select()
        .from(authSessions)
        .where(whereClause)
        .limit(1);

      if (!session) return null;

      const [realUser] = await tx
        .select(userSummarySelection)
        .from(users)
        .leftJoin(branches, eq(users.branchId, branches.id))
        .where(eq(users.id, session.userId))
        .limit(1);

      if (!realUser) return null;

      let impersonatedUser: AuthUserSummary | null = null;
      if (session.impersonatedUserId) {
        const [target] = await tx
          .select(userSummarySelection)
          .from(users)
          .leftJoin(branches, eq(users.branchId, branches.id))
          .where(eq(users.id, session.impersonatedUserId))
          .limit(1);
        impersonatedUser = target ?? null;
      }

      let activeAuditLog: AuthSessionWithUsers['activeAuditLog'] = null;
      if (session.impersonationAuditLogId) {
        const [auditRow] = await tx
          .select({
            id: impersonationAuditLogs.id,
            startedAt: impersonationAuditLogs.startedAt,
            expiresAt: impersonationAuditLogs.expiresAt,
            reason: impersonationAuditLogs.reason,
          })
          .from(impersonationAuditLogs)
          .where(eq(impersonationAuditLogs.id, session.impersonationAuditLogId))
          .limit(1);
        activeAuditLog = auditRow ?? null;
      }

      return {
        id: session.id,
        token: session.token,
        userId: session.userId,
        expiresAt: session.expiresAt,
        impersonatedUserId: session.impersonatedUserId,
        impersonationAuditLogId: session.impersonationAuditLogId,
        impersonationExpiresAt: session.impersonationExpiresAt,
        realUser,
        impersonatedUser,
        activeAuditLog,
      };
    });
  }

  async findSessionByToken(token: string): Promise<AuthSessionWithUsers | null> {
    return this.loadSessionWithUsers(eq(authSessions.token, token));
  }

  async findSessionById(sessionId: string): Promise<AuthSessionWithUsers | null> {
    return this.loadSessionWithUsers(eq(authSessions.id, sessionId));
  }

  async deleteSessionById(sessionId: string): Promise<void> {
    await withSystemAuthContext(this.dbClient.db, async (tx) => {
      await tx.delete(authSessions).where(eq(authSessions.id, sessionId));
    });
  }

  async startImpersonation(
    input: StartImpersonationPersistenceInput,
  ): Promise<{ auditLogId: string; startedAt: Date }> {
    return withSystemAuthContext(this.dbClient.db, async (tx) => {
      const now = new Date();

      if (input.previousAuditLogId) {
        await tx
          .update(impersonationAuditLogs)
          .set({ endedAt: now, endedReason: 'SWITCHED_TARGET' })
          .where(
            and(
              eq(impersonationAuditLogs.id, input.previousAuditLogId),
              sql`${impersonationAuditLogs.endedAt} IS NULL`,
            ),
          );
      }

      const [auditRow] = await tx
        .insert(impersonationAuditLogs)
        .values({
          sessionId: input.sessionId,
          impersonatorUserId: input.impersonatorUserId,
          impersonatorRole: input.impersonatorRole,
          impersonatorBranchId: input.impersonatorBranchId,
          targetUserId: input.targetUserId,
          targetRole: input.targetRole,
          targetBranchId: input.targetBranchId,
          reason: input.reason,
          ipAddress: input.ipAddress,
          userAgent: input.userAgent,
          startedAt: now,
          expiresAt: input.expiresAt,
        })
        .returning({
          id: impersonationAuditLogs.id,
          startedAt: impersonationAuditLogs.startedAt,
        });

      if (!auditRow) {
        throw new Error('Failed to create impersonation audit log entry.');
      }

      await tx
        .update(authSessions)
        .set({
          impersonatedUserId: input.targetUserId,
          impersonationAuditLogId: auditRow.id,
          impersonationExpiresAt: input.expiresAt,
          updatedAt: now,
        })
        .where(eq(authSessions.id, input.sessionId));

      return { auditLogId: auditRow.id, startedAt: auditRow.startedAt };
    });
  }

  async clearImpersonation(
    sessionId: string,
    auditLogId: string | null,
    endedReason: ImpersonationEndReason,
  ): Promise<void> {
    await withSystemAuthContext(this.dbClient.db, async (tx) => {
      const now = new Date();

      await tx
        .update(authSessions)
        .set({
          impersonatedUserId: null,
          impersonationAuditLogId: null,
          impersonationExpiresAt: null,
          updatedAt: now,
        })
        .where(eq(authSessions.id, sessionId));

      if (auditLogId) {
        await tx
          .update(impersonationAuditLogs)
          .set({ endedAt: now, endedReason })
          .where(
            and(
              eq(impersonationAuditLogs.id, auditLogId),
              sql`${impersonationAuditLogs.endedAt} IS NULL`,
            ),
          );
      }
    });
  }

  async listImpersonationTargets(params: {
    realUserId: string;
    allowedRoles: readonly UserRole[];
    forcedBranchId: string | null;
    query: ListImpersonationTargetsQuery;
  }): Promise<{ data: AuthUserSummary[]; total: number }> {
    if (params.allowedRoles.length === 0) {
      return { data: [], total: 0 };
    }

    return withSystemAuthContext(this.dbClient.db, async (tx) => {
      const conditions: SQL[] = [
        eq(users.isActive, true),
        ne(users.id, params.realUserId),
        inArray(users.role, [...params.allowedRoles]),
      ];

      if (params.query.role !== undefined) {
        if (!params.allowedRoles.includes(params.query.role)) {
          return { data: [], total: 0 };
        }
        conditions.push(eq(users.role, params.query.role));
      }

      if (params.forcedBranchId !== null) {
        conditions.push(eq(users.branchId, params.forcedBranchId));
      } else if (params.query.branchId !== undefined) {
        conditions.push(eq(users.branchId, params.query.branchId));
      }

      if (params.query.search && params.query.search.trim().length > 0) {
        const pattern = `%${params.query.search.trim()}%`;
        conditions.push(
          or(
            ilike(users.fullName, pattern),
            ilike(users.nickname, pattern),
            ilike(users.email, pattern),
            ilike(users.phoneWhatsapp, pattern),
          )!,
        );
      }

      const whereClause = and(...conditions);
      const offset = (params.query.page - 1) * params.query.pageSize;

      const [countRow] = await tx
        .select({ total: sql<number>`COUNT(*)::int` })
        .from(users)
        .where(whereClause);

      const rows = await tx
        .select(userSummarySelection)
        .from(users)
        .leftJoin(branches, eq(users.branchId, branches.id))
        .where(whereClause)
        .orderBy(asc(users.role), asc(users.fullName))
        .limit(params.query.pageSize)
        .offset(offset);

      return {
        data: rows,
        total: Number(countRow?.total ?? 0),
      };
    });
  }
}
