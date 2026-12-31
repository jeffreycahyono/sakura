import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  pgTable,
  smallint,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { schoolLevelEnum } from './enums.js';

export const curriculumGrades = pgTable(
  'curriculum_grades',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    code: varchar('code', { length: 20 }).notNull().unique(),
    name: varchar('name', { length: 60 }).notNull(),
    schoolLevel: schoolLevelEnum('school_level').notNull(),
    gradeOrder: smallint('grade_order').notNull().unique(),
    coverColorName: varchar('cover_color_name', { length: 40 }),
    coverColorHex: varchar('cover_color_hex', { length: 7 }),
    targetBooksPerYear: smallint('target_books_per_year').default(15),
    hasOfficialCertificate: boolean('has_official_certificate').notNull().default(true),
    minCouponsForCert: smallint('min_coupons_for_cert').notNull().default(8),
    minRegularBooksForCert: smallint('min_regular_books_for_cert').notNull().default(10),
    minStarBooksForCert: smallint('min_star_books_for_cert').notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check('chk_curriculum_grades_order_non_negative', sql`${table.gradeOrder} >= 0`),
    check(
      'chk_curriculum_grades_cert_thresholds_non_negative',
      sql`${table.minCouponsForCert} >= 0 AND ${table.minRegularBooksForCert} >= 0 AND ${table.minStarBooksForCert} >= 0`,
    ),
  ],
);

export type CurriculumGradeRow = typeof curriculumGrades.$inferSelect;
export type NewCurriculumGradeRow = typeof curriculumGrades.$inferInsert;
