import { Inject, Injectable } from '@nestjs/common';
import {
  books,
  branches,
  curriculumGrades,
  parentMembers,
  parents,
  students,
  users,
  withRlsContext,
  type DbClient,
  type SakuraTx,
} from '@sakura/db';
import type { ListStudentsQuery } from '@sakura/shared';
import { and, asc, desc, eq, ilike, isNull, ne, or, sql, type SQL } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import type { ActorContext } from '../../../common/auth/actor-context';
import { DB_CLIENT } from '../../../common/database/database.module';
import { UserContactAlreadyExistsError } from '../../organization/domain/organization.policies';
import { StudentNisAlreadyExistsError } from '../domain/students.policies';
import type {
  CreateParentRepoInput,
  CreateStudentRepoInput,
  PaginatedRepoResult,
  ParentChildSummaryEntity,
  ParentMemberEntity,
  StudentDetailEntity,
  StudentEntity,
  StudentRepository,
  UpdateStudentRepoInput,
} from '../domain/students.repositories';
import { normalizeStudentGender } from './drizzle-parent.repository';

const primaryTeacherAlias = alias(users, 'student_primary_teacher');
const siblingTeacherAlias = alias(users, 'sibling_primary_teacher');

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

function mapUniqueConstraintError(
  err: unknown,
  ctx: { nis?: string | null; email?: string | null; phoneWhatsapp?: string | null },
): never {
  const violation = isPgUniqueViolation(err);
  if (violation) {
    if (violation.constraint?.includes('nis')) {
      throw new StudentNisAlreadyExistsError(ctx.nis ?? '');
    }
    if (violation.constraint?.includes('email')) {
      throw new UserContactAlreadyExistsError('email', ctx.email ?? '');
    }
    if (violation.constraint?.includes('phone')) {
      throw new UserContactAlreadyExistsError('phoneWhatsapp', ctx.phoneWhatsapp ?? '');
    }
  }
  throw err;
}

const studentSelectFields = {
  id: students.id,
  branchId: students.branchId,
  branchCode: branches.code,
  branchName: branches.name,
  parentId: students.parentId,
  parentFamilyLabel: parents.familyLabel,
  parentName: sql<string>`COALESCE(
    ${parents.familyLabel},
    (
      SELECT u.full_name
      FROM parent_members pm
      JOIN users u ON u.id = pm.user_id
      WHERE pm.parent_id = ${students.parentId}
      ORDER BY pm.is_primary_contact DESC, pm.created_at ASC
      LIMIT 1
    ),
    'Wali Murid'
  )`,
  parentPhoneWhatsapp: sql<string | null>`(
    SELECT u.phone_whatsapp
    FROM parent_members pm
    JOIN users u ON u.id = pm.user_id
    WHERE pm.parent_id = ${students.parentId}
    ORDER BY pm.is_primary_contact DESC, pm.created_at ASC
    LIMIT 1
  )`,
  parentMembersCount: sql<number>`(
    SELECT COUNT(*)::int
    FROM parent_members pm
    WHERE pm.parent_id = ${students.parentId}
  )`,
  primaryTeacherId: students.primaryTeacherId,
  primaryTeacherName: primaryTeacherAlias.fullName,
  primaryTeacherNickname: primaryTeacherAlias.nickname,
  nis: students.nis,
  fullName: students.fullName,
  nickname: students.nickname,
  gender: students.gender,
  birthDate: students.birthDate,
  formalSchoolName: students.formalSchoolName,
  schoolLevel: students.schoolLevel,
  formalSchoolGrade: students.formalSchoolGrade,
  activeSakamotoGradeId: students.activeSakamotoGradeId,
  activeSakamotoGradeCode: curriculumGrades.code,
  activeSakamotoGradeName: curriculumGrades.name,
  activeSakamotoGradeOrder: curriculumGrades.gradeOrder,
  activeSakamotoGradeColorHex: curriculumGrades.coverColorHex,
  bookLanguage: students.bookLanguage,
  classType: students.classType,
  status: students.status,
  joinedDate: students.joinedDate,
  uptTestedAt: students.uptTestedAt,
  isUptExempt: students.isUptExempt,
  uptNotes: students.uptNotes,
  uptWorksheetUrl: students.uptWorksheetUrl,
  startingBookId: students.startingBookId,
  startingBookCode: books.bookCode,
  startingBookTitle: books.title,
  sessionCreditBalance: students.sessionCreditBalance,
  rewardPointBalance: students.rewardPointBalance,
  createdAt: students.createdAt,
  updatedAt: students.updatedAt,
  deletedAt: students.deletedAt,
};

