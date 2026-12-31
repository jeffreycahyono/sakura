import { Inject, Injectable } from '@nestjs/common';
import { authAccounts, branches, users, withRlsContext, type DbClient } from '@sakura/db';
import type { ListUsersQuery, UpdateUserInput, UserRole } from '@sakura/shared';
import { and, asc, eq, ilike, or, sql, type SQL } from 'drizzle-orm';
import type { ActorContext } from '../../../common/auth/actor-context';
import { DB_CLIENT } from '../../../common/database/database.module';
import type {
  CreateUserRepoInput,
  PaginatedResult,
  UserEntity,
  UserRepository,
} from '../domain/repositories';

/** Explicit projection — NEVER selects passwordHash. */
const userProjection = {
  id: users.id,
  branchId: users.branchId,
  branchCode: branches.code,
  branchName: branches.name,
  role: users.role,
  email: users.email,
  phoneWhatsapp: users.phoneWhatsapp,
  fullName: users.fullName,
  nickname: users.nickname,
  teacherSpecialization: users.teacherSpecialization,
  signatureImageUrl: users.signatureImageUrl,
  isActive: users.isActive,
  lastLoginAt: users.lastLoginAt,
  createdAt: users.createdAt,
  updatedAt: users.updatedAt,
};

@Injectable()
export class DrizzleUserRepository implements UserRepository {
  constructor(@Inject(DB_CLIENT) private readonly dbClient: DbClient) {}

  async findMany(
    actor: ActorContext,
    query: ListUsersQuery,
  ): Promise<PaginatedResult<UserEntity>> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const conditions: SQL[] = [];
      if (query.branchId !== undefined) {
        conditions.push(eq(users.branchId, query.branchId));
      }
      if (query.role !== undefined) {
        conditions.push(eq(users.role, query.role));
      }
      if (query.isActive !== undefined) {
        conditions.push(eq(users.isActive, query.isActive));
      }
      if (query.search && query.search.trim().length > 0) {
        const pattern = `%${query.search.trim()}%`;
        conditions.push(
          or(
            ilike(users.fullName, pattern),
            ilike(users.nickname, pattern),
            ilike(users.email, pattern),
            ilike(users.phoneWhatsapp, pattern),
            ilike(users.teacherSpecialization, pattern),
          )!,
        );
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
      const offset = (query.page - 1) * query.pageSize;

      const [countRow] = await tx
        .select({ total: sql<number>`COUNT(*)::int` })
        .from(users)
        .where(whereClause);

      const rows = await tx
        .select(userProjection)
        .from(users)
        .leftJoin(branches, eq(users.branchId, branches.id))
        .where(whereClause)
        .orderBy(asc(users.role), asc(users.fullName))
        .limit(query.pageSize)
        .offset(offset);

      return {
        data: rows,
        total: Number(countRow?.total ?? 0),
      };
    });
  }

  async findById(actor: ActorContext, id: string): Promise<UserEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select(userProjection)
        .from(users)
        .leftJoin(branches, eq(users.branchId, branches.id))
        .where(eq(users.id, id))
        .limit(1);
      return row ?? null;
    });
  }

  async findByEmail(actor: ActorContext, email: string): Promise<UserEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select(userProjection)
        .from(users)
        .leftJoin(branches, eq(users.branchId, branches.id))
        .where(sql`LOWER(${users.email}) = LOWER(${email})`)
        .limit(1);
      return row ?? null;
    });
  }

  async findByPhoneWhatsapp(
    actor: ActorContext,
    phoneWhatsapp: string,
  ): Promise<UserEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select(userProjection)
        .from(users)
        .leftJoin(branches, eq(users.branchId, branches.id))
        .where(eq(users.phoneWhatsapp, phoneWhatsapp))
        .limit(1);
      return row ?? null;
    });
  }

  async countActiveOwners(actor: ActorContext): Promise<number> {
    return this.countActiveByRole(actor, 'OWNER');
  }

  async countActiveByRole(actor: ActorContext, role: UserRole): Promise<number> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select({ total: sql<number>`COUNT(*)::int` })
        .from(users)
        .where(and(eq(users.role, role), eq(users.isActive, true)));
      return Number(row?.total ?? 0);
    });
  }

  async create(actor: ActorContext, input: CreateUserRepoInput): Promise<UserEntity> {
    const createdId = await withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [created] = await tx
        .insert(users)
        .values({
          role: input.role,
          branchId: input.branchId,
          fullName: input.fullName,
          nickname: input.nickname,
          email: input.email,
          // Staff-provisioned emails (including PARENT via Eager User Creation) are
          // marked verified so Better Auth Google OAuth2 auto-links on first sign-in.
          emailVerified: Boolean(input.email),
          phoneWhatsapp: input.phoneWhatsapp,
          teacherSpecialization: input.teacherSpecialization,
          signatureImageUrl: input.signatureImageUrl,
          isActive: input.isActive,
        })
        .returning({ id: users.id });

      if (!created) {
        throw new Error('Failed to create user record.');
      }

      if (input.passwordHash) {
        await tx.insert(authAccounts).values({
          id: `cred-${created.id}`,
          userId: created.id,
          accountId: created.id,
          providerId: 'credential',
          password: input.passwordHash,
        });
      }

      return created.id;
    });

    const user = await this.findById(actor, createdId);
    if (!user) {
      throw new Error('Failed to load created user record.');
    }
    return user;
  }

  async update(
    actor: ActorContext,
    id: string,
    input: UpdateUserInput,
  ): Promise<UserEntity | null> {
    const updatedId = await withRlsContext(this.dbClient.db, actor, async (tx) => {
      const patch: Partial<typeof users.$inferInsert> = {
        updatedAt: new Date(),
      };
      if (input.role !== undefined) patch.role = input.role;
      if (input.branchId !== undefined) patch.branchId = input.branchId;
      if (input.fullName !== undefined) patch.fullName = input.fullName;
      if (input.nickname !== undefined) patch.nickname = input.nickname;
      if (input.email !== undefined) {
        patch.email = input.email;
        // Emails provisioned/updated by Admin/Owner/Super Admin (including PARENT) are
        // trusted for Better Auth Google OAuth2 auto-linking on first sign-in.
        patch.emailVerified = Boolean(input.email);
      }
      if (input.phoneWhatsapp !== undefined) patch.phoneWhatsapp = input.phoneWhatsapp;
      if (input.teacherSpecialization !== undefined) {
        patch.teacherSpecialization = input.teacherSpecialization;
      }
      if (input.signatureImageUrl !== undefined) {
        patch.signatureImageUrl = input.signatureImageUrl;
      }
      if (input.isActive !== undefined) patch.isActive = input.isActive;

      const [updated] = await tx
        .update(users)
        .set(patch)
        .where(eq(users.id, id))
        .returning({ id: users.id });
      return updated?.id ?? null;
    });

    if (!updatedId) return null;
    return this.findById(actor, updatedId);
  }
}
