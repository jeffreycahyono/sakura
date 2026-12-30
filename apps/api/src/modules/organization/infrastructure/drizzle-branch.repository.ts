import { Inject, Injectable } from '@nestjs/common';
import { branches, rooms, users, withRlsContext, type DbClient } from '@sakura/db';
import type { CreateBranchInput, ListBranchesQuery, UpdateBranchInput } from '@sakura/shared';
import { and, asc, eq, ilike, or, sql, type SQL } from 'drizzle-orm';
import type { ActorContext } from '../../../common/auth/actor-context';
import { DB_CLIENT } from '../../../common/database/database.module';
import type {
  BranchEntity,
  BranchRepository,
  BranchWithCountsEntity,
} from '../domain/repositories';

@Injectable()
export class DrizzleBranchRepository implements BranchRepository {
  constructor(@Inject(DB_CLIENT) private readonly dbClient: DbClient) {}

  private mapBranchWithCounts(row: {
    id: string;
    code: string;
    name: string;
    legalEntityName: string | null;
    bankName: string | null;
    bankAccountNumber: string | null;
    bankAccountHolder: string | null;
    address: string | null;
    phoneWhatsapp: string | null;
    logoUrl: string | null;
    directorName: string | null;
    directorSignatureUrl: string | null;
    defaultMaxSlotCapacity: number;
    showEhbNumericScore: boolean;
    restrictTop3Predicates: boolean;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    activeStaffCount: number;
    activeRoomsCount: number;
  }): BranchWithCountsEntity {
    return {
      ...row,
      activeStaffCount: Number(row.activeStaffCount ?? 0),
      activeRoomsCount: Number(row.activeRoomsCount ?? 0),
    };
  }

  async findMany(
    actor: ActorContext,
    query: ListBranchesQuery,
  ): Promise<BranchWithCountsEntity[]> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const conditions: SQL[] = [];
      if (query.isActive !== undefined) {
        conditions.push(eq(branches.isActive, query.isActive));
      }
      if (query.search && query.search.trim().length > 0) {
        const pattern = `%${query.search.trim()}%`;
        conditions.push(
          or(
            ilike(branches.name, pattern),
            ilike(branches.code, pattern),
            ilike(branches.legalEntityName, pattern),
          )!,
        );
      }

      const staffCounts = tx
        .select({
          branchId: users.branchId,
          count: sql<number>`COUNT(*)::int`.as('staff_count'),
        })
        .from(users)
        .where(and(eq(users.isActive, true)))
        .groupBy(users.branchId)
        .as('staff_counts');

      const roomCounts = tx
        .select({
          branchId: rooms.branchId,
          count: sql<number>`COUNT(*)::int`.as('room_count'),
        })
        .from(rooms)
        .where(eq(rooms.isActive, true))
        .groupBy(rooms.branchId)
        .as('room_counts');

      const rows = await tx
        .select({
          id: branches.id,
          code: branches.code,
          name: branches.name,
          legalEntityName: branches.legalEntityName,
          bankName: branches.bankName,
          bankAccountNumber: branches.bankAccountNumber,
          bankAccountHolder: branches.bankAccountHolder,
          address: branches.address,
          phoneWhatsapp: branches.phoneWhatsapp,
          logoUrl: branches.logoUrl,
          directorName: branches.directorName,
          directorSignatureUrl: branches.directorSignatureUrl,
          defaultMaxSlotCapacity: branches.defaultMaxSlotCapacity,
          showEhbNumericScore: branches.showEhbNumericScore,
          restrictTop3Predicates: branches.restrictTop3Predicates,
          isActive: branches.isActive,
          createdAt: branches.createdAt,
          updatedAt: branches.updatedAt,
          activeStaffCount: sql<number>`COALESCE(${staffCounts.count}, 0)::int`,
          activeRoomsCount: sql<number>`COALESCE(${roomCounts.count}, 0)::int`,
        })
        .from(branches)
        .leftJoin(staffCounts, eq(branches.id, staffCounts.branchId))
        .leftJoin(roomCounts, eq(branches.id, roomCounts.branchId))
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(asc(branches.code));

