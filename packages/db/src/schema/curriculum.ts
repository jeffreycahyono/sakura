import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import {
  bookCategoryEnum,
  bookLanguageEnum,
  bookTopicKindEnum,
  schoolLevelEnum,
} from './enums.js';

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

export const books = pgTable(
  'books',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    curriculumGradeId: uuid('curriculum_grade_id')
      .notNull()
      .references(() => curriculumGrades.id),
    bookLanguage: bookLanguageEnum('book_language').notNull().default('ID'),
    bookCode: varchar('book_code', { length: 30 }).notNull(),
    subjectPrefix: varchar('subject_prefix', { length: 15 }).notNull(),
    serialNumber: smallint('serial_number'),
    title: varchar('title', { length: 200 }).notNull(),
    category: bookCategoryEnum('category').notNull().default('REGULAR'),
    isStarBook: boolean('is_star_book').notNull().default(false),
    hasEhbTest: boolean('has_ehb_test').notNull().default(true),
    totalPages: smallint('total_pages'),
    sequenceOrder: smallint('sequence_order').notNull().default(1),
    notes: text('notes'),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('uq_books_grade_lang_code').on(
      table.curriculumGradeId,
      table.bookLanguage,
      table.bookCode,
    ),
    check(
      'chk_books_serial_non_negative',
      sql`${table.serialNumber} IS NULL OR ${table.serialNumber} >= 0`,
    ),
    check(
      'chk_books_total_pages_positive',
      sql`${table.totalPages} IS NULL OR ${table.totalPages} > 0`,
    ),
    check('chk_books_sequence_order_positive', sql`${table.sequenceOrder} >= 1`),
    check(
      'chk_books_star_flag_matches_category',
      sql`${table.isStarBook} = (${table.category} = 'STAR_BOOK')`,
    ),
    uniqueIndex('uq_books_grade_lang_code_upper').on(
      table.curriculumGradeId,
      table.bookLanguage,
      sql`UPPER(${table.bookCode})`,
    ),
    index('idx_books_grade_lang_seq').on(
      table.curriculumGradeId,
      table.bookLanguage,
      table.sequenceOrder,
    ),
    index('idx_books_category').on(table.category),
    index('idx_books_code_trgm').using('gin', sql`${table.bookCode} gin_trgm_ops`),
    index('idx_books_title_trgm').using('gin', sql`${table.title} gin_trgm_ops`),
    index('idx_books_prefix_trgm').using('gin', sql`${table.subjectPrefix} gin_trgm_ops`),
  ],
);

export const bookTopics = pgTable(
  'book_topics',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    bookId: uuid('book_id')
      .notNull()
      .references(() => books.id, { onDelete: 'cascade' }),
    topicNumber: smallint('topic_number').notNull(),
    title: text('title').notNull(),
    startPage: smallint('start_page').notNull(),
    endPage: smallint('end_page'),
    topicKind: bookTopicKindEnum('topic_kind').notNull().default('MATERI'),
    isEhbSection: boolean('is_ehb_section').notNull().default(false),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('uq_book_topics_book_number').on(table.bookId, table.topicNumber),
    check('chk_book_topics_number_positive', sql`${table.topicNumber} > 0`),
    check('chk_book_topics_start_page_positive', sql`${table.startPage} > 0`),
    check(
      'chk_book_topics_end_page_valid',
      sql`${table.endPage} IS NULL OR ${table.endPage} >= ${table.startPage}`,
    ),
    index('idx_book_topics_page_lookup').on(table.bookId, table.startPage, table.endPage),
    index('idx_book_topics_title_trgm').using('gin', sql`${table.title} gin_trgm_ops`),
  ],
);

export const curriculumGradesRelations = relations(curriculumGrades, ({ many }) => ({
  books: many(books),
}));

export const booksRelations = relations(books, ({ one, many }) => ({
  curriculumGrade: one(curriculumGrades, {
    fields: [books.curriculumGradeId],
    references: [curriculumGrades.id],
  }),
  topics: many(bookTopics),
}));

export const bookTopicsRelations = relations(bookTopics, ({ one }) => ({
  book: one(books, {
    fields: [bookTopics.bookId],
    references: [books.id],
  }),
}));

export type CurriculumGradeRow = typeof curriculumGrades.$inferSelect;
export type NewCurriculumGradeRow = typeof curriculumGrades.$inferInsert;
export type BookRow = typeof books.$inferSelect;
export type NewBookRow = typeof books.$inferInsert;
export type BookTopicRow = typeof bookTopics.$inferSelect;
export type NewBookTopicRow = typeof bookTopics.$inferInsert;
