import { Inject, Injectable } from '@nestjs/common';
import {
  branches,
  staffNotifications,
  withRlsContext,
  withSystemAuthContext,
  type DbClient,
} from '@sakura/db';
import type { ListStaffNotificationsQuery, StaffNotificationType } from '@sakura/shared';
import { and, desc, eq, isNull, sql, type SQL } from 'drizzle-orm';
import type { ActorContext } from '../../../common/auth/actor-context';
import { DB_CLIENT } from '../../../common/database/database.module';
import type {
  CreateNotificationInput,
  NotificationsRepository,
  StaffNotificationRecord,
} from '../domain/whatsapp.repositories';

@Injectable()
export class DrizzleNotificationsRepository implements NotificationsRepository {
  constructor(@Inject(DB_CLIENT) private readonly dbClient: DbClient) {}

  async listForUser(
    actor: ActorContext,
    query: ListStaffNotificationsQuery,
  ): Promise<{ data: StaffNotificationRecord[]; total: number }> {
    if (!actor.userId) return { data: [], total: 0 };

    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const conditions: SQL[] = [eq(staffNotifications.recipientUserId, actor.userId!)];
      if (query.unreadOnly) {
        conditions.push(isNull(staffNotifications.readAt));
      }
      const whereClause = and(...conditions);
      const offset = (query.page - 1) * query.pageSize;

      const [countRow] = await tx
        .select({ total: sql<number>`COUNT(*)::int` })
        .from(staffNotifications)
        .where(whereClause);

      const rows = await tx
        .select({
          id: staffNotifications.id,
          recipientUserId: staffNotifications.recipientUserId,
          branchId: staffNotifications.branchId,
          branchCode: branches.code,
          type: staffNotifications.type,
          title: staffNotifications.title,
          body: staffNotifications.body,
          linkUrl: staffNotifications.linkUrl,
          metadata: staffNotifications.metadata,
          readAt: staffNotifications.readAt,
          createdAt: staffNotifications.createdAt,
        })
        .from(staffNotifications)
        .leftJoin(branches, eq(staffNotifications.branchId, branches.id))
        .where(whereClause)
        .orderBy(desc(staffNotifications.createdAt))
        .limit(query.pageSize)
        .offset(offset);

      return {
        data: rows.map((r) => ({
          ...r,
          branchCode: r.branchCode ?? null,
          type: r.type as StaffNotificationType,
        })),
        total: Number(countRow?.total ?? 0),
      };
    });
  }

  async countUnreadForUser(actor: ActorContext): Promise<number> {
    if (!actor.userId) return 0;
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select({ total: sql<number>`COUNT(*)::int` })
        .from(staffNotifications)
        .where(
          and(
            eq(staffNotifications.recipientUserId, actor.userId!),
            isNull(staffNotifications.readAt),
          ),
        );
      return Number(row?.total ?? 0);
    });
  }

  async markRead(
    actor: ActorContext,
    notificationId: string,
  ): Promise<StaffNotificationRecord | null> {
    if (!actor.userId) return null;
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [updated] = await tx
        .update(staffNotifications)
        .set({ readAt: new Date() })
        .where(
          and(
            eq(staffNotifications.id, notificationId),
            eq(staffNotifications.recipientUserId, actor.userId!),
          ),
        )
        .returning({ id: staffNotifications.id });
      if (!updated) return null;

      const [row] = await tx
        .select({
          id: staffNotifications.id,
          recipientUserId: staffNotifications.recipientUserId,
          branchId: staffNotifications.branchId,
          branchCode: branches.code,
          type: staffNotifications.type,
          title: staffNotifications.title,
          body: staffNotifications.body,
          linkUrl: staffNotifications.linkUrl,
          metadata: staffNotifications.metadata,
          readAt: staffNotifications.readAt,
          createdAt: staffNotifications.createdAt,
        })
        .from(staffNotifications)
        .leftJoin(branches, eq(staffNotifications.branchId, branches.id))
        .where(eq(staffNotifications.id, notificationId))
        .limit(1);

      return row
        ? {
            ...row,
            branchCode: row.branchCode ?? null,
            type: row.type as StaffNotificationType,
          }
        : null;
    });
  }

  async markAllRead(actor: ActorContext): Promise<number> {
    if (!actor.userId) return 0;
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const updated = await tx
        .update(staffNotifications)
        .set({ readAt: new Date() })
        .where(
          and(
            eq(staffNotifications.recipientUserId, actor.userId!),
            isNull(staffNotifications.readAt),
          ),
        )
        .returning({ id: staffNotifications.id });
      return updated.length;
    });
  }

  async createManySystem(inputs: CreateNotificationInput[]): Promise<StaffNotificationRecord[]> {
    if (inputs.length === 0) return [];
    return withSystemAuthContext(this.dbClient.db, async (tx) => {
      const inserted = await tx
        .insert(staffNotifications)
        .values(
          inputs.map((item) => ({
            recipientUserId: item.recipientUserId,
            branchId: item.branchId,
            type: item.type,
            title: item.title,
            body: item.body,
            linkUrl: item.linkUrl,
            metadata: item.metadata,
          })),
        )
        .returning({
          id: staffNotifications.id,
          recipientUserId: staffNotifications.recipientUserId,
          branchId: staffNotifications.branchId,
          type: staffNotifications.type,
          title: staffNotifications.title,
          body: staffNotifications.body,
          linkUrl: staffNotifications.linkUrl,
          metadata: staffNotifications.metadata,
          readAt: staffNotifications.readAt,
          createdAt: staffNotifications.createdAt,
        });

      const branchIds = Array.from(
        new Set(inserted.map((r) => r.branchId).filter((b): b is string => Boolean(b))),
      );
      const branchCodeMap = new Map<string, string>();
      if (branchIds.length > 0) {
        const bRows = await tx
          .select({ id: branches.id, code: branches.code })
          .from(branches);
        for (const b of bRows) {
          branchCodeMap.set(b.id, b.code);
        }
      }

      return inserted.map((r) => ({
        ...r,
        branchCode: r.branchId ? (branchCodeMap.get(r.branchId) ?? null) : null,
        type: r.type as StaffNotificationType,
      }));
    });
  }
}
