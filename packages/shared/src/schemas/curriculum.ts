import { z } from 'zod';
import {
  BOOK_CATEGORIES,
  BOOK_LANGUAGES,
  BOOK_TOPIC_KINDS,
  SCHOOL_LEVELS,
} from '../enums.js';
import {
  normalizeBookCode,
  parseBookCodeParts,
  validateBookRules,
  validateBookTopicsList,
} from '../domain/curriculum.js';
import { paginatedResponseSchema, paginationQuerySchema } from './common.js';

const optionalTrimmedString = (max: number) =>
  z.preprocess(
    (val) => {
      if (val === undefined || val === null) return val;
      if (typeof val !== 'string') return val;
      const trimmed = val.trim();
      return trimmed.length === 0 ? null : trimmed;
    },
    z.string().max(max).nullable().optional(),
  );

const booleanQueryParam = z.preprocess((val) => {
  if (val === undefined || val === '') return undefined;
  if (typeof val === 'boolean') return val;
  if (val === 'true' || val === '1') return true;
  if (val === 'false' || val === '0') return false;
  return val;
}, z.boolean().optional());

const optionalPositiveInt = z.preprocess((val) => {
  if (val === undefined || val === null || val === '') return val === '' ? null : val;
  if (typeof val === 'string') {
    const parsed = Number(val);
    return Number.isNaN(parsed) ? val : parsed;
  }
  return val;
}, z.number().int().min(1, 'Nilai minimal 1.').nullable().optional());

const optionalNonNegativeInt = z.preprocess((val) => {
  if (val === undefined || val === null || val === '') return val === '' ? null : val;
  if (typeof val === 'string') {
    const parsed = Number(val);
    return Number.isNaN(parsed) ? val : parsed;
  }
  return val;
}, z.number().int().min(0, 'Nilai minimal 0.').nullable().optional());

