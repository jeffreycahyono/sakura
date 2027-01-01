import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  char,
  check,
  date,
  foreignKey,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { books, curriculumGrades } from './curriculum.js';
import {
  bookLanguageEnum,
  classTypeEnum,
  parentRelationshipEnum,
  schoolLevelEnum,
  studentStatusEnum,
} from './enums.js';
import { branches, users } from './organization.js';

export const parents = pgTable(
  'parents',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    branchId: uuid('branch_id')
      .notNull()
      .references(() => branches.id),
    familyLabel: varchar('family_label', { length: 150 }),
    phoneSecondary: varchar('phone_secondary', { length: 50 }),
    address: text('address'),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('uq_parents_id_branch').on(table.id, table.branchId),
    index('idx_parents_branch_id').on(table.branchId),
    index('idx_parents_family_label_trgm').using(
      'gin',
      sql`${table.familyLabel} gin_trgm_ops`,
    ),
    index('idx_parents_phone_secondary_trgm').using(
      'gin',
      sql`${table.phoneSecondary} gin_trgm_ops`,
    ),
  ],
);

export const parentMembers = pgTable(
  'parent_members',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    parentId: uuid('parent_id').notNull(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    branchId: uuid('branch_id')
      .notNull()
      .references(() => branches.id),
    relationship: parentRelationshipEnum('relationship').notNull().default('GUARDIAN'),
    isPrimaryContact: boolean('is_primary_contact').notNull().default(false),
    receiveWaNotifications: boolean('receive_wa_notifications').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    foreignKey({
      name: 'fk_parent_members_parent_branch',
      columns: [table.parentId, table.branchId],
      foreignColumns: [parents.id, parents.branchId],
    }).onDelete('cascade'),
    unique('uq_parent_members_parent_user').on(table.parentId, table.userId),
    uniqueIndex('uq_parent_members_one_primary')
      .on(table.parentId)
      .where(sql`${table.isPrimaryContact} = TRUE`),
    index('idx_parent_members_user_id').on(table.userId),
    index('idx_parent_members_branch_id').on(table.branchId),
  ],
);

export const students = pgTable(
  'students',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    branchId: uuid('branch_id')
      .notNull()
      .references(() => branches.id),
    parentId: uuid('parent_id')
      .notNull()
      .references(() => parents.id),
    primaryTeacherId: uuid('primary_teacher_id').references(() => users.id),
    nis: varchar('nis', { length: 30 }),
    fullName: varchar('full_name', { length: 150 }).notNull(),
    nickname: varchar('nickname', { length: 60 }),
    gender: char('gender', { length: 1 }),
    birthDate: date('birth_date'),
    formalSchoolName: varchar('formal_school_name', { length: 150 }),
    schoolLevel: schoolLevelEnum('school_level').notNull(),
    formalSchoolGrade: varchar('formal_school_grade', { length: 20 }).notNull(),
    activeSakamotoGradeId: uuid('active_sakamoto_grade_id')
      .notNull()
      .references(() => curriculumGrades.id),
    bookLanguage: bookLanguageEnum('book_language').notNull().default('ID'),
    classType: classTypeEnum('class_type').notNull().default('REGULAR'),
    status: studentStatusEnum('status').notNull().default('ACTIVE'),
    joinedDate: date('joined_date').notNull().default(sql`CURRENT_DATE`),
    uptTestedAt: date('upt_tested_at'),
    isUptExempt: boolean('is_upt_exempt').notNull().default(false),
    uptNotes: text('upt_notes'),
    uptWorksheetUrl: text('upt_worksheet_url'),
    startingBookId: uuid('starting_book_id').references(() => books.id, {
      onDelete: 'set null',
    }),
    sessionCreditBalance: integer('session_credit_balance').notNull().default(0),
    rewardPointBalance: integer('reward_point_balance').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
  },
  (table) => [
    check('chk_students_gender', sql`${table.gender} IS NULL OR ${table.gender} IN ('L', 'P')`),
    uniqueIndex('uq_students_nis_upper')
      .on(sql`UPPER(${table.nis})`)
      .where(sql`${table.nis} IS NOT NULL`),
    index('idx_students_branch_status')
      .on(table.branchId, table.status)
      .where(sql`${table.deletedAt} IS NULL`),
    index('idx_students_parent_id').on(table.parentId),
    index('idx_students_primary_teacher')
      .on(table.primaryTeacherId)
      .where(sql`${table.deletedAt} IS NULL`),
    index('idx_students_active_grade').on(table.activeSakamotoGradeId),
    index('idx_students_full_name_trgm').using('gin', sql`${table.fullName} gin_trgm_ops`),
    index('idx_students_nickname_trgm').using('gin', sql`${table.nickname} gin_trgm_ops`),
    index('idx_students_nis_trgm').using('gin', sql`${table.nis} gin_trgm_ops`),
    index('idx_students_starting_book')
      .on(table.startingBookId)
      .where(sql`${table.startingBookId} IS NOT NULL`),
  ],
);

export const studentBranchTransfers = pgTable(
  'student_branch_transfers',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    studentId: uuid('student_id')
      .notNull()
      .references(() => students.id),
    fromBranchId: uuid('from_branch_id')
      .notNull()
      .references(() => branches.id),
    toBranchId: uuid('to_branch_id')
      .notNull()
      .references(() => branches.id),
    transferDate: date('transfer_date').notNull().default(sql`CURRENT_DATE`),
    remainingPackagesVerifiedZero: boolean('remaining_packages_verified_zero')
      .notNull()
      .default(true),
    approvedByUserId: uuid('approved_by_user_id')
      .notNull()
      .references(() => users.id),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'chk_student_branch_transfers_diff',
      sql`${table.fromBranchId} <> ${table.toBranchId}`,
    ),
    check(
      'chk_student_branch_transfers_verified',
      sql`${table.remainingPackagesVerifiedZero} = TRUE`,
    ),
    index('idx_student_branch_transfers_student').on(table.studentId, table.transferDate),
  ],
);

export const parentsRelations = relations(parents, ({ one, many }) => ({
  branch: one(branches, { fields: [parents.branchId], references: [branches.id] }),
  members: many(parentMembers),
  students: many(students),
}));

export const parentMembersRelations = relations(parentMembers, ({ one }) => ({
  parent: one(parents, { fields: [parentMembers.parentId], references: [parents.id] }),
  user: one(users, { fields: [parentMembers.userId], references: [users.id] }),
  branch: one(branches, { fields: [parentMembers.branchId], references: [branches.id] }),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  branch: one(branches, { fields: [students.branchId], references: [branches.id] }),
  parent: one(parents, { fields: [students.parentId], references: [parents.id] }),
  primaryTeacher: one(users, { fields: [students.primaryTeacherId], references: [users.id] }),
  activeSakamotoGrade: one(curriculumGrades, {
    fields: [students.activeSakamotoGradeId],
    references: [curriculumGrades.id],
  }),
  startingBook: one(books, {
    fields: [students.startingBookId],
    references: [books.id],
  }),
  branchTransfers: many(studentBranchTransfers),
}));

export type ParentRow = typeof parents.$inferSelect;
export type NewParentRow = typeof parents.$inferInsert;
export type ParentMemberRow = typeof parentMembers.$inferSelect;
export type NewParentMemberRow = typeof parentMembers.$inferInsert;
export type StudentRow = typeof students.$inferSelect;
export type NewStudentRow = typeof students.$inferInsert;
export type StudentBranchTransferRow = typeof studentBranchTransfers.$inferSelect;
export type NewStudentBranchTransferRow = typeof studentBranchTransfers.$inferInsert;
