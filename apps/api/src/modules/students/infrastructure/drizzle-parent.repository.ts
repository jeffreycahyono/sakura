import { Inject, Injectable } from '@nestjs/common';
import {
  branches,
  curriculumGrades,
  parentMembers,
  parents,
  students,
  users,
  withRlsContext,
  withSystemAuthContext,
  type DbClient,
  type SakuraTx,
} from '@sakura/db';
import type { ListParentsQuery, StudentGender } from '@sakura/shared';
import { and, asc, desc, eq, ilike, inArray, isNull, ne, or, sql, type SQL } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import type { ActorContext } from '../../../common/auth/actor-context';
import { DB_CLIENT } from '../../../common/database/database.module';
import { UserContactAlreadyExistsError } from '../../organization/domain/organization.policies';
import {
  CannotRemoveLastParentMemberError,
  ParentMemberNotFoundError,
} from '../domain/students.policies';
import type {
  CreateParentMemberRepoInput,
  CreateParentRepoInput,
  PaginatedRepoResult,
  ParentChildSummaryEntity,
  ParentDetailEntity,
  ParentEntity,
  ParentListChildEntity,
  ParentMemberEntity,
  ParentMeEntity,
  ParentRepository,
  RemoveParentMemberRepoResult,
  UpdateParentMemberRepoInput,
  UpdateParentRepoInput,
} from '../domain/students.repositories';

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