const hexColorSchema = z.preprocess(
  (val) => {
    if (val === undefined || val === null) return val;
    if (typeof val !== 'string') return val;
    const trimmed = val.trim();
    return trimmed.length === 0 ? null : trimmed.toUpperCase();
  },
  z
    .string()
    .regex(/^#[0-9A-F]{6}$/, 'Kode warna harus berformat HEX (contoh: #22C55E).')
    .nullable()
    .optional(),
);

const normalizedBookCodeSchema = z.preprocess(
  (val) => (typeof val === 'string' ? normalizeBookCode(val) : val),
  z
    .string()
    .min(1, 'Kode buku wajib diisi.')
    .max(30, 'Kode buku maksimal 30 karakter.')
    .regex(
      /^[A-Z0-9][A-Z0-9_&'-]*$/,
      'Kode buku hanya boleh berisi huruf, angka, &, tanda hubung (-), atau garis bawah (_).',
    ),
);

// ---------------------------------------------------------------------------
// Curriculum Grades
// ---------------------------------------------------------------------------

export const curriculumGradeSchema = z.object({
  id: z.string().uuid(),
  code: z.string(),
  name: z.string(),
  schoolLevel: z.enum(SCHOOL_LEVELS),
  gradeOrder: z.number().int().min(0),
  coverColorName: z.string().nullable(),
  coverColorHex: z.string().nullable(),
  targetBooksPerYear: z.number().int().nullable(),
  hasOfficialCertificate: z.boolean(),
  minCouponsForCert: z.number().int().min(0),
  minRegularBooksForCert: z.number().int().min(0),
  minStarBooksForCert: z.number().int().min(0),
  createdAt: z.string(),
  booksCount: z.number().int().min(0).optional(),
  activeBooksCount: z.number().int().min(0).optional(),
  starBooksCount: z.number().int().min(0).optional(),
});
export type CurriculumGradeDto = z.infer<typeof curriculumGradeSchema>;

export const curriculumGradeWithStatsSchema = curriculumGradeSchema.extend({
  booksCount: z.number().int().min(0),
  activeBooksCount: z.number().int().min(0),
  starBooksCount: z.number().int().min(0),
});
export type CurriculumGradeWithStatsDto = z.infer<typeof curriculumGradeWithStatsSchema>;

export const curriculumGradeListResponseSchema = z.array(curriculumGradeSchema);

export const updateCurriculumGradeSchema = z.object({
  name: z.string().trim().min(2, 'Nama tingkat minimal 2 karakter.').max(60).optional(),
  coverColorName: optionalTrimmedString(40),
  coverColorHex: hexColorSchema,
  targetBooksPerYear: optionalPositiveInt,
  hasOfficialCertificate: z.boolean().optional(),
  minCouponsForCert: z.coerce.number().int().min(0).max(50).optional(),
  minRegularBooksForCert: z.coerce.number().int().min(0).max(100).optional(),
  minStarBooksForCert: z.coerce.number().int().min(0).max(20).optional(),
});
export type UpdateCurriculumGradeInput = z.infer<typeof updateCurriculumGradeSchema>;
export type UpdateCurriculumGradeFormInput = z.input<typeof updateCurriculumGradeSchema>;

// ---------------------------------------------------------------------------
// Book Topics (Daftar Isi Submateri — Option B: single `title` column)
// ---------------------------------------------------------------------------

export const bookTopicSchema = z.object({
  id: z.string().uuid(),
  bookId: z.string().uuid(),
  topicNumber: z.number().int().min(1),
  title: z.string(),
  startPage: z.number().int().min(1),
  endPage: z.number().int().min(1).nullable(),
  topicKind: z.enum(BOOK_TOPIC_KINDS),
  isEhbSection: z.boolean(),
  notes: z.string().nullable(),
  createdAt: z.string(),
});
export type BookTopicDto = z.infer<typeof bookTopicSchema>;

export const bookTopicListResponseSchema = z.array(bookTopicSchema);

export const createBookTopicSchema = z
  .object({
    topicNumber: z.coerce.number().int().min(1, 'Nomor urut minimal 1.'),
    title: z.string().trim().min(1, 'Judul submateri wajib diisi.').max(500),
    startPage: z.coerce.number().int().min(1, 'Halaman awal minimal 1.'),
    endPage: optionalPositiveInt,
    topicKind: z.enum(BOOK_TOPIC_KINDS).default('MATERI'),
    isEhbSection: z.boolean().optional(),
    notes: optionalTrimmedString(1000),
  })
  .transform((data) => ({
    ...data,
    endPage: data.endPage ?? null,
    notes: data.notes ?? null,
    isEhbSection: data.isEhbSection ?? (data.topicKind === 'EHB' || data.topicKind === 'TES'),
  }))
  .superRefine((data, ctx) => {
    if (data.endPage != null && data.endPage < data.startPage) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endPage'],
        message: 'Halaman akhir tidak boleh lebih kecil dari halaman awal.',
      });
    }
  });
export type CreateBookTopicInput = z.infer<typeof createBookTopicSchema>;
export type CreateBookTopicFormInput = z.input<typeof createBookTopicSchema>;

export const updateBookTopicSchema = z
  .object({
    topicNumber: z.coerce.number().int().min(1, 'Nomor urut minimal 1.').optional(),
    title: z.string().trim().min(1, 'Judul submateri wajib diisi.').max(500).optional(),
    startPage: z.coerce.number().int().min(1, 'Halaman awal minimal 1.').optional(),
    endPage: optionalPositiveInt,
    topicKind: z.enum(BOOK_TOPIC_KINDS).optional(),
    isEhbSection: z.boolean().optional(),
    notes: optionalTrimmedString(1000),
  })
  .superRefine((data, ctx) => {
    if (data.startPage != null && data.endPage != null && data.endPage < data.startPage) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endPage'],
        message: 'Halaman akhir tidak boleh lebih kecil dari halaman awal.',
      });
    }
  });
export type UpdateBookTopicInput = z.infer<typeof updateBookTopicSchema>;
export type UpdateBookTopicFormInput = z.input<typeof updateBookTopicSchema>;

export const bulkReplaceBookTopicsSchema = z
  .object({
    topics: z.array(createBookTopicSchema).max(200, 'Maksimal 200 submateri per buku.'),
  })
  .superRefine((data, ctx) => {
    const check = validateBookTopicsList(data.topics);
    if (!check.ok) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['topics'],
        message: check.message,
      });
    }
  });
export type BulkReplaceBookTopicsInput = z.infer<typeof bulkReplaceBookTopicsSchema>;

