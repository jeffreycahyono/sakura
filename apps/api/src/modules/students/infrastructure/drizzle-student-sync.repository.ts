import { Inject, Injectable } from '@nestjs/common';
import {
  curriculumGrades,
  parentMembers,
  parents,
  students,
  studentSyncProfiles,
  studentSyncRuns,
  users,
  withRlsContext,
  withSystemAuthContext,
  type DbClient,
} from '@sakura/db';
import {
  formatTodayJakartaIsoDate,
  parseGoogleSheetUrl,
  type StudentGender,
  type StudentSyncProfileDto,
  type StudentSyncRunDto,
  type SyncExistingParentRef,
  type SyncExternalConflicts,
  type SyncSourceType,
  type UpsertStudentSyncProfileInput,
} from '@sakura/shared';
import { and, asc, desc, eq, inArray, ne, sql } from 'drizzle-orm';
import type { ActorContext } from '../../../common/auth/actor-context';
import { DB_CLIENT } from '../../../common/database/database.module';
import type {
  BranchSyncSnapshot,
  CommitSyncPlanResult,
  CommitSyncRowPlan,
  StudentSyncRepository,
} from '../domain/student-sync.ports';

function normalizeGender(raw: string | null): StudentGender | null {
  if (raw === 'L' || raw === 'P') return raw;
  return null;
}

