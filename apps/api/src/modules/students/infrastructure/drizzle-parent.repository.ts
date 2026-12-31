import { Inject, Injectable } from '@nestjs/common';
import {
  branches,
  curriculumGrades,
  parents,
  students,
  users,
  withRlsContext,
  type DbClient,
  type SakuraTx,
} from '@sakura/db';
import type { ListParentsQuery, StudentGender } from '@sakura/shared';
import { and, asc, eq, ilike, isNull, or, sql, type SQL } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import type { ActorContext } from '../../../common/auth/actor-context';
import { DB_CLIENT } from '../../../common/database/database.module';
import { UserContactAlreadyExistsError } from '../../organization/domain/organization.policies';
import type {
  CreateParentRepoInput,
  PaginatedRepoResult,
  ParentChildSummaryEntity,
  ParentDetailEntity,
  ParentEntity,
  ParentRepository,
  UpdateParentRepoInput,
} from '../domain/students.repositories';

const parentUserAlias = alias(users, 'parent_user');
const primaryTeacherAlias = alias(users, 'primary_teacher');

function isPgUniqueViolation(err: unknown): { constraint?: string } | null {
  if (!err || typeof err !== 'object') return null;
  const candidate = err as { code?: string; constraint?: string; cause?: unknown };
  if (candidate.code === '23505') {
    return { constraint: candidate.constraint };
  }
  if (candidate.cause && typeof candidate.cause === 'object') {
    const cause = candidate.cause as { code?: string; constraint?: string };
    if (cause.code === '23505') {
      return { constraint: cause.constraint };
    }
  }
  return null;
}

function mapUniqueViolationToError(
  err: unknown,
  contacts: { email?: string | null; phoneWhatsapp?: string | null },
): never {
  const violation = isPgUniqueViolation(err);
  if (violation) {
    if (violation.constraint?.includes('email')) {
      throw new UserContactAlreadyExistsError('email', contacts.email ?? '');
    }
    throw new UserContactAlreadyExistsError('phoneWhatsapp', contacts.phoneWhatsapp ?? '');
  }
  throw err;
}

async function fetchChildrenForParent(
  tx: SakuraTx,
  parentId: string,
): Promise<ParentChildSummaryEntity[]> {
  const rows = await tx
    .select({
      id: students.id,
      nis: students.nis,
      fullName: students.fullName,
      nickname: students.nickname,
      schoolLevel: students.schoolLevel,
      formalSchoolGrade: students.formalSchoolGrade,
      activeSakamotoGradeId: students.activeSakamotoGradeId,
      activeSakamotoGradeCode: curriculumGrades.code,
      activeSakamotoGradeName: curriculumGrades.name,
      activeSakamotoGradeColorHex: curriculumGrades.coverColorHex,
      bookLanguage: students.bookLanguage,
      classType: students.classType,
      status: students.status,
      primaryTeacherId: students.primaryTeacherId,
      primaryTeacherName: primaryTeacherAlias.fullName,
      joinedDate: students.joinedDate,
      sessionCreditBalance: students.sessionCreditBalance,
      rewardPointBalance: students.rewardPointBalance,
    })
    .from(students)
    .innerJoin(curriculumGrades, eq(students.activeSakamotoGradeId, curriculumGrades.id))
    .leftJoin(primaryTeacherAlias, eq(students.primaryTeacherId, primaryTeacherAlias.id))
    .where(and(eq(students.parentId, parentId), isNull(students.deletedAt)))
    .orderBy(asc(students.fullName));

  return rows.map((row) => ({
    ...row,
    sessionCreditBalance: Number(row.sessionCreditBalance),
    rewardPointBalance: Number(row.rewardPointBalance),
  }));
}

const parentSelectFields = {
  id: parents.id,
  userId: parents.userId,
  branchId: parents.branchId,
  branchCode: branches.code,
  branchName: branches.name,
  fullName: parentUserAlias.fullName,
  phoneWhatsapp: parentUserAlias.phoneWhatsapp,
  email: parentUserAlias.email,
  emailVerified: parentUserAlias.emailVerified,
  isActive: parentUserAlias.isActive,
  lastLoginAt: parentUserAlias.lastLoginAt,
  phoneSecondary: parents.phoneSecondary,
  address: parents.address,
  notes: parents.notes,
  childrenCount: sql<number>`(
    SELECT COUNT(*)::int
    FROM students s
    WHERE s.parent_id = ${parents.id}
      AND s.deleted_at IS NULL
  )`,
  createdAt: parents.createdAt,
  updatedAt: parents.updatedAt,
};

@Injectable()
export class DrizzleParentRepository implements ParentRepository {
  constructor(@Inject(DB_CLIENT) private readonly dbClient: DbClient) {}

  async findMany(
    actor: ActorContext,
    query: ListParentsQuery,
  ): Promise<PaginatedRepoResult<ParentEntity>> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const conditions: SQL[] = [];