export const lookupBookTopicsQuerySchema = z
  .object({
    pageStart: z.coerce.number().int().min(1, 'Halaman awal minimal 1.'),
    pageEnd: z.coerce.number().int().min(1, 'Halaman akhir minimal 1.').optional(),
  })
  .transform((data) => ({
    pageStart: data.pageStart,
    pageEnd: data.pageEnd ?? data.pageStart,
  }))
  .superRefine((data, ctx) => {
    if (data.pageEnd < data.pageStart) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['pageEnd'],
        message: 'Halaman akhir tidak boleh kurang dari halaman awal.',
      });
    }
  });
export type LookupBookTopicsQuery = z.infer<typeof lookupBookTopicsQuerySchema>;

export const resolvedBookTopicSchema = z.object({
  id: z.string().uuid().optional(),
  topicNumber: z.number().int().min(1),
  title: z.string(),
  startPage: z.number().int().min(1),
  endPage: z.number().int().min(1).nullable(),
  topicKind: z.enum(BOOK_TOPIC_KINDS),
  isEhbSection: z.boolean(),
  notes: z.string().nullable(),
});

export const lookupBookTopicsResponseSchema = z.object({
  bookId: z.string().uuid(),
  bookCode: z.string(),
  bookTitle: z.string(),
  bookLanguage: z.enum(BOOK_LANGUAGES),
  effectivePageStart: z.number().int().min(1),
  effectivePageEnd: z.number().int().min(1),
  includesEhbSection: z.boolean(),
  matchedTopics: z.array(resolvedBookTopicSchema),
});
export type LookupBookTopicsResponse = z.infer<typeof lookupBookTopicsResponseSchema>;

export const bookTopicParamsSchema = z.object({
  bookId: z.string().uuid('ID buku tidak valid.'),
  topicId: z.string().uuid('ID submateri tidak valid.'),
});

export const bookIdParamsSchema = z.object({
  bookId: z.string().uuid('ID buku tidak valid.'),
});

// ---------------------------------------------------------------------------
// Books (Katalog Buku Modul Sakamoto — scoped by grade + language + code)
// ---------------------------------------------------------------------------

export const bookSchema = z.object({
  id: z.string().uuid(),
  curriculumGradeId: z.string().uuid(),
  curriculumGradeCode: z.string(),
  curriculumGradeName: z.string(),
  schoolLevel: z.enum(SCHOOL_LEVELS),
  curriculumGradeOrder: z.number().int().min(0),
  curriculumGradeColorHex: z.string().nullable(),
  bookLanguage: z.enum(BOOK_LANGUAGES),
  bookCode: z.string(),
  subjectPrefix: z.string(),
  serialNumber: z.number().int().nullable(),
  title: z.string(),
  category: z.enum(BOOK_CATEGORIES),
  isStarBook: z.boolean(),
  hasEhbTest: z.boolean(),
  totalPages: z.number().int().nullable(),
  sequenceOrder: z.number().int().min(1),
  notes: z.string().nullable(),
  isActive: z.boolean(),
  topicsCount: z.number().int().min(0),
  ehbTopicsCount: z.number().int().min(0),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type BookDto = z.infer<typeof bookSchema>;

export const bookDetailSchema = bookSchema.extend({
  topics: z.array(bookTopicSchema),
});
export type BookDetailDto = z.infer<typeof bookDetailSchema>;

export const paginatedBooksResponseSchema = paginatedResponseSchema(bookSchema);
export type PaginatedBooksResponse = z.infer<typeof paginatedBooksResponseSchema>;

export const createBookSchema = z
  .object({
    curriculumGradeId: z.string().uuid('Tingkat kurikulum wajib dipilih.'),
    schoolLevel: z.enum(SCHOOL_LEVELS),
    bookLanguage: z.enum(BOOK_LANGUAGES).default('ID'),
    bookCode: normalizedBookCodeSchema,
    subjectPrefix: optionalTrimmedString(15),
    serialNumber: optionalNonNegativeInt,
    title: z.string().trim().min(2, 'Judul buku minimal 2 karakter.').max(200),
    category: z.enum(BOOK_CATEGORIES),
    isStarBook: z.boolean().optional(),
    hasEhbTest: z.boolean().optional(),
    totalPages: optionalPositiveInt,
    sequenceOrder: z.coerce.number().int().min(1, 'Urutan buku minimal 1.').default(1),
    notes: optionalTrimmedString(1000),
    isActive: z.boolean().default(true),
    topics: z.array(createBookTopicSchema).max(200).optional(),
  })
  .transform((data) => {
    const derived = parseBookCodeParts(data.bookCode);
    return {
      ...data,
      subjectPrefix: (data.subjectPrefix ?? derived.subjectPrefix).toUpperCase(),
      serialNumber: data.serialNumber === undefined ? derived.serialNumber : data.serialNumber,
      isStarBook: data.isStarBook ?? data.category === 'STAR_BOOK',
      hasEhbTest: data.hasEhbTest ?? data.schoolLevel !== 'TK',
      totalPages: data.totalPages ?? null,
      notes: data.notes ?? null,
    };
  })
  .superRefine((data, ctx) => {
    const ruleCheck = validateBookRules({
      schoolLevel: data.schoolLevel,
      category: data.category,
      isStarBook: data.isStarBook,
      hasEhbTest: data.hasEhbTest,
      totalPages: data.totalPages,
      sequenceOrder: data.sequenceOrder,
    });
    if (!ruleCheck.ok) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [ruleCheck.code.includes('EHB') ? 'hasEhbTest' : 'category'],
        message: ruleCheck.message,
      });
    }

    if (data.topics && data.topics.length > 0) {
      const topicsCheck = validateBookTopicsList(data.topics, data.totalPages);
      if (!topicsCheck.ok) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['topics'],
          message: topicsCheck.message,
        });
      }
    }
  });
