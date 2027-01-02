import {
  bookIdParamsSchema,
  bookTopicParamsSchema,
  listBooksQuerySchema,
  lookupBookTopicsQuerySchema,
  uuidParamSchema,
} from '@sakura/shared';
import type { OpenApiOperationSpec } from '../types';
import { AUTH_401, ROLE_403, VALIDATION_400, stdErrors } from './helpers';

export const CURRICULUM_OPERATIONS: readonly OpenApiOperationSpec[] = [
  // ---------------------------------------------------------------------------
  // Curriculum Grades
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/api/v1/curriculum/grades',
    tag: 'Curriculum Grades',
    operationId: 'listCurriculumGrades',
    summary: 'List all official Sakamoto curriculum grades',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, `TEACHER`, or `PARENT`.'],
    relatedEndpoints: [
      'Next step: Filter books by grade via `GET /api/v1/curriculum/books` (`listBooks`) or assign `activeSakamotoGradeId` in `POST /api/v1/students` (`createStudent`).',
    ],
    sideEffects: ['Read-only global catalog shared across branches. Returns `[]` only if unseeded.'],
    responses: {
      '200': {
        description: 'Array of curriculum grades with book counts (`[]` if empty).',
        schemaRef: 'CurriculumGradeWithStatsDto',
        isArray: true,
        links: {
          getGradeById: {
            operationId: 'getCurriculumGradeById',
            parameters: { id: '$response.body#/0/id' },
          },
          listBooksByGrade: {
            operationId: 'listBooks',
            parameters: { curriculumGradeId: '$response.body#/0/id' },
          },
        },
      },
      ...stdErrors({ '401': AUTH_401, '403': ROLE_403 }),
    },
  },
  {
    method: 'get',
    path: '/api/v1/curriculum/grades/{id}',
    tag: 'Curriculum Grades',
    operationId: 'getCurriculumGradeById',
    summary: 'Get curriculum grade detail and book stats',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER`.'],
    relatedEndpoints: [
      'Prerequisite: Obtain grade UUID from `GET /api/v1/curriculum/grades` (`listCurriculumGrades`).',
      'Next step: Update thresholds via `PATCH /api/v1/curriculum/grades/{id}` (`updateCurriculumGrade`).',
    ],
    sideEffects: ['Read-only.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Curriculum grade UUID.' },
    responses: {
      '200': { description: 'Curriculum grade with stats.', schemaRef: 'CurriculumGradeWithStatsDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Grade not found (`CURRICULUM_GRADE_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'patch',
    path: '/api/v1/curriculum/grades/{id}',
    tag: 'Curriculum Grades',
    operationId: 'updateCurriculumGrade',
    summary: 'Update curriculum grade display and certificate settings',
    prerequisites: ['Authenticated role: `SUPER_ADMIN` or `OWNER`.'],
    relatedEndpoints: [
      'Prerequisite: Inspect current settings via `GET /api/v1/curriculum/grades/{id}` (`getCurriculumGradeById`).',
    ],
    sideEffects: ['Updates certificate eligibility thresholds (`minCouponsForCert`, `minRegularBooksForCert`, `minStarBooksForCert`) globally across branches.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Curriculum grade UUID.' },
    requestBody: { schemaRef: 'UpdateCurriculumGradeInputDto' },
    responses: {
      '200': { description: 'Curriculum grade updated.', schemaRef: 'CurriculumGradeWithStatsDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Grade not found (`CURRICULUM_GRADE_NOT_FOUND`).',
      }),
    },
  },

  // ---------------------------------------------------------------------------
  // Curriculum Books
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/api/v1/curriculum/books',
    tag: 'Curriculum Books',
    operationId: 'listBooks',
    summary: 'List cross-branch Sakamoto curriculum book catalog',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER`.'],
    relatedEndpoints: [
      'Next step: Read full table of contents with `GET /api/v1/curriculum/books/{id}` (`getBookById`).',
      'Teacher log lookup: Call `GET /api/v1/curriculum/books/{bookId}/topics/lookup` (`lookupBookTopics`).',
    ],
    sideEffects: ['Read-only; returns `data: []` when no books match filters.'],
    queryParamsSchema: listBooksQuerySchema,
    responses: {
      '200': {
        description: 'Paginated catalog books.',
        schemaRef: 'PaginatedBooksResponseDto',
        links: {
          getBookById: {
            operationId: 'getBookById',
            parameters: { id: '$response.body#/data/0/id' },
          },
          listBookTopics: {
            operationId: 'listBookTopics',
            parameters: { bookId: '$response.body#/data/0/id' },
          },
        },
      },
      ...stdErrors({ '400': VALIDATION_400, '401': AUTH_401, '403': ROLE_403 }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/curriculum/books/import-tsv/preview',
    tag: 'Curriculum Books',
    operationId: 'previewBooksImportTsv',
    summary: 'Preview dual-TSV MASTER BUKU + MASTER MATERI import',
    prerequisites: ['Authenticated role: `SUPER_ADMIN` or `OWNER`.'],
    relatedEndpoints: [
      'Next step: After reviewing errors and auto-fixes, execute `POST /api/v1/curriculum/books/import-tsv/commit` (`commitBooksImportTsv`).',
    ],
    sideEffects: ['Dry-run only — writes zero database changes.'],
    requestBody: { schemaRef: 'ImportCurriculumCatalogInputDto' },
    responses: {
      '200': {
        description: 'Import diff preview, auto-fix suggestions, and row errors.',
        schemaRef: 'ImportCurriculumCatalogPreviewResponseDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '422': 'Unparseable TSV structure or invalid curriculum rule.',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/curriculum/books/import-tsv/commit',
    tag: 'Curriculum Books',
    operationId: 'commitBooksImportTsv',
    summary: 'Commit dual-TSV MASTER BUKU + MASTER MATERI import',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN` or `OWNER`.',
      'Recommended prerequisite: Run `POST /api/v1/curriculum/books/import-tsv/preview` (`previewBooksImportTsv`) first.',
    ],
    relatedEndpoints: [
      'Prerequisite: Dry-run via `POST /api/v1/curriculum/books/import-tsv/preview` (`previewBooksImportTsv`).',
      'Next step: Inspect updated catalog via `GET /api/v1/curriculum/books` (`listBooks`).',
    ],
    sideEffects: ['Upserts books and optionally replaces existing book topics transactionally.'],
    requestBody: { schemaRef: 'ImportCurriculumCatalogInputDto' },
    responses: {
      '200': {
        description: 'Catalog import committed.',
        schemaRef: 'ImportCurriculumCatalogCommitResponseDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '409': 'Database uniqueness or reference conflict.',
        '422': 'Validation errors found in TSV rows.',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/curriculum/books/sync-google-sheet/preview',
    tag: 'Curriculum Books',
    operationId: 'previewBooksSyncGoogleSheet',
    summary: 'Preview Google Sheet curriculum catalog sync',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN` or `OWNER`.',
      'Target spreadsheet must be shared with the Google service account or publicly readable as CSV.',
    ],
    relatedEndpoints: [
      'Next step: Commit reviewed sync via `POST /api/v1/curriculum/books/sync-google-sheet/commit` (`commitBooksSyncGoogleSheet`).',
    ],
    sideEffects: ['Read-only upstream fetch from Google Sheets; no DB writes.'],
    requestBody: { schemaRef: 'SyncCurriculumGoogleSheetInputDto' },
    responses: {
      '200': {
        description: 'Google Sheet diff preview and auto-fix recommendations.',
        schemaRef: 'ImportCurriculumCatalogPreviewResponseDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '422': 'Spreadsheet URL invalid, sheet tab missing, or rows fail validation.',
        '502': 'Google Sheets API request failed.',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/curriculum/books/sync-google-sheet/commit',
    tag: 'Curriculum Books',
    operationId: 'commitBooksSyncGoogleSheet',
    summary: 'Commit Google Sheet curriculum catalog sync',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN` or `OWNER`.',
      'Recommended prerequisite: Call `POST /api/v1/curriculum/books/sync-google-sheet/preview` (`previewBooksSyncGoogleSheet`) first.',
    ],
    relatedEndpoints: [
      'Prerequisite: `POST /api/v1/curriculum/books/sync-google-sheet/preview` (`previewBooksSyncGoogleSheet`).',
      'Next step: Verify books via `GET /api/v1/curriculum/books` (`listBooks`).',
    ],
    sideEffects: ['Fetches both sheets and transactionally creates/updates books and topics.'],
    requestBody: { schemaRef: 'SyncCurriculumGoogleSheetInputDto' },
    responses: {
      '200': {
        description: 'Curriculum catalog sync committed.',
        schemaRef: 'ImportCurriculumCatalogCommitResponseDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '422': 'Spreadsheet or row validation failed.',
        '502': 'Google Sheets upstream error.',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/curriculum/books/bulk-delete',
    tag: 'Curriculum Books',
    operationId: 'bulkDeleteBooks',
    summary: 'Delete multiple unused curriculum books',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN` or `OWNER`.',
      'Books still referenced by students are skipped and reported in `blockedBooks` instead of failing the batch.',
    ],
    relatedEndpoints: [
      'Prerequisite: Select candidate book IDs from `GET /api/v1/curriculum/books` (`listBooks`).',
    ],
    sideEffects: ['Deletes unreferenced books and their cascading topics; preserves referenced books.'],
    requestBody: { schemaRef: 'BulkDeleteBooksInputDto' },
    responses: {
      '200': {
        description: 'Bulk delete result showing deleted, blocked, and not-found IDs.',
        schemaRef: 'BulkDeleteBooksResponseDto',
      },
      ...stdErrors({ '400': VALIDATION_400, '401': AUTH_401, '403': ROLE_403 }),
    },
  },
  {
    method: 'get',
    path: '/api/v1/curriculum/books/{id}',
    tag: 'Curriculum Books',
    operationId: 'getBookById',
    summary: 'Get book detail with ordered subtopics',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER`.'],
    relatedEndpoints: [
      'Prerequisite: List books via `GET /api/v1/curriculum/books` (`listBooks`).',
      'Next step: Lookup pages via `GET /api/v1/curriculum/books/{bookId}/topics/lookup` (`lookupBookTopics`) or edit topics via `PUT /api/v1/curriculum/books/{bookId}/topics` (`replaceBookTopics`).',
    ],
    sideEffects: ['Read-only.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Book UUID.' },
    responses: {
      '200': {
        description: 'Book detail including ordered subtopics array.',
        schemaRef: 'BookDetailDto',
        links: {
          lookupTopics: {
            operationId: 'lookupBookTopics',
            parameters: { bookId: '$response.body#/id' },
          },
          replaceTopics: {
            operationId: 'replaceBookTopics',
            parameters: { bookId: '$response.body#/id' },
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Book not found (`BOOK_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/curriculum/books',
    tag: 'Curriculum Books',
    operationId: 'createBook',
    summary: 'Create a new curriculum book',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN` or `OWNER`.',
      '`curriculumGradeId` must exist; `(curriculumGradeId, bookLanguage, bookCode)` must be unique.',
      'TK books must have `hasEhbTest: false`; `STAR_BOOK` category sets `isStarBook: true`.',
    ],
    relatedEndpoints: [
      'Prerequisite: Fetch `curriculumGradeId` from `GET /api/v1/curriculum/grades` (`listCurriculumGrades`).',
      'Next step: Add subtopics via `POST /api/v1/curriculum/books/{bookId}/topics` (`createBookTopic`).',
    ],
    sideEffects: ['Creates book row and optional inline table-of-contents topics transactionally.'],
    requestBody: { schemaRef: 'CreateBookInputDto' },
    responses: {
      '201': {
        description: 'Book created.',
        schemaRef: 'BookDetailDto',
        links: {
          createBookTopic: {
            operationId: 'createBookTopic',
            parameters: { bookId: '$response.body#/id' },
          },
        },
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Curriculum grade not found (`CURRICULUM_GRADE_NOT_FOUND`).',
        '409': 'Book code already exists for this grade and language (`BOOK_CODE_EXISTS`).',
        '422': 'Book or topic rule violation (e.g. invalid EHB flag for TK or overlapping pages).',
      }),
    },
  },
  {
    method: 'patch',
    path: '/api/v1/curriculum/books/{id}',
    tag: 'Curriculum Books',
    operationId: 'updateBook',
    summary: 'Update curriculum book metadata',
    prerequisites: ['Authenticated role: `SUPER_ADMIN` or `OWNER`.'],
    relatedEndpoints: [
      'Prerequisite: Fetch existing metadata via `GET /api/v1/curriculum/books/{id}` (`getBookById`).',
    ],
    sideEffects: ['Updates book metadata; deactivating (`isActive: false`) prevents selecting it as a new student starting book.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Book UUID.' },
    requestBody: { schemaRef: 'UpdateBookInputDto' },
    responses: {
      '200': { description: 'Book updated.', schemaRef: 'BookDetailDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Book or target grade not found (`BOOK_NOT_FOUND`).',
        '409': 'Duplicate book code on target grade/language (`BOOK_CODE_EXISTS`).',
        '422': 'Curriculum business rule violation.',
      }),
    },
  },
  {
    method: 'delete',
    path: '/api/v1/curriculum/books/{id}',
    tag: 'Curriculum Books',
    operationId: 'deleteBook',
    summary: 'Delete an unused curriculum book',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN` or `OWNER`.',
      'Book must not be referenced by any student records (otherwise returns `409 BOOK_IN_USE`).',
    ],
    relatedEndpoints: [
      'Alternative for referenced books: Set `isActive: false` via `PATCH /api/v1/curriculum/books/{id}` (`updateBook`).',
      'Batch alternative: `POST /api/v1/curriculum/books/bulk-delete` (`bulkDeleteBooks`).',
    ],
    sideEffects: ['Deletes book and cascades to its topics.'],
    pathParamsSchema: uuidParamSchema,
    paramDescriptions: { id: 'Book UUID.' },
    responses: {
      '204': { description: 'Book deleted.' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Book not found (`BOOK_NOT_FOUND`).',
        '409': 'Book is still referenced by students (`BOOK_IN_USE`).',
      }),
    },
  },

  // ---------------------------------------------------------------------------
  // Curriculum Book Topics
  // ---------------------------------------------------------------------------
  {
    method: 'get',
    path: '/api/v1/curriculum/books/{bookId}/topics',
    tag: 'Curriculum Book Topics',
    operationId: 'listBookTopics',
    summary: 'List ordered subtopics for a book',
    prerequisites: ['Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER`.'],
    relatedEndpoints: [
      'Prerequisite: Fetch `bookId` from `GET /api/v1/curriculum/books` (`listBooks`).',
      'Related: Resolve topics by page range via `GET /api/v1/curriculum/books/{bookId}/topics/lookup` (`lookupBookTopics`).',
    ],
    sideEffects: ['Read-only; returns `[]` when the book has no table-of-contents entries yet.'],
    pathParamsSchema: bookIdParamsSchema,
    paramDescriptions: { bookId: 'Book UUID.' },
    responses: {
      '200': {
        description: 'Ordered array of book subtopics (`[]` if empty).',
        schemaRef: 'BookTopicDto',
        isArray: true,
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Book not found (`BOOK_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'get',
    path: '/api/v1/curriculum/books/{bookId}/topics/lookup',
    tag: 'Curriculum Book Topics',
    operationId: 'lookupBookTopics',
    summary: 'Resolve subtopics matching a page range',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, or `TEACHER`.',
      '`pageEnd` must be `>= pageStart` (defaults to `pageStart`).',
    ],
    relatedEndpoints: [
      'Prerequisite: Obtain `bookId` from `GET /api/v1/curriculum/books` (`listBooks`).',
      'Related: View full TOC via `GET /api/v1/curriculum/books/{bookId}/topics` (`listBookTopics`).',
    ],
    sideEffects: ['Read-only; sets `includesEhbSection: true` when the range overlaps an EHB/TES section.'],
    pathParamsSchema: bookIdParamsSchema,
    queryParamsSchema: lookupBookTopicsQuerySchema,
    paramDescriptions: {
      bookId: 'Book UUID.',
      pageStart: 'Starting page number (1-based).',
      pageEnd: 'Ending page number (defaults to `pageStart`).',
    },
    responses: {
      '200': {
        description: 'Matched subtopics and EHB overlap flag.',
        schemaRef: 'LookupBookTopicsResponseDto',
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Book not found (`BOOK_NOT_FOUND`).',
      }),
    },
  },
  {
    method: 'post',
    path: '/api/v1/curriculum/books/{bookId}/topics',
    tag: 'Curriculum Book Topics',
    operationId: 'createBookTopic',
    summary: 'Add a subtopic entry to a book',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN` or `OWNER`.',
      '`topicNumber` must be unique within the book and `endPage >= startPage`.',
    ],
    relatedEndpoints: [
      'Prerequisite: Verify `bookId` via `GET /api/v1/curriculum/books/{id}` (`getBookById`).',
      'Bulk alternative: `PUT /api/v1/curriculum/books/{bookId}/topics` (`replaceBookTopics`).',
    ],
    sideEffects: ['Auto-sets `isEhbSection: true` when `topicKind` is `EHB` or `TES` if omitted.'],
    pathParamsSchema: bookIdParamsSchema,
    requestBody: { schemaRef: 'CreateBookTopicInputDto' },
    responses: {
      '201': { description: 'Subtopic created.', schemaRef: 'BookTopicDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Book not found (`BOOK_NOT_FOUND`).',
        '409': 'Topic number already exists in this book (`TOPIC_NUMBER_EXISTS`).',
        '422': 'Page range rule violation.',
      }),
    },
  },
  {
    method: 'put',
    path: '/api/v1/curriculum/books/{bookId}/topics',
    tag: 'Curriculum Book Topics',
    operationId: 'replaceBookTopics',
    summary: 'Atomically replace all subtopics of a book',
    prerequisites: [
      'Authenticated role: `SUPER_ADMIN` or `OWNER`.',
      'Maximum 200 topics; topic numbers and page ranges must pass validation.',
    ],
    relatedEndpoints: [
      'Prerequisite: Read existing topics via `GET /api/v1/curriculum/books/{bookId}/topics` (`listBookTopics`).',
    ],
    sideEffects: ['Deletes previous topics and inserts the new ordered list in a single DB transaction.'],
    pathParamsSchema: bookIdParamsSchema,
    requestBody: { schemaRef: 'BulkReplaceBookTopicsInputDto' },
    responses: {
      '200': {
        description: 'Replacement subtopics array (`[]` when cleared).',
        schemaRef: 'BookTopicDto',
        isArray: true,
      },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Book not found (`BOOK_NOT_FOUND`).',
        '422': 'Topic list validation failed (duplicate numbers or invalid page ranges).',
      }),
    },
  },
  {
    method: 'patch',
    path: '/api/v1/curriculum/books/{bookId}/topics/{topicId}',
    tag: 'Curriculum Book Topics',
    operationId: 'updateBookTopic',
    summary: 'Update a single book subtopic',
    prerequisites: ['Authenticated role: `SUPER_ADMIN` or `OWNER`.'],
    relatedEndpoints: [
      'Prerequisite: Obtain `topicId` from `GET /api/v1/curriculum/books/{bookId}/topics` (`listBookTopics`).',
    ],
    sideEffects: ['Updates subtopic fields and validates page ordering against stored values.'],
    pathParamsSchema: bookTopicParamsSchema,
    requestBody: { schemaRef: 'UpdateBookTopicInputDto' },
    responses: {
      '200': { description: 'Subtopic updated.', schemaRef: 'BookTopicDto' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Book or topic not found (`BOOK_NOT_FOUND` / `BOOK_TOPIC_NOT_FOUND`).',
        '409': 'Topic number conflict (`TOPIC_NUMBER_EXISTS`).',
        '422': 'Invalid page range.',
      }),
    },
  },
  {
    method: 'delete',
    path: '/api/v1/curriculum/books/{bookId}/topics/{topicId}',
    tag: 'Curriculum Book Topics',
    operationId: 'deleteBookTopic',
    summary: 'Delete a subtopic from a book',
    prerequisites: ['Authenticated role: `SUPER_ADMIN` or `OWNER`.'],
    relatedEndpoints: [
      'Prerequisite: Obtain `topicId` from `GET /api/v1/curriculum/books/{bookId}/topics` (`listBookTopics`).',
    ],
    sideEffects: ['Removes the subtopic row permanently.'],
    pathParamsSchema: bookTopicParamsSchema,
    responses: {
      '204': { description: 'Subtopic deleted.' },
      ...stdErrors({
        '400': VALIDATION_400,
        '401': AUTH_401,
        '403': ROLE_403,
        '404': 'Book or topic not found (`BOOK_NOT_FOUND` / `BOOK_TOPIC_NOT_FOUND`).',
      }),
    },
  },
];
