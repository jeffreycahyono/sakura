import { Inject, Injectable } from '@nestjs/common';
import { rooms, withRlsContext, type DbClient } from '@sakura/db';
import type { CreateRoomInput, ListRoomsQuery, UpdateRoomInput } from '@sakura/shared';
import { and, asc, eq, type SQL } from 'drizzle-orm';
import type { ActorContext } from '../../../common/auth/actor-context';
import { DB_CLIENT } from '../../../common/database/database.module';
import type { RoomEntity, RoomRepository } from '../domain/repositories';

@Injectable()
export class DrizzleRoomRepository implements RoomRepository {
  constructor(@Inject(DB_CLIENT) private readonly dbClient: DbClient) {}

  async findByBranch(
    actor: ActorContext,
    branchId: string,
    query: ListRoomsQuery,
  ): Promise<RoomEntity[]> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const conditions: SQL[] = [eq(rooms.branchId, branchId)];
      if (query.isActive !== undefined) {
        conditions.push(eq(rooms.isActive, query.isActive));
      }
      if (query.dedicatedLevel !== undefined) {
        conditions.push(eq(rooms.dedicatedLevel, query.dedicatedLevel));
      }

      return tx
        .select()
        .from(rooms)
        .where(and(...conditions))
        .orderBy(asc(rooms.name));
    });
  }

  async findById(actor: ActorContext, id: string): Promise<RoomEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx.select().from(rooms).where(eq(rooms.id, id)).limit(1);
      return row ?? null;
    });
  }

  async findByBranchAndName(
    actor: ActorContext,
    branchId: string,
    name: string,
  ): Promise<RoomEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select()
        .from(rooms)
        .where(and(eq(rooms.branchId, branchId), eq(rooms.name, name)))
        .limit(1);
      return row ?? null;
    });
  }

  async create(
    actor: ActorContext,
    branchId: string,
    input: CreateRoomInput,
  ): Promise<RoomEntity> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [created] = await tx
        .insert(rooms)
        .values({
          branchId,
          name: input.name,
          dedicatedLevel: input.dedicatedLevel ?? null,
          capacity: input.capacity,
          isActive: input.isActive,
        })
        .returning();

      if (!created) {
        throw new Error('Failed to create room record.');
      }
      return created;
    });
  }

  async update(
    actor: ActorContext,
    id: string,
    input: UpdateRoomInput,
  ): Promise<RoomEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const patch: Partial<typeof rooms.$inferInsert> = {};
      if (input.name !== undefined) patch.name = input.name;
      if (input.dedicatedLevel !== undefined) patch.dedicatedLevel = input.dedicatedLevel;
      if (input.capacity !== undefined) patch.capacity = input.capacity;
      if (input.isActive !== undefined) patch.isActive = input.isActive;

      if (Object.keys(patch).length === 0) {
        const [existing] = await tx.select().from(rooms).where(eq(rooms.id, id)).limit(1);
        return existing ?? null;
      }

      const [updated] = await tx.update(rooms).set(patch).where(eq(rooms.id, id)).returning();
      return updated ?? null;
    });
  }

  async delete(actor: ActorContext, id: string): Promise<boolean> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const deleted = await tx
        .delete(rooms)
        .where(eq(rooms.id, id))
        .returning({ id: rooms.id });
      return deleted.length > 0;
    });
  }
}
