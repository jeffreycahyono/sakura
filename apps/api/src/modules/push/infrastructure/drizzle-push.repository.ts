import { Inject, Injectable } from '@nestjs/common';
import { pushSubscriptions, withRlsContext, type DbClient } from '@sakura/db';
import type { PushSubscriptionInput } from '@sakura/shared';
import { and, eq, sql } from 'drizzle-orm';
import type { ActorContext } from '../../../common/auth/actor-context';
import { DB_CLIENT } from '../../../common/database/database.module';
import type { PushRepository, StoredPushSubscription } from '../domain/push.ports';

@Injectable()
export class DrizzlePushRepository implements PushRepository {
  constructor(@Inject(DB_CLIENT) private readonly dbClient: DbClient) {}

  async upsert(
    actor: ActorContext,
    input: PushSubscriptionInput,
    userAgent: string | null,
  ): Promise<void> {
    if (!actor.userId) return;
    await withRlsContext(
      this.dbClient.db,
      {
        userId: actor.userId,
        role: actor.role,
        branchId: actor.branchId,
      },
      async (tx) => {
        const now = new Date();
        await tx
          .insert(pushSubscriptions)
          .values({
            userId: actor.userId!,
            branchId: actor.branchId,
            endpoint: input.endpoint,
            p256dh: input.keys.p256dh,
            auth: input.keys.auth,
            userAgent,
            deviceLabel: input.deviceLabel ?? null,
            isActive: true,
            lastUsedAt: now,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: pushSubscriptions.endpoint,
            set: {
              userId: actor.userId!,
              branchId: actor.branchId,
              p256dh: input.keys.p256dh,
              auth: input.keys.auth,
              userAgent,
              deviceLabel: input.deviceLabel ?? null,
              isActive: true,
              lastUsedAt: now,
              updatedAt: now,
            },
          });
      },
    );
  }

  async removeByEndpoint(actor: ActorContext, endpoint: string): Promise<void> {
    if (!actor.userId) return;
    await withRlsContext(
      this.dbClient.db,
      {
        userId: actor.userId,
        role: actor.role,
        branchId: actor.branchId,
      },
      async (tx) => {
        await tx
          .delete(pushSubscriptions)
          .where(
            and(
              eq(pushSubscriptions.userId, actor.userId!),
              eq(pushSubscriptions.endpoint, endpoint),
            ),
          );
      },
    );
  }

  async deactivateByEndpoint(actor: ActorContext, endpoint: string): Promise<void> {
    if (!actor.userId) return;
    await withRlsContext(
      this.dbClient.db,
      {
        userId: actor.userId,
        role: actor.role,
        branchId: actor.branchId,
      },
      async (tx) => {
        await tx
          .update(pushSubscriptions)
          .set({ isActive: false, updatedAt: new Date() })
          .where(
            and(
              eq(pushSubscriptions.userId, actor.userId!),
              eq(pushSubscriptions.endpoint, endpoint),
            ),
          );
      },
    );
  }

  async listActiveForUser(actor: ActorContext): Promise<StoredPushSubscription[]> {
    if (!actor.userId) return [];
    return withRlsContext(
      this.dbClient.db,
      {
        userId: actor.userId,
        role: actor.role,
        branchId: actor.branchId,
      },
      async (tx) => {
        return tx
          .select({
            id: pushSubscriptions.id,
            userId: pushSubscriptions.userId,
            branchId: pushSubscriptions.branchId,
            endpoint: pushSubscriptions.endpoint,
            p256dh: pushSubscriptions.p256dh,
            auth: pushSubscriptions.auth,
          })
          .from(pushSubscriptions)
          .where(
            and(
              eq(pushSubscriptions.userId, actor.userId!),
              eq(pushSubscriptions.isActive, true),
            ),
          );
      },
    );
  }

  async countActiveForUser(actor: ActorContext): Promise<number> {
    if (!actor.userId) return 0;
    return withRlsContext(
      this.dbClient.db,
      {
        userId: actor.userId,
        role: actor.role,
        branchId: actor.branchId,
      },
      async (tx) => {
        const [row] = await tx
          .select({ total: sql<number>`COUNT(*)::int` })
          .from(pushSubscriptions)
          .where(
            and(
              eq(pushSubscriptions.userId, actor.userId!),
              eq(pushSubscriptions.isActive, true),
            ),
          );
        return Number(row?.total ?? 0);
      },
    );
  }
}
