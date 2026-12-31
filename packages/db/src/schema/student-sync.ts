import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import type { StudentSyncColumnMapping } from '@sakura/shared';
import { branches, users } from './organization.js';

export const studentSyncProfiles = pgTable(
  'student_sync_profiles',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    branchId: uuid('branch_id')
      .notNull()
      .references(() => branches.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 100 }).notNull().default('Default'),
    sourceType: varchar('source_type', { length: 30 }).notNull().default('GOOGLE_SHEET'),
    googleSheetUrl: text('google_sheet_url'),
    googleSpreadsheetId: varchar('google_spreadsheet_id', { length: 120 }),
    googleSheetName: varchar('google_sheet_name', { length: 120 }),
    googleSheetGid: varchar('google_sheet_gid', { length: 40 }),
    headerRowIndex: smallint('header_row_index').notNull().default(1),
    columnMapping: jsonb('column_mapping').$type<StudentSyncColumnMapping>().notNull().default({}),
    onlyActiveAndLeave: boolean('only_active_and_leave').notNull().default(true),
    lastSyncedAt: timestamp('last_synced_at', { withTimezone: true }),
    updatedByUserId: uuid('updated_by_user_id').references(() => users.id),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'chk_student_sync_profiles_source_type',
      sql`${table.sourceType} IN ('GOOGLE_SHEET', 'FILE_UPLOAD', 'PASTE')`,
    ),
    check('chk_student_sync_profiles_header_row', sql`${table.headerRowIndex} >= 1`),
    unique('uq_student_sync_profiles_branch_name').on(table.branchId, table.name),
    index('idx_student_sync_profiles_branch_id').on(table.branchId),
  ],
);

export const studentSyncRuns = pgTable(
  'student_sync_runs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    branchId: uuid('branch_id')
      .notNull()
      .references(() => branches.id, { onDelete: 'cascade' }),
    profileId: uuid('profile_id').references(() => studentSyncProfiles.id, {
      onDelete: 'set null',
    }),
    executedByUserId: uuid('executed_by_user_id')
      .notNull()
      .references(() => users.id),
    sourceType: varchar('source_type', { length: 30 }).notNull(),
    sourceLabel: varchar('source_label', { length: 255 }),
    usedAiAssist: boolean('used_ai_assist').notNull().default(false),
    totalRows: integer('total_rows').notNull().default(0),
    createdCount: integer('created_count').notNull().default(0),
    updatedCount: integer('updated_count').notNull().default(0),
    unchangedCount: integer('unchanged_count').notNull().default(0),
    skippedCount: integer('skipped_count').notNull().default(0),
    failedCount: integer('failed_count').notNull().default(0),
    autoFixedCount: integer('auto_fixed_count').notNull().default(0),
    warningsConfirmedCount: integer('warnings_confirmed_count').notNull().default(0),
    summaryJson: jsonb('summary_json').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'chk_student_sync_runs_source_type',
      sql`${table.sourceType} IN ('GOOGLE_SHEET', 'FILE_UPLOAD', 'PASTE')`,
    ),
    index('idx_student_sync_runs_branch_created').on(table.branchId, table.createdAt),
  ],
);

export type StudentSyncProfileRow = typeof studentSyncProfiles.$inferSelect;
export type NewStudentSyncProfileRow = typeof studentSyncProfiles.$inferInsert;
export type StudentSyncRunRow = typeof studentSyncRuns.$inferSelect;
export type NewStudentSyncRunRow = typeof studentSyncRuns.$inferInsert;