function mapStudentRow(row: {
  gender: string | null;
  activeSakamotoGradeOrder: number;
  parentMembersCount: number;
  sessionCreditBalance: number;
  rewardPointBalance: number;
  [key: string]: unknown;
}): StudentEntity {
  return {
    ...(row as unknown as StudentEntity),
    gender: normalizeStudentGender(row.gender),
    parentMembersCount: Math.max(1, Number(row.parentMembersCount)),
    activeSakamotoGradeOrder: Number(row.activeSakamotoGradeOrder),
    sessionCreditBalance: Number(row.sessionCreditBalance),
    rewardPointBalance: Number(row.rewardPointBalance),
  };
}

async function fetchHouseholdMembers(
  tx: SakuraTx,
  parentId: string,
): Promise<ParentMemberEntity[]> {
  return tx
    .select({
      id: parentMembers.id,
      parentId: parentMembers.parentId,
      userId: parentMembers.userId,
      fullName: users.fullName,
      phoneWhatsapp: users.phoneWhatsapp,
      email: users.email,
      emailVerified: users.emailVerified,
      isActive: users.isActive,
      lastLoginAt: users.lastLoginAt,
      relationship: parentMembers.relationship,
      isPrimaryContact: parentMembers.isPrimaryContact,
      receiveWaNotifications: parentMembers.receiveWaNotifications,
      createdAt: parentMembers.createdAt,
      updatedAt: parentMembers.updatedAt,
    })
    .from(parentMembers)
    .innerJoin(users, eq(parentMembers.userId, users.id))
    .where(eq(parentMembers.parentId, parentId))
    .orderBy(desc(parentMembers.isPrimaryContact), asc(parentMembers.createdAt), asc(parentMembers.id));
}

async function fetchSiblings(
  tx: SakuraTx,
  parentId: string,
  excludeStudentId: string,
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
      primaryTeacherName: siblingTeacherAlias.fullName,
      joinedDate: students.joinedDate,
      sessionCreditBalance: students.sessionCreditBalance,
      rewardPointBalance: students.rewardPointBalance,
    })
    .from(students)
    .innerJoin(curriculumGrades, eq(students.activeSakamotoGradeId, curriculumGrades.id))
    .leftJoin(siblingTeacherAlias, eq(students.primaryTeacherId, siblingTeacherAlias.id))
    .where(
      and(
        eq(students.parentId, parentId),
        ne(students.id, excludeStudentId),
        isNull(students.deletedAt),
      ),
    )
    .orderBy(asc(students.fullName));

  return rows.map((row) => ({
    ...row,
    sessionCreditBalance: Number(row.sessionCreditBalance),
    rewardPointBalance: Number(row.rewardPointBalance),
  }));
}

@Injectable()
export class DrizzleStudentRepository implements StudentRepository {
  constructor(@Inject(DB_CLIENT) private readonly dbClient: DbClient) {}

  async findMany(
    actor: ActorContext,
    query: ListStudentsQuery,
  ): Promise<PaginatedRepoResult<StudentEntity>> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const conditions: SQL[] = [];

      const allowDeleted = actor.role !== 'PARENT' && query.includeDeleted === true;
      if (!allowDeleted) {
        conditions.push(isNull(students.deletedAt));
      }

