import { Inject, Injectable } from '@nestjs/common';
import {
  branches,
  parentMembers,
  parents,
  students,
  users,
  whatsappConversations,
  whatsappMessages,
  whatsappSessions,
  whatsappTemplates,
  withRlsContext,
  withSystemAuthContext,
  type DbClient,
  type SakuraTx,
} from '@sakura/db';
import type {
  ListWhatsappConversationsQuery,
  ListWhatsappMessagesQuery,
  ListWhatsappTemplatesQuery,
  WaDeliveryStatus,
  WaSessionStatus,
  WhatsappMatchedChildSummary,
} from '@sakura/shared';
import { and, asc, desc, eq, ilike, inArray, isNull, or, sql, type SQL } from 'drizzle-orm';
import type { ActorContext } from '../../../common/auth/actor-context';
import { DB_CLIENT } from '../../../common/database/database.module';
import {
  WhatsappConversationNotFoundError,
  WhatsappTemplateCodeExistsError,
  WhatsappTemplateNotFoundError,
} from '../domain/whatsapp.errors';
import type {
  BranchSummaryForWa,
  CreateWhatsappTemplateRecordInput,
  InsertMessageInput,
  MatchedParentInfo,
  UpdateWhatsappTemplateRecordInput,
  UpsertConversationInput,
  UpsertWhatsappSessionInput,
  WhatsappConversationDetailRecord,
  WhatsappConversationRecord,
  WhatsappMessageRecord,
  WhatsappRepository,
  WhatsappSessionRecord,
  WhatsappTemplateRecord,
} from '../domain/whatsapp.repositories';

function isUniqueViolation(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const candidate = err as { code?: string; cause?: { code?: string } };
  return candidate.code === '23505' || candidate.cause?.code === '23505';
}

async function fetchChildrenSummaries(
  tx: SakuraTx,
  parentId: string,
): Promise<WhatsappMatchedChildSummary[]> {
  const rows = await tx
    .select({
      id: students.id,
      fullName: students.fullName,
      nickname: students.nickname,
      schoolLevel: students.schoolLevel,
      status: students.status,
    })
    .from(students)
    .where(and(eq(students.parentId, parentId), isNull(students.deletedAt)))
    .orderBy(asc(students.fullName));
  return rows;
}

@Injectable()
export class DrizzleWhatsappRepository implements WhatsappRepository {
  constructor(@Inject(DB_CLIENT) private readonly dbClient: DbClient) {}