      if (query.branchId !== undefined) {
        conditions.push(eq(parents.branchId, query.branchId));
      }
      if (query.isActive !== undefined) {
        conditions.push(eq(parentUserAlias.isActive, query.isActive));
      }
      if (query.search && query.search.trim().length > 0) {
        const pattern = `%${query.search.trim()}%`;
        conditions.push(
          or(
            ilike(parentUserAlias.fullName, pattern),
            ilike(parentUserAlias.phoneWhatsapp, pattern),
            ilike(parentUserAlias.email, pattern),
            ilike(parents.phoneSecondary, pattern),
            sql`EXISTS (
              SELECT 1 FROM students s
              WHERE s.parent_id = ${parents.id}
                AND s.deleted_at IS NULL
                AND (
                  s.full_name ILIKE ${pattern}
                  OR s.nickname ILIKE ${pattern}
                  OR s.nis ILIKE ${pattern}
                )
            )`,
          )!,
        );
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
      const offset = (query.page - 1) * query.pageSize;

      const [countRow] = await tx
        .select({ total: sql<number>`COUNT(*)::int` })
        .from(parents)
        .innerJoin(parentUserAlias, eq(parents.userId, parentUserAlias.id))
        .where(whereClause);

      const rows = await tx
        .select(parentSelectFields)
        .from(parents)
        .innerJoin(parentUserAlias, eq(parents.userId, parentUserAlias.id))
        .innerJoin(branches, eq(parents.branchId, branches.id))
        .where(whereClause)
        .orderBy(asc(parentUserAlias.fullName))
        .limit(query.pageSize)
        .offset(offset);

      return {
        data: rows.map((row) => ({ ...row, childrenCount: Number(row.childrenCount) })),
        total: Number(countRow?.total ?? 0),
      };
    });
  }

  async findById(actor: ActorContext, id: string): Promise<ParentDetailEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select(parentSelectFields)
        .from(parents)
        .innerJoin(parentUserAlias, eq(parents.userId, parentUserAlias.id))
        .innerJoin(branches, eq(parents.branchId, branches.id))
        .where(eq(parents.id, id))
        .limit(1);

      if (!row) return null;
      const children = await fetchChildrenForParent(tx, row.id);
      return {
        ...row,
        childrenCount: Number(row.childrenCount),
        children,
      };
    });
  }

  async findByUserId(actor: ActorContext, userId: string): Promise<ParentDetailEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select(parentSelectFields)
        .from(parents)
        .innerJoin(parentUserAlias, eq(parents.userId, parentUserAlias.id))
        .innerJoin(branches, eq(parents.branchId, branches.id))
        .where(eq(parents.userId, userId))
        .limit(1);

      if (!row) return null;
      const children = await fetchChildrenForParent(tx, row.id);
      return {
        ...row,
        childrenCount: Number(row.childrenCount),
        children,
      };
    });
  }

  async createWithUser(
    actor: ActorContext,
    input: CreateParentRepoInput,
  ): Promise<ParentDetailEntity> {
    const createdParentId = await withRlsContext(this.dbClient.db, actor, async (tx) => {
      try {
        const [createdUser] = await tx
          .insert(users)
          .values({
            role: 'PARENT',
            branchId: input.branchId,
            fullName: input.fullName,
            phoneWhatsapp: input.phoneWhatsapp,
            email: input.email,
            // Staff-provisioned parent email is trusted so Google OAuth2 auto-links immediately.
            emailVerified: Boolean(input.email),
            isActive: input.isActive,
          })
          .returning({ id: users.id });

        if (!createdUser) {
          throw new Error('Failed to create parent user record.');
        }

        const [createdParent] = await tx
          .insert(parents)
          .values({
            userId: createdUser.id,
            branchId: input.branchId,
            phoneSecondary: input.phoneSecondary,
            address: input.address,
            notes: input.notes,
          })
          .returning({ id: parents.id });

        if (!createdParent) {
          throw new Error('Failed to create parent profile record.');
        }

        return createdParent.id;
      } catch (err) {
        mapUniqueViolationToError(err, {
          email: input.email,
          phoneWhatsapp: input.phoneWhatsapp,
        });
      }
    });

    const detail = await this.findById(actor, createdParentId);
    if (!detail) {
      throw new Error('Failed to reload created parent profile.');
    }
    return detail;
  }

  async updateWithUser(
    actor: ActorContext,
    id: string,
    input: UpdateParentRepoInput,
  ): Promise<ParentDetailEntity | null> {
    const updated = await withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [existing] = await tx
        .select({ id: parents.id, userId: parents.userId })
        .from(parents)
        .where(eq(parents.id, id))
        .limit(1);

      if (!existing) return false;

      const userPatch: Partial<typeof users.$inferInsert> = {};
      if (input.fullName !== undefined) userPatch.fullName = input.fullName;
      if (input.phoneWhatsapp !== undefined) userPatch.phoneWhatsapp = input.phoneWhatsapp;
      if (input.email !== undefined) {
        userPatch.email = input.email;
        userPatch.emailVerified = Boolean(input.email);
      }
      if (input.isActive !== undefined) userPatch.isActive = input.isActive;

      const parentPatch: Partial<typeof parents.$inferInsert> = {};
      if (input.phoneSecondary !== undefined) parentPatch.phoneSecondary = input.phoneSecondary;
      if (input.address !== undefined) parentPatch.address = input.address;
      if (input.notes !== undefined) parentPatch.notes = input.notes;

      try {
        if (Object.keys(userPatch).length > 0) {
          userPatch.updatedAt = new Date();
          await tx.update(users).set(userPatch).where(eq(users.id, existing.userId));
        }

        if (Object.keys(parentPatch).length > 0) {
          parentPatch.updatedAt = new Date();
          await tx.update(parents).set(parentPatch).where(eq(parents.id, existing.id));
        }
      } catch (err) {
        mapUniqueViolationToError(err, {
          email: input.email ?? null,
          phoneWhatsapp: input.phoneWhatsapp ?? null,
        });
      }

      return true;
    });

    if (!updated) return null;
    return this.findById(actor, id);
  }
}

export function normalizeStudentGender(gender: string | null): StudentGender | null {
  if (gender === 'L' || gender === 'P') return gender;
  return null;
}