async function fetchMembersByParentIds(
  tx: SakuraTx,
  parentIds: string[],
): Promise<Map<string, ParentMemberEntity[]>> {
  const map = new Map<string, ParentMemberEntity[]>();
  if (parentIds.length === 0) return map;

  const rows = await tx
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
    .where(inArray(parentMembers.parentId, parentIds))
    .orderBy(desc(parentMembers.isPrimaryContact), asc(parentMembers.createdAt), asc(parentMembers.id));

  for (const row of rows) {
    const list = map.get(row.parentId) ?? [];
    list.push(row);
    map.set(row.parentId, list);
  }
  return map;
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

async function fetchListChildrenByParentIds(
  tx: SakuraTx,
  parentIds: string[],
): Promise<Map<string, ParentListChildEntity[]>> {
  const map = new Map<string, ParentListChildEntity[]>();
  if (parentIds.length === 0) return map;

  const rows = await tx
    .select({
      parentId: students.parentId,
      id: students.id,
      fullName: students.fullName,
      nickname: students.nickname,
      status: students.status,
    })
    .from(students)
    .where(and(inArray(students.parentId, parentIds), isNull(students.deletedAt)))
    .orderBy(asc(students.fullName), asc(students.id));

  for (const row of rows) {
    const list = map.get(row.parentId) ?? [];
    list.push({
      id: row.id,
      fullName: row.fullName,
      nickname: row.nickname,
      status: row.status,
    });
    map.set(row.parentId, list);
  }
  return map;
}

function buildParentEntity(
  row: {
    id: string;
    branchId: string;
    branchCode: string;
    branchName: string;
    familyLabel: string | null;
    phoneSecondary: string | null;
    address: string | null;
    notes: string | null;
    childrenCount: number;
    createdAt: Date;
    updatedAt: Date;
  },
  members: ParentMemberEntity[],
  children: ParentListChildEntity[] = [],
): ParentEntity {
  const fallbackMember: ParentMemberEntity = members[0] ?? {
    id: row.id,
    parentId: row.id,
    userId: row.id,
    fullName: row.familyLabel ?? 'Wali Murid',
    phoneWhatsapp: null,
    email: null,
    emailVerified: false,
    isActive: true,
    lastLoginAt: null,
    relationship: 'GUARDIAN',
    isPrimaryContact: true,
    receiveWaNotifications: true,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
  const primaryMember = members.find((m) => m.isPrimaryContact) ?? fallbackMember;
  return {
    id: row.id,
    branchId: row.branchId,
    branchCode: row.branchCode,
    branchName: row.branchName,
    familyLabel: row.familyLabel,
    displayName: row.familyLabel ?? primaryMember.fullName,
    phoneSecondary: row.phoneSecondary,
    address: row.address,
    notes: row.notes,
    childrenCount: Number(row.childrenCount),
    children,
    membersCount: members.length,
    primaryMember,
    members,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

const householdSelectFields = {
  id: parents.id,
  branchId: parents.branchId,
  branchCode: branches.code,
  branchName: branches.name,
  familyLabel: parents.familyLabel,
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
        conditions.push(
          query.isActive
            ? sql`EXISTS (
                SELECT 1 FROM parent_members pm
                JOIN users u ON u.id = pm.user_id
                WHERE pm.parent_id = ${parents.id} AND u.is_active = TRUE
              )`
            : sql`NOT EXISTS (
                SELECT 1 FROM parent_members pm
                JOIN users u ON u.id = pm.user_id
                WHERE pm.parent_id = ${parents.id} AND u.is_active = TRUE
              )`,
        );
      }
      if (query.search && query.search.trim().length > 0) {
        const pattern = `%${query.search.trim()}%`;
        conditions.push(
          or(
            ilike(parents.familyLabel, pattern),
            ilike(parents.phoneSecondary, pattern),
            sql`EXISTS (
              SELECT 1 FROM parent_members pm
              JOIN users u ON u.id = pm.user_id
              WHERE pm.parent_id = ${parents.id}
                AND (
                  u.full_name ILIKE ${pattern}
                  OR u.phone_whatsapp ILIKE ${pattern}
                  OR u.email ILIKE ${pattern}
                )
            )`,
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
        .where(whereClause);

      const rows = await tx
        .select(householdSelectFields)
        .from(parents)
        .innerJoin(branches, eq(parents.branchId, branches.id))
        .where(whereClause)
        .orderBy(desc(parents.createdAt), asc(parents.id))
        .limit(query.pageSize)
        .offset(offset);

      const parentIds = rows.map((r) => r.id);
      const [memberMap, childrenMap] = await Promise.all([
        fetchMembersByParentIds(tx, parentIds),
        fetchListChildrenByParentIds(tx, parentIds),
      ]);

      return {
        data: rows.map((row) =>
          buildParentEntity(row, memberMap.get(row.id) ?? [], childrenMap.get(row.id) ?? []),
        ),
        total: Number(countRow?.total ?? 0),
      };
    });
  }

  async findById(actor: ActorContext, id: string): Promise<ParentDetailEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select(householdSelectFields)
        .from(parents)
        .innerJoin(branches, eq(parents.branchId, branches.id))
        .where(eq(parents.id, id))
        .limit(1);

      if (!row) return null;
      const [memberMap, children] = await Promise.all([
        fetchMembersByParentIds(tx, [row.id]),
        fetchChildrenForParent(tx, row.id),
      ]);
      const base = buildParentEntity(row, memberMap.get(row.id) ?? []);
      return { ...base, children };
    });
  }

  async findMeByUserId(actor: ActorContext, userId: string): Promise<ParentMeEntity | null> {
    const owned = await withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [membership] = await tx
        .select({
          id: parentMembers.id,
          parentId: parentMembers.parentId,
          userId: parentMembers.userId,
          fullName: users.fullName,
          phoneWhatsapp: users.phoneWhatsapp,
          email: users.email,
          emailVerified: users.emailVerified,
          relationship: parentMembers.relationship,
          isPrimaryContact: parentMembers.isPrimaryContact,
          receiveWaNotifications: parentMembers.receiveWaNotifications,
        })
        .from(parentMembers)
        .innerJoin(users, eq(parentMembers.userId, users.id))
        .where(eq(parentMembers.userId, userId))
        .orderBy(desc(parentMembers.isPrimaryContact), asc(parentMembers.createdAt))
        .limit(1);

      if (!membership) return null;

      const [household] = await tx
        .select({
          id: parents.id,
          branchId: parents.branchId,
          branchCode: branches.code,
          branchName: branches.name,
          familyLabel: parents.familyLabel,
          phoneSecondary: parents.phoneSecondary,
          address: parents.address,
        })
        .from(parents)
        .innerJoin(branches, eq(parents.branchId, branches.id))
        .where(eq(parents.id, membership.parentId))
        .limit(1);

      if (!household) return null;

      const children = await fetchChildrenForParent(tx, household.id);
      return { household, membership, children };
    });

    if (!owned) return null;

    // Fetch non-sensitive co-guardian summaries strictly scoped by the already RLS-verified parentId.
    // This keeps parent_members RLS policy completely non-recursive (no self-subquery).
    const coGuardians = await withSystemAuthContext(this.dbClient.db, async (tx) => {
      return tx
        .select({
          fullName: users.fullName,
          relationship: parentMembers.relationship,
          isPrimaryContact: parentMembers.isPrimaryContact,
        })
        .from(parentMembers)
        .innerJoin(users, eq(parentMembers.userId, users.id))
        .where(
          and(
            eq(parentMembers.parentId, owned.household.id),
            ne(parentMembers.userId, userId),
          ),
        )
        .orderBy(desc(parentMembers.isPrimaryContact), asc(parentMembers.createdAt));
    });

    return {
      ...owned.household,
      displayName: owned.household.familyLabel ?? owned.membership.fullName,
      currentMember: owned.membership,
      coGuardians,
      children: owned.children,
    };
  }

  async createWithUsers(
    actor: ActorContext,
    input: CreateParentRepoInput,
  ): Promise<ParentDetailEntity> {
    const createdParentId = await withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [createdParent] = await tx
        .insert(parents)
        .values({
          branchId: input.branchId,
          familyLabel: input.familyLabel,
          phoneSecondary: input.phoneSecondary,
          address: input.address,
          notes: input.notes,
        })
        .returning({ id: parents.id });

      if (!createdParent) {
        throw new Error('Failed to create parent household record.');
      }

      for (const member of input.members) {
        try {
          const [createdUser] = await tx
            .insert(users)
            .values({
              role: 'PARENT',
              branchId: input.branchId,
              fullName: member.fullName,
              phoneWhatsapp: member.phoneWhatsapp,
              email: member.email,
              // Staff-provisioned parent email is trusted so Google OAuth2 auto-links immediately.
              emailVerified: Boolean(member.email),
              isActive: member.isActive,
            })
            .returning({ id: users.id });

          if (!createdUser) {
            throw new Error('Failed to create parent user account.');
          }

          await tx.insert(parentMembers).values({
            parentId: createdParent.id,
            userId: createdUser.id,
            branchId: input.branchId,
            relationship: member.relationship,
            isPrimaryContact: member.isPrimaryContact,
            receiveWaNotifications: member.receiveWaNotifications,
          });
        } catch (err) {
          mapUniqueViolationToError(err, {
            email: member.email,
            phoneWhatsapp: member.phoneWhatsapp,
          });
        }
      }

      return createdParent.id;
    });

    const detail = await this.findById(actor, createdParentId);
    if (!detail) {
      throw new Error('Failed to reload created parent household.');
    }
    return detail;
  }

  async updateHousehold(
    actor: ActorContext,
    id: string,
    input: UpdateParentRepoInput,
  ): Promise<ParentDetailEntity | null> {
    const updated = await withRlsContext(this.dbClient.db, actor, async (tx) => {
      const patch: Partial<typeof parents.$inferInsert> = {
        updatedAt: new Date(),
      };
      if (input.familyLabel !== undefined) patch.familyLabel = input.familyLabel;
      if (input.phoneSecondary !== undefined) patch.phoneSecondary = input.phoneSecondary;
      if (input.address !== undefined) patch.address = input.address;
      if (input.notes !== undefined) patch.notes = input.notes;

      const [row] = await tx
        .update(parents)
        .set(patch)
        .where(eq(parents.id, id))
        .returning({ id: parents.id });
      return Boolean(row);
    });

    if (!updated) return null;
    return this.findById(actor, id);
  }

  async addMember(
    actor: ActorContext,
    parentId: string,
    branchId: string,
    input: CreateParentMemberRepoInput,
  ): Promise<ParentDetailEntity> {
    await withRlsContext(this.dbClient.db, actor, async (tx) => {
      try {
        if (input.isPrimaryContact) {
          await tx
            .update(parentMembers)
            .set({ isPrimaryContact: false, updatedAt: new Date() })
            .where(and(eq(parentMembers.parentId, parentId), eq(parentMembers.isPrimaryContact, true)));
        }

        const [createdUser] = await tx
          .insert(users)
          .values({
            role: 'PARENT',
            branchId,
            fullName: input.fullName,
            phoneWhatsapp: input.phoneWhatsapp,
            email: input.email,
            emailVerified: Boolean(input.email),
            isActive: input.isActive,
          })
          .returning({ id: users.id });

        if (!createdUser) {
          throw new Error('Failed to create parent member user account.');
        }

        await tx.insert(parentMembers).values({
          parentId,
          userId: createdUser.id,
          branchId,
          relationship: input.relationship,
          isPrimaryContact: input.isPrimaryContact,
          receiveWaNotifications: input.receiveWaNotifications,
        });
      } catch (err) {
        mapUniqueViolationToError(err, {
          email: input.email,
          phoneWhatsapp: input.phoneWhatsapp,
        });
      }
    });

    const detail = await this.findById(actor, parentId);
    if (!detail) {
      throw new Error('Failed to reload household after adding member.');
    }
    return detail;
  }

  async updateMember(
    actor: ActorContext,
    parentId: string,
    memberId: string,
    input: UpdateParentMemberRepoInput,
  ): Promise<ParentDetailEntity | null> {
    const updated = await withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [existing] = await tx
        .select()
        .from(parentMembers)
        .where(and(eq(parentMembers.id, memberId), eq(parentMembers.parentId, parentId)))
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

      const memberPatch: Partial<typeof parentMembers.$inferInsert> = {};
      if (input.relationship !== undefined) memberPatch.relationship = input.relationship;
      if (input.receiveWaNotifications !== undefined) {
        memberPatch.receiveWaNotifications = input.receiveWaNotifications;
      }

      try {
        if (input.isPrimaryContact === true && !existing.isPrimaryContact) {
          await tx
            .update(parentMembers)
            .set({ isPrimaryContact: false, updatedAt: new Date() })
            .where(and(eq(parentMembers.parentId, parentId), eq(parentMembers.isPrimaryContact, true)));
          memberPatch.isPrimaryContact = true;
        }

        if (Object.keys(userPatch).length > 0) {
          userPatch.updatedAt = new Date();
          await tx.update(users).set(userPatch).where(eq(users.id, existing.userId));
        }

        if (Object.keys(memberPatch).length > 0) {
          memberPatch.updatedAt = new Date();
          await tx.update(parentMembers).set(memberPatch).where(eq(parentMembers.id, existing.id));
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
    return this.findById(actor, parentId);
  }

  async removeMember(
    actor: ActorContext,
    parentId: string,
    memberId: string,
  ): Promise<RemoveParentMemberRepoResult | null> {
    const promotedId = await withRlsContext(this.dbClient.db, actor, async (tx) => {
      const members = await tx
        .select()
        .from(parentMembers)
        .where(eq(parentMembers.parentId, parentId))
        .orderBy(asc(parentMembers.createdAt), asc(parentMembers.id));

      const target = members.find((m) => m.id === memberId);
      if (!target) {
        throw new ParentMemberNotFoundError(memberId);
      }
      if (members.length <= 1) {
        throw new CannotRemoveLastParentMemberError();
      }

      await tx.delete(parentMembers).where(eq(parentMembers.id, target.id));

      let newlyPromotedId: string | null = null;
      if (target.isPrimaryContact) {
        const nextPrimary = members.find((m) => m.id !== target.id);
        if (nextPrimary) {
          await tx
            .update(parentMembers)
            .set({ isPrimaryContact: true, updatedAt: new Date() })
            .where(eq(parentMembers.id, nextPrimary.id));
          newlyPromotedId = nextPrimary.id;
        }
      }

      // If this PARENT user has no remaining family memberships, deactivate login safely
      const remainingLinks = await tx
        .select({ id: parentMembers.id })
        .from(parentMembers)
        .where(eq(parentMembers.userId, target.userId))
        .limit(1);

      if (remainingLinks.length === 0) {
        await tx
          .update(users)
          .set({ isActive: false, updatedAt: new Date() })
          .where(and(eq(users.id, target.userId), eq(users.role, 'PARENT')));
      }

      return newlyPromotedId;
    });

    const parent = await this.findById(actor, parentId);
    if (!parent) return null;

    const promotedPrimaryMember = promotedId
      ? (parent.members.find((m) => m.id === promotedId) ?? null)
      : null;

    return { parent, promotedPrimaryMember };
  }
}

export function normalizeStudentGender(gender: string | null): StudentGender | null {
  if (gender === 'L' || gender === 'P') return gender;
  return null;
}