export type CreateBookInput = z.infer<typeof createBookSchema>;
export type CreateBookFormInput = z.input<typeof createBookSchema>;

export const updateBookSchema = z.object({
  curriculumGradeId: z.string().uuid('Tingkat kurikulum tidak valid.').optional(),
  bookLanguage: z.enum(BOOK_LANGUAGES).optional(),
  bookCode: normalizedBookCodeSchema.optional(),
  subjectPrefix: optionalTrimmedString(15),
  serialNumber: optionalNonNegativeInt,
  title: z.string().trim().min(2, 'Judul buku minimal 2 karakter.').max(200).optional(),
  category: z.enum(BOOK_CATEGORIES).optional(),
  isStarBook: z.boolean().optional(),
  hasEhbTest: z.boolean().optional(),
  totalPages: optionalPositiveInt,
  sequenceOrder: z.coerce.number().int().min(1, 'Urutan buku minimal 1.').optional(),
  notes: optionalTrimmedString(1000),
  isActive: z.boolean().optional(),
});
export type UpdateBookInput = z.infer<typeof updateBookSchema>;
export type UpdateBookFormInput = z.input<typeof updateBookSchema>;

export const bulkDeleteBooksSchema = z.object({
  ids: z
    .array(z.string().uuid('ID buku tidak valid.'))
    .min(1, 'Pilih minimal 1 buku untuk dihapus.')
    .max(200, 'Maksimal 200 buku per penghapusan massal.'),
});
export type BulkDeleteBooksInput = z.infer<typeof bulkDeleteBooksSchema>;

export const bulkDeleteBlockedBookSchema = z.object({
  id: z.string().uuid(),
  bookCode: z.string(),
  bookLanguage: z.enum(BOOK_LANGUAGES),
  title: z.string(),
  refCount: z.number().int().min(1),
});

export const bulkDeleteBooksResponseSchema = z.object({
  deletedCount: z.number().int().min(0),
  deletedIds: z.array(z.string().uuid()),
  blockedBooks: z.array(bulkDeleteBlockedBookSchema),
  notFoundIds: z.array(z.string().uuid()),
});
export type BulkDeleteBooksResponse = z.infer<typeof bulkDeleteBooksResponseSchema>;

export const listBooksQuerySchema = paginationQuerySchema.extend({
  curriculumGradeId: z.string().uuid().optional(),
  schoolLevel: z.enum(SCHOOL_LEVELS).optional(),
  bookLanguage: z.enum(BOOK_LANGUAGES).optional(),
  category: z.enum(BOOK_CATEGORIES).optional(),
  subjectPrefix: z.string().trim().max(15).optional(),
  isStarBook: booleanQueryParam,
  hasEhbTest: booleanQueryParam,
  isActive: booleanQueryParam,
  search: z.string().trim().optional(),
});
export type ListBooksQuery = z.infer<typeof listBooksQuerySchema>;