function mapProfileRow(row: typeof studentSyncProfiles.$inferSelect): StudentSyncProfileDto {
  return {
    id: row.id,
    branchId: row.branchId,
    name: row.name,
    sourceType: row.sourceType as SyncSourceType,
    googleSheetUrl: row.googleSheetUrl,
    googleSpreadsheetId: row.googleSpreadsheetId,
    googleSheetName: row.googleSheetName,
    googleSheetGid: row.googleSheetGid,
    headerRowIndex: Number(row.headerRowIndex),
    columnMapping: row.columnMapping ?? {},
    onlyActiveAndLeave: row.onlyActiveAndLeave,
    lastSyncedAt: row.lastSyncedAt ? row.lastSyncedAt.toISOString() : null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

@Injectable()
export class DrizzleStudentSyncRepository implements StudentSyncRepository {
  constructor(@Inject(DB_CLIENT) private readonly dbClient: DbClient) {}

  async getProfile(actor: ActorContext, branchId: string): Promise<StudentSyncProfileDto | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select()
        .from(studentSyncProfiles)
        .where(
          and(
            eq(studentSyncProfiles.branchId, branchId),
            eq(studentSyncProfiles.name, 'Default'),
          ),
        )
        .limit(1);
      return row ? mapProfileRow(row) : null;
    });
  }

  async upsertProfile(
    actor: ActorContext,
    branchId: string,
    input: UpsertStudentSyncProfileInput,
  ): Promise<StudentSyncProfileDto> {
    const parsedUrl = input.googleSheetUrl ? parseGoogleSheetUrl(input.googleSheetUrl) : null;
    const spreadsheetId = input.googleSpreadsheetId ?? parsedUrl?.spreadsheetId ?? null;
    const gid = input.googleSheetGid ?? parsedUrl?.gid ?? null;

    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .insert(studentSyncProfiles)
        .values({
          branchId,
          name: input.name ?? 'Default',
          sourceType: input.sourceType ?? 'GOOGLE_SHEET',
          googleSheetUrl: input.googleSheetUrl ?? null,
          googleSpreadsheetId: spreadsheetId,
          googleSheetName: input.googleSheetName ?? null,
          googleSheetGid: gid,
          headerRowIndex: input.headerRowIndex ?? 1,
          columnMapping: input.columnMapping ?? {},
          onlyActiveAndLeave: input.onlyActiveAndLeave ?? true,
          updatedByUserId: actor.userId,
        })
        .onConflictDoUpdate({
          target: [studentSyncProfiles.branchId, studentSyncProfiles.name],
          set: {
            sourceType: input.sourceType ?? 'GOOGLE_SHEET',
            googleSheetUrl: input.googleSheetUrl ?? null,
            googleSpreadsheetId: spreadsheetId,
            googleSheetName: input.googleSheetName ?? null,
            googleSheetGid: gid,
            headerRowIndex: input.headerRowIndex ?? 1,
            columnMapping: input.columnMapping ?? {},
            onlyActiveAndLeave: input.onlyActiveAndLeave ?? true,
            updatedByUserId: actor.userId,
            updatedAt: new Date(),
          },
        })
        .returning();
      return mapProfileRow(row!);
    });
  }

  async listRecentRuns(
    actor: ActorContext,
    branchId: string,
    limit = 10,
  ): Promise<StudentSyncRunDto[]> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const rows = await tx
        .select({
          run: studentSyncRuns,
          executedByName: users.fullName,
        })
        .from(studentSyncRuns)
        .leftJoin(users, eq(users.id, studentSyncRuns.executedByUserId))
        .where(eq(studentSyncRuns.branchId, branchId))
        .orderBy(desc(studentSyncRuns.createdAt))
        .limit(limit);

      return rows.map(({ run, executedByName }) => ({
        id: run.id,
        branchId: run.branchId,
        profileId: run.profileId,
        executedByUserId: run.executedByUserId,
        executedByName: executedByName ?? null,
        sourceType: run.sourceType as SyncSourceType,
        sourceLabel: run.sourceLabel,
        usedAiAssist: run.usedAiAssist,
        totalRows: run.totalRows,
        createdCount: run.createdCount,
        updatedCount: run.updatedCount,
        unchangedCount: run.unchangedCount,
        skippedCount: run.skippedCount,
        failedCount: run.failedCount,
        autoFixedCount: run.autoFixedCount,
        warningsConfirmedCount: run.warningsConfirmedCount,
        createdAt: run.createdAt.toISOString(),
      }));
    });
  }

  async loadBranchSyncSnapshot(actor: ActorContext, branchId: string): Promise<BranchSyncSnapshot> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [grades, teachers, studentRows, parentRows, memberRows] = await Promise.all([
        tx.select().from(curriculumGrades).orderBy(asc(curriculumGrades.gradeOrder)),
        tx
          .select({
            id: users.id,
            fullName: users.fullName,
            nickname: users.nickname,
            isActive: users.isActive,
          })
          .from(users)
          .where(and(eq(users.branchId, branchId), eq(users.role, 'TEACHER'))),
        tx
          .select({
            student: students,
            gradeCode: curriculumGrades.code,
          })
          .from(students)
          .innerJoin(curriculumGrades, eq(curriculumGrades.id, students.activeSakamotoGradeId))
          .where(eq(students.branchId, branchId)),
        tx.select().from(parents).where(eq(parents.branchId, branchId)),
        tx
          .select({
            member: parentMembers,
            user: {
              fullName: users.fullName,
              phoneWhatsapp: users.phoneWhatsapp,
              email: users.email,
              lastLoginAt: users.lastLoginAt,
            },
          })
          .from(parentMembers)
          .innerJoin(users, eq(users.id, parentMembers.userId))
          .where(eq(parentMembers.branchId, branchId))
          .orderBy(desc(parentMembers.isPrimaryContact), asc(parentMembers.createdAt)),
      ]);

      const membersByParent = new Map<string, SyncExistingParentRef['members']>();
      for (const { member, user } of memberRows) {
        const list = membersByParent.get(member.parentId) ?? [];
        list.push({
          id: member.id,
          userId: member.userId,
          fullName: user.fullName,
          phoneWhatsapp: user.phoneWhatsapp,
          email: user.email,
          relationship: member.relationship,
          isPrimaryContact: member.isPrimaryContact,
          receiveWaNotifications: member.receiveWaNotifications,
          lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
        });
        membersByParent.set(member.parentId, list);
      }

      const studentNamesByParent = new Map<string, string[]>();
      for (const { student } of studentRows) {
        if (student.deletedAt) continue;
        const list = studentNamesByParent.get(student.parentId) ?? [];
        list.push(student.fullName);
        studentNamesByParent.set(student.parentId, list);
      }

      return {
        curriculumGrades: grades.map((g) => ({
          id: g.id,
          code: g.code,
          name: g.name,
          schoolLevel: g.schoolLevel,
          gradeOrder: Number(g.gradeOrder),
        })),
        branchTeachers: teachers,
        existingStudents: studentRows.map(({ student, gradeCode }) => ({
          id: student.id,
          parentId: student.parentId,
          nis: student.nis,
          fullName: student.fullName,
          nickname: student.nickname,
          gender: normalizeGender(student.gender),
          birthDate: student.birthDate,
          formalSchoolName: student.formalSchoolName,
          schoolLevel: student.schoolLevel,
          formalSchoolGrade: student.formalSchoolGrade,
          activeSakamotoGradeId: student.activeSakamotoGradeId,
          activeSakamotoGradeCode: gradeCode,
          bookLanguage: student.bookLanguage,
          classType: student.classType,
          status: student.status,
          joinedDate: student.joinedDate,
          primaryTeacherId: student.primaryTeacherId,
          deletedAt: student.deletedAt ? student.deletedAt.toISOString() : null,
        })),
        existingParents: parentRows.map((p) => ({
          id: p.id,
          familyLabel: p.familyLabel,
          phoneSecondary: p.phoneSecondary,
          address: p.address,
          notes: p.notes,
          members: membersByParent.get(p.id) ?? [],
          studentNames: studentNamesByParent.get(p.id) ?? [],
        })),
      };
    });
  }

  async findExternalConflicts(
    branchId: string,
    input: { nises: string[]; phones: string[]; emails: string[] },
  ): Promise<SyncExternalConflicts> {
    const nisesSet = new Set<string>();
    const phonesMap = new Map<string, 'STAFF' | 'OTHER_BRANCH_PARENT'>();
    const emailsMap = new Map<string, 'STAFF' | 'OTHER_BRANCH_PARENT'>();

    const uniqueNises = [...new Set(input.nises.map((n) => n.toUpperCase()).filter(Boolean))];
    const uniquePhones = [...new Set(input.phones.filter(Boolean))];
    const uniqueEmails = [...new Set(input.emails.map((e) => e.toLowerCase()).filter(Boolean))];

    if (uniqueNises.length === 0 && uniquePhones.length === 0 && uniqueEmails.length === 0) {
      return { nises: nisesSet, phones: phonesMap, emails: emailsMap };
    }

    await withSystemAuthContext(this.dbClient.db, async (tx) => {
      if (uniqueNises.length > 0) {
        const conflictStudents = await tx
          .select({ nis: students.nis })
          .from(students)
          .where(
            and(
              ne(students.branchId, branchId),
              inArray(sql`UPPER(${students.nis})`, uniqueNises),
            ),
          );
        for (const row of conflictStudents) {
          if (row.nis) nisesSet.add(row.nis.toUpperCase());
        }
      }

      if (uniquePhones.length > 0) {
        const phoneUsers = await tx
          .select({
            phoneWhatsapp: users.phoneWhatsapp,
            role: users.role,
            branchId: users.branchId,
          })
          .from(users)
          .where(inArray(users.phoneWhatsapp, uniquePhones));
        for (const u of phoneUsers) {
          if (!u.phoneWhatsapp) continue;
          if (u.role !== 'PARENT') {
            phonesMap.set(u.phoneWhatsapp, 'STAFF');
          } else if (u.branchId && u.branchId !== branchId) {
            phonesMap.set(u.phoneWhatsapp, 'OTHER_BRANCH_PARENT');
          }
        }
      }

      if (uniqueEmails.length > 0) {
        const emailUsers = await tx
          .select({
            email: users.email,
            role: users.role,
            branchId: users.branchId,
          })
          .from(users)
          .where(inArray(sql`LOWER(${users.email})`, uniqueEmails));
        for (const u of emailUsers) {
          if (!u.email) continue;
          const lower = u.email.toLowerCase();
          if (u.role !== 'PARENT') {
            emailsMap.set(lower, 'STAFF');
          } else if (u.branchId && u.branchId !== branchId) {
            emailsMap.set(lower, 'OTHER_BRANCH_PARENT');
          }
        }
      }
    });

    return { nises: nisesSet, phones: phonesMap, emails: emailsMap };
  }

  async commitSyncPlan(
    actor: ActorContext,
    branchId: string,
    meta: {
      profileId: string | null;
      sourceType: SyncSourceType;
      sourceLabel: string;
      usedAiAssist: boolean;
    },
    rows: CommitSyncRowPlan[],
  ): Promise<CommitSyncPlanResult> {
    const todayIso = formatTodayJakartaIsoDate(new Date());

    // Process anchor household rows before dependent sibling rows
    const orderedRows = [...rows].sort((a, b) => {
      const aDep = a.parentResolution.mode === 'GROUP_WITH_BATCH_ROW' ? 1 : 0;
      const bDep = b.parentResolution.mode === 'GROUP_WITH_BATCH_ROW' ? 1 : 0;
      if (aDep !== bDep) return aDep - bDep;
      return a.rowNumber - b.rowNumber;
    });

    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const batchParentIdsByRow = new Map<number, string>();
      const resultsByRow = new Map<number, CommitSyncPlanResult['results'][number]>();

      let createdCount = 0;
      let updatedCount = 0;
      let householdsCreatedCount = 0;
      let siblingsLinkedCount = 0;
      let unchangedCount = 0;
      let skippedCount = 0;
      let failedCount = 0;
      let autoFixedCount = 0;
      let warningsConfirmedCount = 0;

      for (const row of orderedRows) {
        autoFixedCount += row.autoFixCount;
        warningsConfirmedCount += row.warningsConfirmedCount;

        if (row.errorMessage) {
          failedCount++;
          resultsByRow.set(row.rowNumber, {
            rowNumber: row.rowNumber,
            studentName: row.draft.fullName || `Baris ${row.rowNumber}`,
            nis: row.draft.nis,
            outcome: 'FAILED',
            studentId: row.matchedStudentId,
            parentId: null,
            errorMessage: row.errorMessage,
          });
          continue;
        }

        if (row.action === 'SKIP') {
          skippedCount++;
          resultsByRow.set(row.rowNumber, {
            rowNumber: row.rowNumber,
            studentName: row.draft.fullName || `Baris ${row.rowNumber}`,
            nis: row.draft.nis,
            outcome: 'SKIPPED',
            studentId: row.matchedStudentId,
            parentId: null,
            errorMessage: null,
          });
          continue;
        }

        if (row.action === 'UNCHANGED') {
          unchangedCount++;
          resultsByRow.set(row.rowNumber, {
            rowNumber: row.rowNumber,
            studentName: row.draft.fullName,
            nis: row.draft.nis,
            outcome: 'UNCHANGED',
            studentId: row.matchedStudentId,
            parentId: row.parentResolution.parentId ?? null,
            errorMessage: null,
          });
          continue;
        }

        const spName = `sp_sync_row_${row.rowNumber}`;
        await tx.execute(sql.raw(`SAVEPOINT ${spName}`));
        try {
          if (row.action === 'CREATE') {
            let parentId: string;
            if (row.parentResolution.mode === 'LINK_EXISTING_HOUSEHOLD' && row.parentResolution.parentId) {
              parentId = row.parentResolution.parentId;
              siblingsLinkedCount++;
            } else if (
              row.parentResolution.mode === 'GROUP_WITH_BATCH_ROW' &&
              row.parentResolution.anchorRowNumber
            ) {
              const anchorParentId = batchParentIdsByRow.get(row.parentResolution.anchorRowNumber);
              if (!anchorParentId) {
                throw new Error(
                  `Baris induk keluarga (#${row.parentResolution.anchorRowNumber}) gagal dibuat sehingga baris saudara tidak dapat ditautkan.`,
                );
              }
              parentId = anchorParentId;
              siblingsLinkedCount++;
            } else {
              // CREATE_NEW_HOUSEHOLD with eager user creation
              const [createdParent] = await tx
                .insert(parents)
                .values({
                  branchId,
                  familyLabel: row.draft.householdFamilyLabel ?? null,
                  phoneSecondary: row.draft.phoneSecondary ?? null,
                  address: row.draft.address ?? null,
                  notes: row.draft.notes ?? null,
                })
                .returning({ id: parents.id });
              parentId = createdParent!.id;
              householdsCreatedCount++;

              const validMembers = row.draft.parentMembers.filter(
                (m) => m.fullName.trim().length >= 2 && Boolean(m.phoneWhatsapp),
              );
              const hasPrimary = validMembers.some((m) => m.isPrimaryContact);
              for (let idx = 0; idx < validMembers.length; idx++) {
                const member = validMembers[idx]!;
                const [createdUser] = await tx
                  .insert(users)
                  .values({
                    branchId,
                    role: 'PARENT',
                    fullName: member.fullName.trim(),
                    phoneWhatsapp: member.phoneWhatsapp,
                    email: member.email ?? null,
                    emailVerified: Boolean(member.email),
                    isActive: true,
                  })
                  .returning({ id: users.id });

                await tx.insert(parentMembers).values({
                  parentId,
                  userId: createdUser!.id,
                  branchId,
                  relationship: member.relationship,
                  isPrimaryContact: hasPrimary ? member.isPrimaryContact : idx === 0,
                  receiveWaNotifications: member.receiveWaNotifications,
                });
              }

              batchParentIdsByRow.set(row.rowNumber, parentId);
            }

            const [createdStudent] = await tx
              .insert(students)
              .values({
                branchId,
                parentId,
                primaryTeacherId: row.draft.primaryTeacherId ?? null,
                nis: row.draft.nis ?? null,
                fullName: row.draft.fullName,
                nickname: row.draft.nickname ?? null,
                gender: row.draft.gender ?? null,
                birthDate: row.draft.birthDate ?? null,
                formalSchoolName: row.draft.formalSchoolName ?? null,
                schoolLevel: row.draft.schoolLevel!,
                formalSchoolGrade: row.draft.formalSchoolGrade!,
                activeSakamotoGradeId: row.draft.activeSakamotoGradeId!,
                bookLanguage: row.draft.bookLanguage ?? (row.draft.schoolLevel === 'TK' ? 'BILINGUAL' : 'ID'),
                classType: row.draft.classType,
                status: row.draft.status,
                joinedDate: row.draft.joinedDate ?? todayIso,
                isUptExempt: true,
                uptTestedAt: null,
                uptNotes: row.draft.uptNotes ?? 'Migrasi data siswa cabang',
              })
              .returning({ id: students.id });

            await tx.execute(sql.raw(`RELEASE SAVEPOINT ${spName}`));
            createdCount++;
            resultsByRow.set(row.rowNumber, {
              rowNumber: row.rowNumber,
              studentName: row.draft.fullName,
              nis: row.draft.nis,
              outcome: 'CREATED',
              studentId: createdStudent!.id,
              parentId,
              errorMessage: null,
            });
          } else {
            // UPDATE
            if (!row.matchedStudentId) {
              throw new Error('ID siswa yang akan diperbarui tidak ditemukan.');
            }
            const updatePayload: Partial<typeof students.$inferInsert> = {
              nis: row.draft.nis ?? null,
              fullName: row.draft.fullName,
              nickname: row.draft.nickname ?? null,
              gender: row.draft.gender ?? null,
              birthDate: row.draft.birthDate ?? null,
              formalSchoolName: row.draft.formalSchoolName ?? null,
              classType: row.draft.classType,
              status: row.draft.status,
              primaryTeacherId: row.draft.primaryTeacherId ?? null,
              updatedAt: new Date(),
            };
            if (row.draft.schoolLevel) updatePayload.schoolLevel = row.draft.schoolLevel;
            if (row.draft.formalSchoolGrade) updatePayload.formalSchoolGrade = row.draft.formalSchoolGrade;
            if (row.draft.activeSakamotoGradeId) {
              updatePayload.activeSakamotoGradeId = row.draft.activeSakamotoGradeId;
            }
            if (row.draft.bookLanguage) updatePayload.bookLanguage = row.draft.bookLanguage;
            if (row.restoreSoftDeleted) updatePayload.deletedAt = null;

            await tx
              .update(students)
              .set(updatePayload)
              .where(and(eq(students.id, row.matchedStudentId), eq(students.branchId, branchId)));

            const parentId = row.parentResolution.parentId ?? null;
            if (parentId) {
              await tx
                .update(parents)
                .set({
                  address: row.draft.address ?? null,
                  phoneSecondary: row.draft.phoneSecondary ?? null,
                  updatedAt: new Date(),
                })
                .where(and(eq(parents.id, parentId), eq(parents.branchId, branchId)));

              // Update primary parent member contact only if not opted out
              const nextPrimary = row.draft.parentMembers[0];
              if (!row.keepExistingParentContact && nextPrimary) {
                const [existingPrimary] = await tx
                  .select({
                    userId: parentMembers.userId,
                    phoneWhatsapp: users.phoneWhatsapp,
                    email: users.email,
                    fullName: users.fullName,
                  })
                  .from(parentMembers)
                  .innerJoin(users, eq(users.id, parentMembers.userId))
                  .where(
                    and(
                      eq(parentMembers.parentId, parentId),
                      eq(parentMembers.isPrimaryContact, true),
                    ),
                  )
                  .limit(1);

                if (existingPrimary) {
                  const userPatch: Partial<typeof users.$inferInsert> = { updatedAt: new Date() };
                  let shouldUpdateUser = false;
                  if (nextPrimary.phoneWhatsapp && nextPrimary.phoneWhatsapp !== existingPrimary.phoneWhatsapp) {
                    userPatch.phoneWhatsapp = nextPrimary.phoneWhatsapp;
                    shouldUpdateUser = true;
                  }
                  if (nextPrimary.email && nextPrimary.email !== existingPrimary.email) {
                    userPatch.email = nextPrimary.email;
                    userPatch.emailVerified = true;
                    shouldUpdateUser = true;
                  }
                  if (
                    nextPrimary.fullName.trim().length >= 2 &&
                    nextPrimary.fullName !== existingPrimary.fullName
                  ) {
                    userPatch.fullName = nextPrimary.fullName.trim();
                    shouldUpdateUser = true;
                  }
                  if (shouldUpdateUser) {
                    await tx.update(users).set(userPatch).where(eq(users.id, existingPrimary.userId));
                  }
                }
              }
            }

            await tx.execute(sql.raw(`RELEASE SAVEPOINT ${spName}`));
            updatedCount++;
            resultsByRow.set(row.rowNumber, {
              rowNumber: row.rowNumber,
              studentName: row.draft.fullName,
              nis: row.draft.nis,
              outcome: 'UPDATED',
              studentId: row.matchedStudentId,
              parentId,
              errorMessage: null,
            });
          }
        } catch (err) {
          await tx.execute(sql.raw(`ROLLBACK TO SAVEPOINT ${spName}`));
          await tx.execute(sql.raw(`RELEASE SAVEPOINT ${spName}`));
          failedCount++;
          const pgCode =
            err && typeof err === 'object' && 'code' in err
              ? String((err as { code?: unknown }).code)
              : '';
          const message =
            pgCode === '23505'
              ? 'Terjadi bentrok data unik (NIS / No WA / Email sudah terdaftar).'
              : err instanceof Error
                ? err.message
                : 'Gagal menyimpan baris ini ke database.';
          resultsByRow.set(row.rowNumber, {
            rowNumber: row.rowNumber,
            studentName: row.draft.fullName || `Baris ${row.rowNumber}`,
            nis: row.draft.nis,
            outcome: 'FAILED',
            studentId: row.matchedStudentId,
            parentId: null,
            errorMessage: message,
          });
        }
      }

      const orderedResults = [...resultsByRow.values()].sort((a, b) => a.rowNumber - b.rowNumber);

      const [run] = await tx
        .insert(studentSyncRuns)
        .values({
          branchId,
          profileId: meta.profileId,
          executedByUserId: actor.userId!,
          sourceType: meta.sourceType,
          sourceLabel: meta.sourceLabel,
          usedAiAssist: meta.usedAiAssist,
          totalRows: rows.length,
          createdCount,
          updatedCount,
          unchangedCount,
          skippedCount,
          failedCount,
          autoFixedCount,
          warningsConfirmedCount,
          summaryJson: {
            householdsCreatedCount,
            siblingsLinkedCount,
          },
        })
        .returning({ id: studentSyncRuns.id });

      if (meta.profileId) {
        await tx
          .update(studentSyncProfiles)
          .set({ lastSyncedAt: new Date(), updatedAt: new Date() })
          .where(
            and(
              eq(studentSyncProfiles.id, meta.profileId),
              eq(studentSyncProfiles.branchId, branchId),
            ),
          );
      }

      return {
        runId: run!.id,
        createdCount,
        updatedCount,
        householdsCreatedCount,
        siblingsLinkedCount,
        unchangedCount,
        skippedCount,
        failedCount,
        autoFixedCount,
        warningsConfirmedCount,
        results: orderedResults,
      };
    });
  }
}