      if (query.branchId !== undefined) {
        conditions.push(eq(students.branchId, query.branchId));
      }
      if (query.parentId !== undefined) {
        conditions.push(eq(students.parentId, query.parentId));
      }
      if (query.onlyMyStudents && actor.userId) {
        conditions.push(eq(students.primaryTeacherId, actor.userId));
      } else if (query.primaryTeacherId !== undefined) {
        conditions.push(eq(students.primaryTeacherId, query.primaryTeacherId));
      }
      if (query.status !== undefined) {
        conditions.push(eq(students.status, query.status));
      }
      if (query.schoolLevel !== undefined) {
        conditions.push(eq(students.schoolLevel, query.schoolLevel));
      }
      if (query.activeSakamotoGradeId !== undefined) {
        conditions.push(eq(students.activeSakamotoGradeId, query.activeSakamotoGradeId));
      }
      if (query.bookLanguage !== undefined) {
        conditions.push(eq(students.bookLanguage, query.bookLanguage));
      }
      if (query.classType !== undefined) {
        conditions.push(eq(students.classType, query.classType));
      }
      if (query.search && query.search.trim().length > 0) {
        const pattern = `%${query.search.trim()}%`;
        conditions.push(
          or(
            ilike(students.fullName, pattern),
            ilike(students.nickname, pattern),
            ilike(students.nis, pattern),
            ilike(parents.familyLabel, pattern),
            sql`EXISTS (
              SELECT 1 FROM parent_members pm
              JOIN users u ON u.id = pm.user_id
              WHERE pm.parent_id = ${students.parentId}
                AND (
                  u.full_name ILIKE ${pattern}
                  OR u.phone_whatsapp ILIKE ${pattern}
                  OR u.email ILIKE ${pattern}
                )
            )`,
          )!,
        );
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
      const offset = (query.page - 1) * query.pageSize;

      const [countRow] = await tx
        .select({ total: sql<number>`COUNT(*)::int` })
        .from(students)
        .innerJoin(parents, eq(students.parentId, parents.id))
        .where(whereClause);

      const rows = await tx
        .select(studentSelectFields)
        .from(students)
        .innerJoin(branches, eq(students.branchId, branches.id))
        .innerJoin(parents, eq(students.parentId, parents.id))
        .innerJoin(curriculumGrades, eq(students.activeSakamotoGradeId, curriculumGrades.id))
        .leftJoin(books, eq(students.startingBookId, books.id))
        .leftJoin(primaryTeacherAlias, eq(students.primaryTeacherId, primaryTeacherAlias.id))
        .where(whereClause)
        .orderBy(asc(students.fullName))
        .limit(query.pageSize)
        .offset(offset);

      return {
        data: rows.map(mapStudentRow),
        total: Number(countRow?.total ?? 0),
      };
    });
  }

  async findById(
    actor: ActorContext,
    id: string,
    options?: { includeDeleted?: boolean },
  ): Promise<StudentDetailEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const conditions: SQL[] = [eq(students.id, id)];
      const allowDeleted = actor.role !== 'PARENT' && options?.includeDeleted === true;
      if (!allowDeleted) {
        conditions.push(isNull(students.deletedAt));
      }

      const [row] = await tx
        .select({
          ...studentSelectFields,
          parentPhoneSecondary: parents.phoneSecondary,
          parentAddress: parents.address,
        })
        .from(students)
        .innerJoin(branches, eq(students.branchId, branches.id))
        .innerJoin(parents, eq(students.parentId, parents.id))
        .innerJoin(curriculumGrades, eq(students.activeSakamotoGradeId, curriculumGrades.id))
        .leftJoin(books, eq(students.startingBookId, books.id))
        .leftJoin(primaryTeacherAlias, eq(students.primaryTeacherId, primaryTeacherAlias.id))
        .where(and(...conditions))
        .limit(1);

      if (!row) return null;

      const [members, siblings] = await Promise.all([
        fetchHouseholdMembers(tx, row.parentId),
        fetchSiblings(tx, row.parentId, row.id),
      ]);
      const base = mapStudentRow(row);

      return {
        ...base,
        parent: {
          id: row.parentId,
          familyLabel: row.parentFamilyLabel,
          displayName: row.parentFamilyLabel ?? members[0]?.fullName ?? row.parentName,
          phoneSecondary: row.parentPhoneSecondary,
          address: row.parentAddress,
          members,
        },
        siblings,
      };
    });
  }

  async findByNis(actor: ActorContext, nis: string): Promise<{ id: string; nis: string } | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select({ id: students.id, nis: students.nis })
        .from(students)
        .where(sql`UPPER(${students.nis}) = UPPER(${nis})`)
        .limit(1);
      if (!row || !row.nis) return null;
      return { id: row.id, nis: row.nis };
    });
  }

  async create(actor: ActorContext, input: CreateStudentRepoInput): Promise<StudentDetailEntity> {
    const createdId = await withRlsContext(this.dbClient.db, actor, async (tx) => {
      try {
        const [created] = await tx
          .insert(students)
          .values({
            branchId: input.branchId,
            parentId: input.parentId,
            primaryTeacherId: input.primaryTeacherId,
            nis: input.nis,
            fullName: input.fullName,
            nickname: input.nickname,
            gender: input.gender,
            birthDate: input.birthDate,
            formalSchoolName: input.formalSchoolName,
            schoolLevel: input.schoolLevel,
            formalSchoolGrade: input.formalSchoolGrade,
            activeSakamotoGradeId: input.activeSakamotoGradeId,
            bookLanguage: input.bookLanguage,
            classType: input.classType,
            status: input.status,
            joinedDate: input.joinedDate,
            uptTestedAt: input.uptTestedAt,
            isUptExempt: input.isUptExempt,
            uptNotes: input.uptNotes,
            uptWorksheetUrl: input.uptWorksheetUrl,
            startingBookId: input.startingBookId,
          })
          .returning({ id: students.id });

        if (!created) {
          throw new Error('Failed to create student record.');
        }
        return created.id;
      } catch (err) {
        mapUniqueConstraintError(err, { nis: input.nis });
      }
    });

    const detail = await this.findById(actor, createdId, { includeDeleted: true });
    if (!detail) {
      throw new Error('Failed to reload created student record.');
    }
    return detail;
  }

  async createWithNewParent(
    actor: ActorContext,
    newParent: CreateParentRepoInput,
    student: Omit<CreateStudentRepoInput, 'parentId'>,
  ): Promise<StudentDetailEntity> {
    const createdId = await withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [createdParent] = await tx
        .insert(parents)
        .values({
          branchId: newParent.branchId,
          familyLabel: newParent.familyLabel,
          phoneSecondary: newParent.phoneSecondary,
          address: newParent.address,
          notes: newParent.notes,
        })
        .returning({ id: parents.id });

      if (!createdParent) {
        throw new Error('Failed to create parent household record.');
      }

      for (const member of newParent.members) {
        try {
          const [createdUser] = await tx
            .insert(users)
            .values({
              role: 'PARENT',
              branchId: newParent.branchId,
              fullName: member.fullName,
              phoneWhatsapp: member.phoneWhatsapp,
              email: member.email,
              // Trusted staff-provisioned email enables instant Google OAuth2 auto-linking.
              emailVerified: Boolean(member.email),
              isActive: member.isActive,
            })
            .returning({ id: users.id });

          if (!createdUser) {
            throw new Error('Failed to create parent user record.');
          }

          await tx.insert(parentMembers).values({
            parentId: createdParent.id,
            userId: createdUser.id,
            branchId: newParent.branchId,
            relationship: member.relationship,
            isPrimaryContact: member.isPrimaryContact,
            receiveWaNotifications: member.receiveWaNotifications,
          });
        } catch (err) {
          mapUniqueConstraintError(err, {
            email: member.email,
            phoneWhatsapp: member.phoneWhatsapp,
          });
        }
      }

      try {
        const [createdStudent] = await tx
          .insert(students)
          .values({
            branchId: student.branchId,
            parentId: createdParent.id,
            primaryTeacherId: student.primaryTeacherId,
            nis: student.nis,
            fullName: student.fullName,
            nickname: student.nickname,
            gender: student.gender,
            birthDate: student.birthDate,
            formalSchoolName: student.formalSchoolName,
            schoolLevel: student.schoolLevel,
            formalSchoolGrade: student.formalSchoolGrade,
            activeSakamotoGradeId: student.activeSakamotoGradeId,
            bookLanguage: student.bookLanguage,
            classType: student.classType,
            status: student.status,
            joinedDate: student.joinedDate,
            uptTestedAt: student.uptTestedAt,
            isUptExempt: student.isUptExempt,
            uptNotes: student.uptNotes,
            uptWorksheetUrl: student.uptWorksheetUrl,
            startingBookId: student.startingBookId,
          })
          .returning({ id: students.id });

        if (!createdStudent) {
          throw new Error('Failed to create student record.');
        }

        return createdStudent.id;
      } catch (err) {
        mapUniqueConstraintError(err, { nis: student.nis });
      }
    });

    const detail = await this.findById(actor, createdId, { includeDeleted: true });
    if (!detail) {
      throw new Error('Failed to reload created student record.');
    }
    return detail;
  }

  async update(
    actor: ActorContext,
    id: string,
    input: UpdateStudentRepoInput,
  ): Promise<StudentDetailEntity | null> {
    const updatedId = await withRlsContext(this.dbClient.db, actor, async (tx) => {
      const patch: Partial<typeof students.$inferInsert> = {
        updatedAt: new Date(),
      };
      if (input.parentId !== undefined) patch.parentId = input.parentId;
      if (input.primaryTeacherId !== undefined) patch.primaryTeacherId = input.primaryTeacherId;
      if (input.nis !== undefined) patch.nis = input.nis;
      if (input.fullName !== undefined) patch.fullName = input.fullName;
      if (input.nickname !== undefined) patch.nickname = input.nickname;
      if (input.gender !== undefined) patch.gender = input.gender;
      if (input.birthDate !== undefined) patch.birthDate = input.birthDate;
      if (input.formalSchoolName !== undefined) patch.formalSchoolName = input.formalSchoolName;
      if (input.schoolLevel !== undefined) patch.schoolLevel = input.schoolLevel;
      if (input.formalSchoolGrade !== undefined) patch.formalSchoolGrade = input.formalSchoolGrade;
      if (input.activeSakamotoGradeId !== undefined) {
        patch.activeSakamotoGradeId = input.activeSakamotoGradeId;
      }
      if (input.bookLanguage !== undefined) patch.bookLanguage = input.bookLanguage;
      if (input.classType !== undefined) patch.classType = input.classType;
      if (input.status !== undefined) patch.status = input.status;
      if (input.joinedDate !== undefined) patch.joinedDate = input.joinedDate;
      if (input.uptTestedAt !== undefined) patch.uptTestedAt = input.uptTestedAt;
      if (input.isUptExempt !== undefined) patch.isUptExempt = input.isUptExempt;
      if (input.uptNotes !== undefined) patch.uptNotes = input.uptNotes;
      if (input.uptWorksheetUrl !== undefined) patch.uptWorksheetUrl = input.uptWorksheetUrl;
      if (input.startingBookId !== undefined) patch.startingBookId = input.startingBookId;

      try {
        const [updated] = await tx
          .update(students)
          .set(patch)
          .where(eq(students.id, id))
          .returning({ id: students.id });
        return updated?.id ?? null;
      } catch (err) {
        mapUniqueConstraintError(err, { nis: input.nis ?? null });
      }
    });

    if (!updatedId) return null;
    return this.findById(actor, updatedId, { includeDeleted: true });
  }

  async softDelete(actor: ActorContext, id: string): Promise<boolean> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const now = new Date();
      const [updated] = await tx
        .update(students)
        .set({ deletedAt: now, updatedAt: now })
        .where(and(eq(students.id, id), isNull(students.deletedAt)))
        .returning({ id: students.id });
      return Boolean(updated);
    });
  }

  async restore(actor: ActorContext, id: string): Promise<StudentDetailEntity | null> {
    const restoredId = await withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [updated] = await tx
        .update(students)
        .set({ deletedAt: null, updatedAt: new Date() })
        .where(eq(students.id, id))
        .returning({ id: students.id });
      return updated?.id ?? null;
    });

    if (!restoredId) return null;
    return this.findById(actor, restoredId, { includeDeleted: false });
  }
}