      return rows.map((row) => this.mapBranchWithCounts(row));
    });
  }

  async findById(actor: ActorContext, id: string): Promise<BranchWithCountsEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const staffCounts = tx
        .select({
          branchId: users.branchId,
          count: sql<number>`COUNT(*)::int`.as('staff_count'),
        })
        .from(users)
        .where(and(eq(users.branchId, id), eq(users.isActive, true)))
        .groupBy(users.branchId)
        .as('staff_counts');

      const roomCounts = tx
        .select({
          branchId: rooms.branchId,
          count: sql<number>`COUNT(*)::int`.as('room_count'),
        })
        .from(rooms)
        .where(and(eq(rooms.branchId, id), eq(rooms.isActive, true)))
        .groupBy(rooms.branchId)
        .as('room_counts');

      const [row] = await tx
        .select({
          id: branches.id,
          code: branches.code,
          name: branches.name,
          legalEntityName: branches.legalEntityName,
          bankName: branches.bankName,
          bankAccountNumber: branches.bankAccountNumber,
          bankAccountHolder: branches.bankAccountHolder,
          address: branches.address,
          phoneWhatsapp: branches.phoneWhatsapp,
          logoUrl: branches.logoUrl,
          directorName: branches.directorName,
          directorSignatureUrl: branches.directorSignatureUrl,
          defaultMaxSlotCapacity: branches.defaultMaxSlotCapacity,
          showEhbNumericScore: branches.showEhbNumericScore,
          restrictTop3Predicates: branches.restrictTop3Predicates,
          isActive: branches.isActive,
          createdAt: branches.createdAt,
          updatedAt: branches.updatedAt,
          activeStaffCount: sql<number>`COALESCE(${staffCounts.count}, 0)::int`,
          activeRoomsCount: sql<number>`COALESCE(${roomCounts.count}, 0)::int`,
        })
        .from(branches)
        .leftJoin(staffCounts, eq(branches.id, staffCounts.branchId))
        .leftJoin(roomCounts, eq(branches.id, roomCounts.branchId))
        .where(eq(branches.id, id))
        .limit(1);

      return row ? this.mapBranchWithCounts(row) : null;
    });
  }

  async findByCode(actor: ActorContext, code: string): Promise<BranchEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx.select().from(branches).where(eq(branches.code, code)).limit(1);
      return row ?? null;
    });
  }

  async create(
    actor: ActorContext,
    input: CreateBranchInput,
  ): Promise<BranchWithCountsEntity> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [created] = await tx
        .insert(branches)
        .values({
          code: input.code,
          name: input.name,
          legalEntityName: input.legalEntityName ?? null,
          bankName: input.bankName ?? null,
          bankAccountNumber: input.bankAccountNumber ?? null,
          bankAccountHolder: input.bankAccountHolder ?? null,
          address: input.address ?? null,
          phoneWhatsapp: input.phoneWhatsapp ?? null,
          logoUrl: input.logoUrl ?? null,
          directorName: input.directorName ?? null,
          directorSignatureUrl: input.directorSignatureUrl ?? null,
          defaultMaxSlotCapacity: input.defaultMaxSlotCapacity,
          showEhbNumericScore: input.showEhbNumericScore,
          restrictTop3Predicates: input.restrictTop3Predicates,
          isActive: input.isActive,
        })
        .returning();

      if (!created) {
        throw new Error('Failed to create branch record.');
      }

      return { ...created, activeStaffCount: 0, activeRoomsCount: 0 };
    });
  }

  async update(
    actor: ActorContext,
    id: string,
    input: UpdateBranchInput,
  ): Promise<BranchWithCountsEntity | null> {
    const updatedId = await withRlsContext(this.dbClient.db, actor, async (tx) => {
      const patch: Partial<typeof branches.$inferInsert> = {
        updatedAt: new Date(),
      };
      if (input.code !== undefined) patch.code = input.code;
      if (input.name !== undefined) patch.name = input.name;
      if (input.legalEntityName !== undefined) patch.legalEntityName = input.legalEntityName;
      if (input.bankName !== undefined) patch.bankName = input.bankName;
      if (input.bankAccountNumber !== undefined) patch.bankAccountNumber = input.bankAccountNumber;
      if (input.bankAccountHolder !== undefined) patch.bankAccountHolder = input.bankAccountHolder;
      if (input.address !== undefined) patch.address = input.address;
      if (input.phoneWhatsapp !== undefined) patch.phoneWhatsapp = input.phoneWhatsapp;
      if (input.logoUrl !== undefined) patch.logoUrl = input.logoUrl;
      if (input.directorName !== undefined) patch.directorName = input.directorName;
      if (input.directorSignatureUrl !== undefined) {
        patch.directorSignatureUrl = input.directorSignatureUrl;
      }
      if (input.defaultMaxSlotCapacity !== undefined) {
        patch.defaultMaxSlotCapacity = input.defaultMaxSlotCapacity;
      }
      if (input.showEhbNumericScore !== undefined) {
        patch.showEhbNumericScore = input.showEhbNumericScore;
      }
      if (input.restrictTop3Predicates !== undefined) {
        patch.restrictTop3Predicates = input.restrictTop3Predicates;
      }
      if (input.isActive !== undefined) patch.isActive = input.isActive;

      const [updated] = await tx
        .update(branches)
        .set(patch)
        .where(eq(branches.id, id))
        .returning({ id: branches.id });

      return updated?.id ?? null;
    });

    if (!updatedId) return null;
    return this.findById(actor, updatedId);
  }
}