// ---------------------------------------------------------------------------
// Catalog Import & Google Sheets One-Click Sync (MASTER BUKU + MASTER MATERI)
// ---------------------------------------------------------------------------

export const catalogAutoFixNoteSchema = z.object({
  sheet: z.enum(['MASTER_BUKU', 'MASTER_MATERI']),
  rowNumber: z.number().int().min(1),
  bookCode: z.string(),
  field: z.enum(['bookCode', 'title', 'category', 'bookLanguage']),
  originalValue: z.string(),
  fixedValue: z.string(),
  reason: z.string(),
});
export type CatalogAutoFixNoteDto = z.infer<typeof catalogAutoFixNoteSchema>;

export const importCatalogErrorSchema = z.object({
  sheet: z.enum(['MASTER_BUKU', 'MASTER_MATERI']),
  rowNumber: z.number().int().min(1),
  bookCode: z.string().nullable(),
  message: z.string(),
});

export const importCatalogPreviewItemSchema = z.object({
  action: z.enum(['CREATE', 'UPDATE']),
  bookCode: z.string(),
  title: z.string(),
  curriculumGradeCode: z.string(),
  schoolLevel: z.enum(SCHOOL_LEVELS),
  bookLanguage: z.enum(BOOK_LANGUAGES),
  category: z.enum(BOOK_CATEGORIES),
  isStarBook: z.boolean(),
  hasEhbTest: z.boolean(),
  sequenceOrder: z.number().int().min(1),
  topicsCount: z.number().int().min(0),
  ehbTopicsCount: z.number().int().min(0),
  existingTopicsCount: z.number().int().min(0),
});
export type ImportCatalogPreviewItem = z.infer<typeof importCatalogPreviewItemSchema>;

export const importCurriculumCatalogSchema = z.object({
  booksTsv: z.string().trim().min(1, 'TSV MASTER BUKU tidak boleh kosong.').max(2_000_000),
  topicsTsv: z.string().max(4_000_000).default(''),
  applyAutoFixes: z.boolean().default(true),
  replaceExistingTopics: z.boolean().default(true),
});
export type ImportCurriculumCatalogInput = z.infer<typeof importCurriculumCatalogSchema>;

export const syncCurriculumGoogleSheetSchema = z.object({
  spreadsheetUrlOrId: z.string().trim().min(1, 'URL atau ID Google Sheet wajib diisi.').max(500),
  booksSheetName: z.string().trim().min(1).max(120).default('MASTER BUKU'),
  topicsSheetName: z.string().trim().min(1).max(120).default('MASTER MATERI'),
  applyAutoFixes: z.boolean().default(true),
  replaceExistingTopics: z.boolean().default(true),
});
export type SyncCurriculumGoogleSheetInput = z.infer<typeof syncCurriculumGoogleSheetSchema>;

export const importCurriculumCatalogPreviewResponseSchema = z.object({
  sourceLabel: z.string(),
  totalBooks: z.number().int().min(0),
  createCount: z.number().int().min(0),
  updateCount: z.number().int().min(0),
  totalTopics: z.number().int().min(0),
  orphanTopicsCount: z.number().int().min(0),
  items: z.array(importCatalogPreviewItemSchema),
  autoFixes: z.array(catalogAutoFixNoteSchema),
  errors: z.array(importCatalogErrorSchema),
});
export type ImportCurriculumCatalogPreviewResponse = z.infer<
  typeof importCurriculumCatalogPreviewResponseSchema
>;

export const importCurriculumCatalogCommitResponseSchema = z.object({
  booksCreated: z.number().int().min(0),
  booksUpdated: z.number().int().min(0),
  topicsWritten: z.number().int().min(0),
  autoFixesApplied: z.number().int().min(0),
  autoFixes: z.array(catalogAutoFixNoteSchema),
});
export type ImportCurriculumCatalogCommitResponse = z.infer<
  typeof importCurriculumCatalogCommitResponseSchema
>;