  async listAccessibleBranches(actor: ActorContext): Promise<BranchSummaryForWa[]> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const conditions: SQL[] = [eq(branches.isActive, true)];
      if (actor.role === 'BRANCH_ADMIN' && actor.branchId) {
        conditions.push(eq(branches.id, actor.branchId));
      }
      return tx
        .select({
          id: branches.id,
          code: branches.code,
          name: branches.name,
          phoneWhatsapp: branches.phoneWhatsapp,
        })
        .from(branches)
        .where(and(...conditions))
        .orderBy(asc(branches.code));
    });
  }

  private sessionSelect() {
    return {
      id: whatsappSessions.id,
      branchId: whatsappSessions.branchId,
      branchCode: branches.code,
      branchName: branches.name,
      sessionName: whatsappSessions.sessionName,
      engine: whatsappSessions.engine,
      status: whatsappSessions.status,
      connectedPhone: whatsappSessions.connectedPhone,
      connectedPushName: whatsappSessions.connectedPushName,
      webhookConfigured: whatsappSessions.webhookConfigured,
      lastConnectedAt: whatsappSessions.lastConnectedAt,
      lastDisconnectedAt: whatsappSessions.lastDisconnectedAt,
      lastError: whatsappSessions.lastError,
      updatedAt: whatsappSessions.updatedAt,
    };
  }

  async listSessions(actor: ActorContext): Promise<WhatsappSessionRecord[]> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      return tx
        .select(this.sessionSelect())
        .from(whatsappSessions)
        .innerJoin(branches, eq(whatsappSessions.branchId, branches.id))
        .orderBy(asc(branches.code));
    });
  }

  async findSessionByBranchId(
    actor: ActorContext,
    branchId: string,
  ): Promise<WhatsappSessionRecord | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select(this.sessionSelect())
        .from(whatsappSessions)
        .innerJoin(branches, eq(whatsappSessions.branchId, branches.id))
        .where(eq(whatsappSessions.branchId, branchId))
        .limit(1);
      return row ?? null;
    });
  }

  async upsertSession(
    actor: ActorContext,
    input: UpsertWhatsappSessionInput,
  ): Promise<WhatsappSessionRecord> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const now = new Date();
      await tx
        .insert(whatsappSessions)
        .values({
          branchId: input.branchId,
          sessionName: input.sessionName,
          engine: input.engine,
          status: input.status,
          connectedPhone: input.connectedPhone ?? null,
          connectedPushName: input.connectedPushName ?? null,
          webhookConfigured: input.webhookConfigured,
          lastConnectedAt: input.lastConnectedAt ?? null,
          lastDisconnectedAt: input.lastDisconnectedAt ?? null,
          lastError: input.lastError ?? null,
          createdByUserId: input.actorUserId ?? null,
          updatedByUserId: input.actorUserId ?? null,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: whatsappSessions.branchId,
          set: {
            sessionName: input.sessionName,
            engine: input.engine,
            status: input.status,
            ...(input.connectedPhone !== undefined ? { connectedPhone: input.connectedPhone } : {}),
            ...(input.connectedPushName !== undefined
              ? { connectedPushName: input.connectedPushName }
              : {}),
            webhookConfigured: input.webhookConfigured,
            ...(input.lastConnectedAt !== undefined
              ? { lastConnectedAt: input.lastConnectedAt }
              : {}),
            ...(input.lastDisconnectedAt !== undefined
              ? { lastDisconnectedAt: input.lastDisconnectedAt }
              : {}),
            ...(input.lastError !== undefined ? { lastError: input.lastError } : {}),
            updatedByUserId: input.actorUserId ?? null,
            updatedAt: now,
          },
        });

      const [row] = await tx
        .select(this.sessionSelect())
        .from(whatsappSessions)
        .innerJoin(branches, eq(whatsappSessions.branchId, branches.id))
        .where(eq(whatsappSessions.branchId, input.branchId))
        .limit(1);

      return row!;
    });
  }

  async findSessionByNameSystem(sessionName: string): Promise<WhatsappSessionRecord | null> {
    return withSystemAuthContext(this.dbClient.db, async (tx) => {
      const [row] = await tx
        .select(this.sessionSelect())
        .from(whatsappSessions)
        .innerJoin(branches, eq(whatsappSessions.branchId, branches.id))
        .where(eq(whatsappSessions.sessionName, sessionName))
        .limit(1);
      return row ?? null;
    });
  }

  async findSessionByBranchIdSystem(branchId: string): Promise<WhatsappSessionRecord | null> {
    return withSystemAuthContext(this.dbClient.db, async (tx) => {
      const [row] = await tx
        .select(this.sessionSelect())
        .from(whatsappSessions)
        .innerJoin(branches, eq(whatsappSessions.branchId, branches.id))
        .where(eq(whatsappSessions.branchId, branchId))
        .limit(1);
      return row ?? null;
    });
  }

  async updateSessionStatusSystem(params: {
    sessionId: string;
    status: WaSessionStatus;
    connectedPhone?: string | null;
    connectedPushName?: string | null;
    lastConnectedAt?: Date | null;
    lastDisconnectedAt?: Date | null;
    lastError?: string | null;
  }): Promise<WhatsappSessionRecord> {
    return withSystemAuthContext(this.dbClient.db, async (tx) => {
      await tx
        .update(whatsappSessions)
        .set({
          status: params.status,
          ...(params.connectedPhone !== undefined ? { connectedPhone: params.connectedPhone } : {}),
          ...(params.connectedPushName !== undefined
            ? { connectedPushName: params.connectedPushName }
            : {}),
          ...(params.lastConnectedAt !== undefined
            ? { lastConnectedAt: params.lastConnectedAt }
            : {}),
          ...(params.lastDisconnectedAt !== undefined
            ? { lastDisconnectedAt: params.lastDisconnectedAt }
            : {}),
          ...(params.lastError !== undefined ? { lastError: params.lastError } : {}),
          updatedAt: new Date(),
        })
        .where(eq(whatsappSessions.id, params.sessionId));

      const [row] = await tx
        .select(this.sessionSelect())
        .from(whatsappSessions)
        .innerJoin(branches, eq(whatsappSessions.branchId, branches.id))
        .where(eq(whatsappSessions.id, params.sessionId))
        .limit(1);

      return row!;
    });
  }

  // === Templates ===

  private templateSelect() {
    return {
      id: whatsappTemplates.id,
      branchId: whatsappTemplates.branchId,
      branchCode: branches.code,
      code: whatsappTemplates.code,
      name: whatsappTemplates.name,
      category: whatsappTemplates.category,
      language: whatsappTemplates.language,
      body: whatsappTemplates.body,
      variables: whatsappTemplates.variables,
      isSystem: whatsappTemplates.isSystem,
      isActive: whatsappTemplates.isActive,
      createdAt: whatsappTemplates.createdAt,
      updatedAt: whatsappTemplates.updatedAt,
    };
  }

  async listTemplates(
    actor: ActorContext,
    query: ListWhatsappTemplatesQuery,
  ): Promise<WhatsappTemplateRecord[]> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const conditions: SQL[] = [];
      if (query.branchId) {
        conditions.push(
          or(isNull(whatsappTemplates.branchId), eq(whatsappTemplates.branchId, query.branchId))!,
        );
      }
      if (query.category) {
        conditions.push(eq(whatsappTemplates.category, query.category));
      }
      if (query.language) {
        conditions.push(eq(whatsappTemplates.language, query.language));
      }
      if (query.activeOnly) {
        conditions.push(eq(whatsappTemplates.isActive, true));
      }
      return tx
        .select(this.templateSelect())
        .from(whatsappTemplates)
        .leftJoin(branches, eq(whatsappTemplates.branchId, branches.id))
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(whatsappTemplates.isSystem), asc(whatsappTemplates.category), asc(whatsappTemplates.name));
    });
  }

  async findTemplateById(
    actor: ActorContext,
    id: string,
  ): Promise<WhatsappTemplateRecord | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select(this.templateSelect())
        .from(whatsappTemplates)
        .leftJoin(branches, eq(whatsappTemplates.branchId, branches.id))
        .where(eq(whatsappTemplates.id, id))
        .limit(1);
      return row ?? null;
    });
  }

  async findTemplateByCodeSystem(
    code: string,
    branchId?: string | null,
  ): Promise<WhatsappTemplateRecord | null> {
    return withSystemAuthContext(this.dbClient.db, async (tx) => {
      if (branchId) {
        const [branchRow] = await tx
          .select(this.templateSelect())
          .from(whatsappTemplates)
          .leftJoin(branches, eq(whatsappTemplates.branchId, branches.id))
          .where(
            and(
              eq(whatsappTemplates.code, code),
              eq(whatsappTemplates.branchId, branchId),
              eq(whatsappTemplates.isActive, true),
            ),
          )
          .limit(1);
        if (branchRow) return branchRow;
      }

      const [globalRow] = await tx
        .select(this.templateSelect())
        .from(whatsappTemplates)
        .leftJoin(branches, eq(whatsappTemplates.branchId, branches.id))
        .where(
          and(
            eq(whatsappTemplates.code, code),
            isNull(whatsappTemplates.branchId),
            eq(whatsappTemplates.isActive, true),
          ),
        )
        .limit(1);
      return globalRow ?? null;
    });
  }

  async countSystemTemplates(
    actor: ActorContext,
  ): Promise<{ hasInvite: boolean; hasOtp: boolean }> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const rows = await tx
        .select({ code: whatsappTemplates.code })
        .from(whatsappTemplates)
        .where(
          and(
            eq(whatsappTemplates.isActive, true),
            inArray(whatsappTemplates.code, ['PARENT_PORTAL_INVITE', 'WA_OTP_LOGIN']),
          ),
        );
      const codes = new Set(rows.map((r) => r.code));
      return {
        hasInvite: codes.has('PARENT_PORTAL_INVITE'),
        hasOtp: codes.has('WA_OTP_LOGIN'),
      };
    });
  }

  async createTemplate(
    actor: ActorContext,
    input: CreateWhatsappTemplateRecordInput,
  ): Promise<WhatsappTemplateRecord> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      let insertedId: string;
      try {
        const [inserted] = await tx
          .insert(whatsappTemplates)
          .values({
            branchId: input.branchId,
            code: input.code,
            name: input.name,
            category: input.category,
            language: input.language,
            body: input.body,
            variables: input.variables,
            isSystem: false,
            isActive: input.isActive,
            createdByUserId: input.createdByUserId,
            updatedByUserId: input.createdByUserId,
          })
          .returning({ id: whatsappTemplates.id });
        insertedId = inserted!.id;
      } catch (err) {
        if (isUniqueViolation(err)) {
          throw new WhatsappTemplateCodeExistsError(input.code);
        }
        throw err;
      }

      const [row] = await tx
        .select(this.templateSelect())
        .from(whatsappTemplates)
        .leftJoin(branches, eq(whatsappTemplates.branchId, branches.id))
        .where(eq(whatsappTemplates.id, insertedId))
        .limit(1);
      return row!;
    });
  }

  async updateTemplate(
    actor: ActorContext,
    id: string,
    input: UpdateWhatsappTemplateRecordInput,
  ): Promise<WhatsappTemplateRecord> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [updated] = await tx
        .update(whatsappTemplates)
        .set({
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.category !== undefined ? { category: input.category } : {}),
          ...(input.language !== undefined ? { language: input.language } : {}),
          ...(input.body !== undefined ? { body: input.body } : {}),
          ...(input.variables !== undefined ? { variables: input.variables } : {}),
          ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
          updatedByUserId: input.updatedByUserId,
          updatedAt: new Date(),
        })
        .where(eq(whatsappTemplates.id, id))
        .returning({ id: whatsappTemplates.id });

      if (!updated) {
        throw new WhatsappTemplateNotFoundError(id);
      }

      const [row] = await tx
        .select(this.templateSelect())
        .from(whatsappTemplates)
        .leftJoin(branches, eq(whatsappTemplates.branchId, branches.id))
        .where(eq(whatsappTemplates.id, id))
        .limit(1);
      return row!;
    });
  }

  async deleteTemplate(actor: ActorContext, id: string): Promise<void> {
    await withRlsContext(this.dbClient.db, actor, async (tx) => {
      await tx.delete(whatsappTemplates).where(eq(whatsappTemplates.id, id));
    });
  }

  // === Parent Matching ===

  private async hydrateParentInfo(
    tx: SakuraTx,
    row: {
      userId: string;
      userFullName: string;
      phoneWhatsapp: string | null;
      parentId: string;
      familyLabel: string | null;
      branchId: string;
      branchCode: string;
      branchName: string;
      branchPhoneWhatsapp: string | null;
      receiveWaNotifications: boolean;
    },
  ): Promise<MatchedParentInfo | null> {
    if (!row.phoneWhatsapp) return null;
    const children = await fetchChildrenSummaries(tx, row.parentId);
    return {
      userId: row.userId,
      userFullName: row.userFullName,
      phoneWhatsapp: row.phoneWhatsapp,
      parentId: row.parentId,
      parentDisplayName: row.familyLabel ?? row.userFullName,
      branchId: row.branchId,
      branchCode: row.branchCode,
      branchName: row.branchName,
      branchPhoneWhatsapp: row.branchPhoneWhatsapp,
      receiveWaNotifications: row.receiveWaNotifications,
      children,
    };
  }

  async findParentMemberById(
    actor: ActorContext,
    parentMemberId: string,
  ): Promise<MatchedParentInfo | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select({
          userId: users.id,
          userFullName: users.fullName,
          phoneWhatsapp: users.phoneWhatsapp,
          parentId: parents.id,
          familyLabel: parents.familyLabel,
          branchId: parents.branchId,
          branchCode: branches.code,
          branchName: branches.name,
          branchPhoneWhatsapp: branches.phoneWhatsapp,
          receiveWaNotifications: parentMembers.receiveWaNotifications,
        })
        .from(parentMembers)
        .innerJoin(users, eq(parentMembers.userId, users.id))
        .innerJoin(parents, eq(parentMembers.parentId, parents.id))
        .innerJoin(branches, eq(parents.branchId, branches.id))
        .where(eq(parentMembers.id, parentMemberId))
        .limit(1);
      return row ? this.hydrateParentInfo(tx, row) : null;
    });
  }

  async findParentById(actor: ActorContext, parentId: string): Promise<MatchedParentInfo | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select({
          userId: users.id,
          userFullName: users.fullName,
          phoneWhatsapp: users.phoneWhatsapp,
          parentId: parents.id,
          familyLabel: parents.familyLabel,
          branchId: parents.branchId,
          branchCode: branches.code,
          branchName: branches.name,
          branchPhoneWhatsapp: branches.phoneWhatsapp,
          receiveWaNotifications: parentMembers.receiveWaNotifications,
        })
        .from(parents)
        .innerJoin(parentMembers, eq(parentMembers.parentId, parents.id))
        .innerJoin(users, eq(parentMembers.userId, users.id))
        .innerJoin(branches, eq(parents.branchId, branches.id))
        .where(eq(parents.id, parentId))
        .orderBy(desc(parentMembers.isPrimaryContact), asc(parentMembers.createdAt))
        .limit(1);
      return row ? this.hydrateParentInfo(tx, row) : null;
    });
  }

  async matchParentByPhoneSystem(
    phoneE164: string,
    preferredBranchId?: string | null,
  ): Promise<MatchedParentInfo | null> {
    return withSystemAuthContext(this.dbClient.db, async (tx) => {
      const rows = await tx
        .select({
          userId: users.id,
          userFullName: users.fullName,
          phoneWhatsapp: users.phoneWhatsapp,
          parentId: parents.id,
          familyLabel: parents.familyLabel,
          branchId: parents.branchId,
          branchCode: branches.code,
          branchName: branches.name,
          branchPhoneWhatsapp: branches.phoneWhatsapp,
          receiveWaNotifications: parentMembers.receiveWaNotifications,
        })
        .from(users)
        .innerJoin(parentMembers, eq(parentMembers.userId, users.id))
        .innerJoin(parents, eq(parentMembers.parentId, parents.id))
        .innerJoin(branches, eq(parents.branchId, branches.id))
        .where(
          and(
            eq(users.role, 'PARENT'),
            eq(users.phoneWhatsapp, phoneE164),
          ),
        )
        .orderBy(desc(parentMembers.isPrimaryContact), asc(parentMembers.createdAt));

      if (rows.length === 0) return null;
      const preferred =
        (preferredBranchId ? rows.find((r) => r.branchId === preferredBranchId) : undefined) ??
        rows[0]!;
      return this.hydrateParentInfo(tx, preferred);
    });
  }

  async listBranchAlertRecipientIdsSystem(branchId: string): Promise<string[]> {
    return withSystemAuthContext(this.dbClient.db, async (tx) => {
      const rows = await tx
        .select({ id: users.id })
        .from(users)
        .where(
          and(
            eq(users.isActive, true),
            or(
              inArray(users.role, ['SUPER_ADMIN', 'OWNER']),
              and(eq(users.role, 'BRANCH_ADMIN'), eq(users.branchId, branchId)),
            )!,
          ),
        );
      return Array.from(new Set(rows.map((r) => r.id)));
    });
  }

  // === Conversations & Messages ===

  private async fetchConversationRecord(
    tx: SakuraTx,
    conversationId: string,
  ): Promise<WhatsappConversationRecord | null> {
    const [row] = await tx
      .select({
        id: whatsappConversations.id,
        branchId: whatsappConversations.branchId,
        branchCode: branches.code,
        branchName: branches.name,
        sessionId: whatsappConversations.sessionId,
        remoteJid: whatsappConversations.remoteJid,
        remoteLid: whatsappConversations.remoteLid,
        contactPhone: whatsappConversations.contactPhone,
        contactPushName: whatsappConversations.contactPushName,
        matchedUserId: whatsappConversations.matchedUserId,
        matchedUserName: users.fullName,
        matchedParentId: whatsappConversations.matchedParentId,
        familyLabel: parents.familyLabel,
        isRegisteredParent: whatsappConversations.isRegisteredParent,
        lastMessagePreview: whatsappConversations.lastMessagePreview,
        lastMessageDirection: whatsappConversations.lastMessageDirection,
        lastMessageAt: whatsappConversations.lastMessageAt,
        unreadCount: whatsappConversations.unreadCount,
        status: whatsappConversations.status,
        createdAt: whatsappConversations.createdAt,
        updatedAt: whatsappConversations.updatedAt,
      })
      .from(whatsappConversations)
      .innerJoin(branches, eq(whatsappConversations.branchId, branches.id))
      .leftJoin(users, eq(whatsappConversations.matchedUserId, users.id))
      .leftJoin(parents, eq(whatsappConversations.matchedParentId, parents.id))
      .where(eq(whatsappConversations.id, conversationId))
      .limit(1);

    if (!row) return null;

    let receiveWaNotifications: boolean | null = null;
    if (row.matchedParentId && row.matchedUserId) {
      const [pm] = await tx
        .select({ receiveWaNotifications: parentMembers.receiveWaNotifications })
        .from(parentMembers)
        .where(
          and(
            eq(parentMembers.parentId, row.matchedParentId),
            eq(parentMembers.userId, row.matchedUserId),
          ),
        )
        .limit(1);
      receiveWaNotifications = pm?.receiveWaNotifications ?? null;
    }

    return {
      id: row.id,
      branchId: row.branchId,
      branchCode: row.branchCode,
      branchName: row.branchName,
      sessionId: row.sessionId,
      remoteJid: row.remoteJid,
      remoteLid: row.remoteLid,
      contactPhone: row.contactPhone,
      contactPushName: row.contactPushName,
      matchedUserId: row.matchedUserId,
      matchedUserName: row.matchedUserName ?? null,
      matchedParentId: row.matchedParentId,
      matchedParentDisplayName: row.familyLabel ?? row.matchedUserName ?? null,
      isRegisteredParent: row.isRegisteredParent,
      receiveWaNotifications,
      lastMessagePreview: row.lastMessagePreview,
      lastMessageDirection: row.lastMessageDirection,
      lastMessageAt: row.lastMessageAt,
      unreadCount: row.unreadCount,
      status: row.status,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  async listConversations(
    actor: ActorContext,
    query: ListWhatsappConversationsQuery,
  ): Promise<{ data: WhatsappConversationRecord[]; total: number }> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const conditions: SQL[] = [];
      if (query.branchId) {
        conditions.push(eq(whatsappConversations.branchId, query.branchId));
      }
      if (query.filter === 'REGISTERED_PARENT') {
        conditions.push(eq(whatsappConversations.isRegisteredParent, true));
      } else if (query.filter === 'UNKNOWN') {
        conditions.push(eq(whatsappConversations.isRegisteredParent, false));
      } else if (query.filter === 'UNREAD') {
        conditions.push(sql`${whatsappConversations.unreadCount} > 0`);
      }

      if (query.search && query.search.trim().length > 0) {
        const pattern = `%${query.search.trim()}%`;
        conditions.push(
          or(
            ilike(whatsappConversations.contactPhone, pattern),
            ilike(whatsappConversations.contactPushName, pattern),
            ilike(users.fullName, pattern),
            ilike(parents.familyLabel, pattern),
            ilike(whatsappConversations.lastMessagePreview, pattern),
          )!,
        );
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
      const offset = (query.page - 1) * query.pageSize;

      const [countRow] = await tx
        .select({ total: sql<number>`COUNT(*)::int` })
        .from(whatsappConversations)
        .leftJoin(users, eq(whatsappConversations.matchedUserId, users.id))
        .leftJoin(parents, eq(whatsappConversations.matchedParentId, parents.id))
        .where(whereClause);

      const rows = await tx
        .select({
          id: whatsappConversations.id,
          branchId: whatsappConversations.branchId,
          branchCode: branches.code,
          branchName: branches.name,
          sessionId: whatsappConversations.sessionId,
          remoteJid: whatsappConversations.remoteJid,
          remoteLid: whatsappConversations.remoteLid,
          contactPhone: whatsappConversations.contactPhone,
          contactPushName: whatsappConversations.contactPushName,
          matchedUserId: whatsappConversations.matchedUserId,
          matchedUserName: users.fullName,
          matchedParentId: whatsappConversations.matchedParentId,
          familyLabel: parents.familyLabel,
          isRegisteredParent: whatsappConversations.isRegisteredParent,
          lastMessagePreview: whatsappConversations.lastMessagePreview,
          lastMessageDirection: whatsappConversations.lastMessageDirection,
          lastMessageAt: whatsappConversations.lastMessageAt,
          unreadCount: whatsappConversations.unreadCount,
          status: whatsappConversations.status,
          createdAt: whatsappConversations.createdAt,
          updatedAt: whatsappConversations.updatedAt,
        })
        .from(whatsappConversations)
        .innerJoin(branches, eq(whatsappConversations.branchId, branches.id))
        .leftJoin(users, eq(whatsappConversations.matchedUserId, users.id))
        .leftJoin(parents, eq(whatsappConversations.matchedParentId, parents.id))
        .where(whereClause)
        .orderBy(
          sql`${whatsappConversations.lastMessageAt} DESC NULLS LAST`,
          desc(whatsappConversations.updatedAt),
        )
        .limit(query.pageSize)
        .offset(offset);

      return {
        data: rows.map((row) => ({
          id: row.id,
          branchId: row.branchId,
          branchCode: row.branchCode,
          branchName: row.branchName,
          sessionId: row.sessionId,
          remoteJid: row.remoteJid,
          remoteLid: row.remoteLid,
          contactPhone: row.contactPhone,
          contactPushName: row.contactPushName,
          matchedUserId: row.matchedUserId,
          matchedUserName: row.matchedUserName ?? null,
          matchedParentId: row.matchedParentId,
          matchedParentDisplayName: row.familyLabel ?? row.matchedUserName ?? null,
          isRegisteredParent: row.isRegisteredParent,
          receiveWaNotifications: null,
          lastMessagePreview: row.lastMessagePreview,
          lastMessageDirection: row.lastMessageDirection,
          lastMessageAt: row.lastMessageAt,
          unreadCount: row.unreadCount,
          status: row.status,
          createdAt: row.createdAt,
          updatedAt: row.updatedAt,
        })),
        total: Number(countRow?.total ?? 0),
      };
    });
  }

  async findConversationById(
    actor: ActorContext,
    conversationId: string,
  ): Promise<WhatsappConversationDetailRecord | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const base = await this.fetchConversationRecord(tx, conversationId);
      if (!base) return null;
      const children = base.matchedParentId
        ? await fetchChildrenSummaries(tx, base.matchedParentId)
        : [];
      return { ...base, children };
    });
  }

  async findConversationByIdempotencyKey(
    actor: ActorContext,
    branchId: string,
    idempotencyKey: string,
  ): Promise<{ conversation: WhatsappConversationRecord; message: WhatsappMessageRecord } | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [msg] = await tx
        .select({
          id: whatsappMessages.id,
          branchId: whatsappMessages.branchId,
          conversationId: whatsappMessages.conversationId,
          sessionId: whatsappMessages.sessionId,
          wahaMessageId: whatsappMessages.wahaMessageId,
          direction: whatsappMessages.direction,
          messageKind: whatsappMessages.messageKind,
          templateId: whatsappMessages.templateId,
          templateCode: whatsappTemplates.code,
          body: whatsappMessages.body,
          hasMedia: whatsappMessages.hasMedia,
          mediaMimeType: whatsappMessages.mediaMimeType,
          mediaCaption: whatsappMessages.mediaCaption,
          deliveryStatus: whatsappMessages.deliveryStatus,
          ackLevel: whatsappMessages.ackLevel,
          errorMessage: whatsappMessages.errorMessage,
          sentByUserId: whatsappMessages.sentByUserId,
          sentByUserName: users.fullName,
          sentAt: whatsappMessages.sentAt,
          createdAt: whatsappMessages.createdAt,
        })
        .from(whatsappMessages)
        .leftJoin(whatsappTemplates, eq(whatsappMessages.templateId, whatsappTemplates.id))
        .leftJoin(users, eq(whatsappMessages.sentByUserId, users.id))
        .where(
          and(
            eq(whatsappMessages.branchId, branchId),
            eq(whatsappMessages.idempotencyKey, idempotencyKey),
          ),
        )
        .limit(1);
      if (!msg) return null;
      const conversation = await this.fetchConversationRecord(tx, msg.conversationId);
      if (!conversation) return null;
      return { conversation, message: msg };
    });
  }

  async listMessages(
    actor: ActorContext,
    conversationId: string,
    query: ListWhatsappMessagesQuery,
  ): Promise<{ data: WhatsappMessageRecord[]; total: number }> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const offset = (query.page - 1) * query.pageSize;
      const [countRow] = await tx
        .select({ total: sql<number>`COUNT(*)::int` })
        .from(whatsappMessages)
        .where(eq(whatsappMessages.conversationId, conversationId));

      const rows = await tx
        .select({
          id: whatsappMessages.id,
          branchId: whatsappMessages.branchId,
          conversationId: whatsappMessages.conversationId,
          sessionId: whatsappMessages.sessionId,
          wahaMessageId: whatsappMessages.wahaMessageId,
          direction: whatsappMessages.direction,
          messageKind: whatsappMessages.messageKind,
          templateId: whatsappMessages.templateId,
          templateCode: whatsappTemplates.code,
          body: whatsappMessages.body,
          hasMedia: whatsappMessages.hasMedia,
          mediaMimeType: whatsappMessages.mediaMimeType,
          mediaCaption: whatsappMessages.mediaCaption,
          deliveryStatus: whatsappMessages.deliveryStatus,
          ackLevel: whatsappMessages.ackLevel,
          errorMessage: whatsappMessages.errorMessage,
          sentByUserId: whatsappMessages.sentByUserId,
          sentByUserName: users.fullName,
          sentAt: whatsappMessages.sentAt,
          createdAt: whatsappMessages.createdAt,
        })
        .from(whatsappMessages)
        .leftJoin(whatsappTemplates, eq(whatsappMessages.templateId, whatsappTemplates.id))
        .leftJoin(users, eq(whatsappMessages.sentByUserId, users.id))
        .where(eq(whatsappMessages.conversationId, conversationId))
        .orderBy(asc(whatsappMessages.sentAt), asc(whatsappMessages.createdAt))
        .limit(query.pageSize)
        .offset(offset);

      return {
        data: rows.map((r) => ({
          ...r,
          templateCode: r.templateCode ?? null,
          sentByUserName: r.sentByUserName ?? null,
        })),
        total: Number(countRow?.total ?? 0),
      };
    });
  }

  private async upsertConversationTx(
    tx: SakuraTx,
    input: UpsertConversationInput,
  ): Promise<WhatsappConversationRecord> {
    const now = new Date();
    const [existing] = await tx
      .select({
        id: whatsappConversations.id,
        remoteLid: whatsappConversations.remoteLid,
        contactPhone: whatsappConversations.contactPhone,
        contactPushName: whatsappConversations.contactPushName,
        matchedUserId: whatsappConversations.matchedUserId,
        matchedParentId: whatsappConversations.matchedParentId,
        isRegisteredParent: whatsappConversations.isRegisteredParent,
        lastMessageAt: whatsappConversations.lastMessageAt,
        unreadCount: whatsappConversations.unreadCount,
      })
      .from(whatsappConversations)
      .where(
        and(
          eq(whatsappConversations.branchId, input.branchId),
          eq(whatsappConversations.remoteJid, input.remoteJid),
        ),
      )
      .limit(1);

    if (existing) {
      const shouldUpdatePreview =
        input.lastMessageAt &&
        (!existing.lastMessageAt || input.lastMessageAt.getTime() >= existing.lastMessageAt.getTime());

      await tx
        .update(whatsappConversations)
        .set({
          remoteLid: input.remoteLid ?? existing.remoteLid,
          contactPhone: input.contactPhone ?? existing.contactPhone,
          contactPushName: input.contactPushName ?? existing.contactPushName,
          matchedUserId: input.matchedUserId ?? existing.matchedUserId,
          matchedParentId: input.matchedParentId ?? existing.matchedParentId,
          isRegisteredParent: input.isRegisteredParent ?? existing.isRegisteredParent,
          ...(shouldUpdatePreview
            ? {
                lastMessagePreview: input.lastMessagePreview?.slice(0, 200) ?? null,
                lastMessageDirection: input.lastMessageDirection ?? null,
                lastMessageAt: input.lastMessageAt,
              }
            : {}),
          ...(input.incrementUnread
            ? { unreadCount: existing.unreadCount + 1 }
            : {}),
          updatedAt: now,
        })
        .where(eq(whatsappConversations.id, existing.id));

      return (await this.fetchConversationRecord(tx, existing.id))!;
    }

    const [inserted] = await tx
      .insert(whatsappConversations)
      .values({
        branchId: input.branchId,
        sessionId: input.sessionId,
        remoteJid: input.remoteJid,
        remoteLid: input.remoteLid ?? null,
        contactPhone: input.contactPhone ?? null,
        contactPushName: input.contactPushName ?? null,
        matchedUserId: input.matchedUserId ?? null,
        matchedParentId: input.matchedParentId ?? null,
        isRegisteredParent: input.isRegisteredParent ?? false,
        lastMessagePreview: input.lastMessagePreview?.slice(0, 200) ?? null,
        lastMessageDirection: input.lastMessageDirection ?? null,
        lastMessageAt: input.lastMessageAt ?? null,
        unreadCount: input.incrementUnread ? 1 : 0,
        status: 'OPEN',
        updatedAt: now,
      })
      .returning({ id: whatsappConversations.id });

    return (await this.fetchConversationRecord(tx, inserted!.id))!;
  }

  async upsertConversation(
    actor: ActorContext,
    input: UpsertConversationInput,
  ): Promise<WhatsappConversationRecord> {
    return withRlsContext(this.dbClient.db, actor, (tx) => this.upsertConversationTx(tx, input));
  }

  async upsertConversationSystem(
    input: UpsertConversationInput,
  ): Promise<WhatsappConversationRecord> {
    return withSystemAuthContext(this.dbClient.db, (tx) => this.upsertConversationTx(tx, input));
  }

  private async insertMessageTx(
    tx: SakuraTx,
    input: InsertMessageInput,
  ): Promise<WhatsappMessageRecord | null> {
    try {
      const [inserted] = await tx
        .insert(whatsappMessages)
        .values({
          branchId: input.branchId,
          conversationId: input.conversationId,
          sessionId: input.sessionId,
          wahaMessageId: input.wahaMessageId ?? null,
          direction: input.direction,
          messageKind: input.messageKind,
          templateId: input.templateId ?? null,
          body: input.body,
          hasMedia: input.hasMedia ?? false,
          mediaMimeType: input.mediaMimeType ?? null,
          mediaCaption: input.mediaCaption ?? null,
          deliveryStatus: input.deliveryStatus,
          ackLevel: input.ackLevel ?? null,
          errorMessage: input.errorMessage ?? null,
          sentByUserId: input.sentByUserId ?? null,
          idempotencyKey: input.idempotencyKey ?? null,
          sentAt: input.sentAt ?? new Date(),
        })
        .returning({ id: whatsappMessages.id });

      const [row] = await tx
        .select({
          id: whatsappMessages.id,
          branchId: whatsappMessages.branchId,
          conversationId: whatsappMessages.conversationId,
          sessionId: whatsappMessages.sessionId,
          wahaMessageId: whatsappMessages.wahaMessageId,
          direction: whatsappMessages.direction,
          messageKind: whatsappMessages.messageKind,
          templateId: whatsappMessages.templateId,
          templateCode: whatsappTemplates.code,
          body: whatsappMessages.body,
          hasMedia: whatsappMessages.hasMedia,
          mediaMimeType: whatsappMessages.mediaMimeType,
          mediaCaption: whatsappMessages.mediaCaption,
          deliveryStatus: whatsappMessages.deliveryStatus,
          ackLevel: whatsappMessages.ackLevel,
          errorMessage: whatsappMessages.errorMessage,
          sentByUserId: whatsappMessages.sentByUserId,
          sentByUserName: users.fullName,
          sentAt: whatsappMessages.sentAt,
          createdAt: whatsappMessages.createdAt,
        })
        .from(whatsappMessages)
        .leftJoin(whatsappTemplates, eq(whatsappMessages.templateId, whatsappTemplates.id))
        .leftJoin(users, eq(whatsappMessages.sentByUserId, users.id))
        .where(eq(whatsappMessages.id, inserted!.id))
        .limit(1);

      return row
        ? {
            ...row,
            templateCode: row.templateCode ?? null,
            sentByUserName: row.sentByUserName ?? null,
          }
        : null;
    } catch (err) {
      if (isUniqueViolation(err)) {
        return null;
      }
      throw err;
    }
  }

  async insertMessage(
    actor: ActorContext,
    input: InsertMessageInput,
  ): Promise<WhatsappMessageRecord> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const created = await this.insertMessageTx(tx, input);
      if (!created) {
        throw new Error('Duplicate message rejected by unique constraint.');
      }
      return created;
    });
  }

  async insertMessageSystem(input: InsertMessageInput): Promise<WhatsappMessageRecord | null> {
    return withSystemAuthContext(this.dbClient.db, (tx) => this.insertMessageTx(tx, input));
  }

  async resetConversationUnread(
    actor: ActorContext,
    conversationId: string,
  ): Promise<WhatsappConversationRecord> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [updated] = await tx
        .update(whatsappConversations)
        .set({ unreadCount: 0, updatedAt: new Date() })
        .where(eq(whatsappConversations.id, conversationId))
        .returning({ id: whatsappConversations.id });

      if (!updated) {
        throw new WhatsappConversationNotFoundError(conversationId);
      }

      return (await this.fetchConversationRecord(tx, conversationId))!;
    });
  }

  async relinkConversationParent(
    actor: ActorContext,
    conversationId: string,
    parentId: string,
    userId: string | null,
  ): Promise<WhatsappConversationDetailRecord> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [updated] = await tx
        .update(whatsappConversations)
        .set({
          matchedParentId: parentId,
          matchedUserId: userId,
          isRegisteredParent: true,
          updatedAt: new Date(),
        })
        .where(eq(whatsappConversations.id, conversationId))
        .returning({ id: whatsappConversations.id });

      if (!updated) {
        throw new WhatsappConversationNotFoundError(conversationId);
      }

      const base = (await this.fetchConversationRecord(tx, conversationId))!;
      const children = await fetchChildrenSummaries(tx, parentId);
      return { ...base, children };
    });
  }

  async updateMessageAckSystem(params: {
    sessionId: string;
    wahaMessageId: string;
    deliveryStatus: WaDeliveryStatus;
    ackLevel: number;
  }): Promise<{ messageId: string; conversationId: string; branchId: string } | null> {
    return withSystemAuthContext(this.dbClient.db, async (tx) => {
      const [updated] = await tx
        .update(whatsappMessages)
        .set({
          deliveryStatus: params.deliveryStatus,
          ackLevel: params.ackLevel,
        })
        .where(
          and(
            eq(whatsappMessages.sessionId, params.sessionId),
            eq(whatsappMessages.wahaMessageId, params.wahaMessageId),
          ),
        )
        .returning({
          messageId: whatsappMessages.id,
          conversationId: whatsappMessages.conversationId,
          branchId: whatsappMessages.branchId,
        });
      return updated ?? null;
    });
  }
}
