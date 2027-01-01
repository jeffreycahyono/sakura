import {
  bookDetailSchema,
  bookTopicListResponseSchema,
  bookTopicSchema,
  bulkDeleteBooksResponseSchema,
  curriculumGradeListResponseSchema,
  curriculumGradeWithStatsSchema,
  importCurriculumCatalogCommitResponseSchema,
  importCurriculumCatalogPreviewResponseSchema,
  lookupBookTopicsResponseSchema,
  paginatedBooksResponseSchema,
  type BookDetailDto,
  type BookTopicDto,
  type BulkDeleteBooksInput,
  type BulkDeleteBooksResponse,
  type BulkReplaceBookTopicsInput,
  type CreateBookFormInput,
  type CreateBookTopicFormInput,
  type CurriculumGradeDto,
  type CurriculumGradeWithStatsDto,
  type ImportCurriculumCatalogCommitResponse,
  type ImportCurriculumCatalogInput,
  type ImportCurriculumCatalogPreviewResponse,
  type ListBooksQuery,
  type LookupBookTopicsQuery,
  type LookupBookTopicsResponse,
  type PaginatedBooksResponse,
  type SyncCurriculumGoogleSheetInput,
  type UpdateBookFormInput,
  type UpdateBookTopicFormInput,
  type UpdateCurriculumGradeFormInput,
} from '@sakura/shared';
import type { createHttpClient } from './http.js';

type RequestFn = ReturnType<typeof createHttpClient>['request'];

export function createCurriculumApiModule(request: RequestFn) {
  return {
    listGrades: (): Promise<CurriculumGradeDto[]> =>
      request('/api/v1/curriculum/grades', { method: 'GET' }, curriculumGradeListResponseSchema),
    getGrade: (id: string): Promise<CurriculumGradeWithStatsDto> =>
      request(
        `/api/v1/curriculum/grades/${encodeURIComponent(id)}`,
        { method: 'GET' },
        curriculumGradeWithStatsSchema,
      ),
    updateGrade: (
      id: string,
      input: UpdateCurriculumGradeFormInput,
    ): Promise<CurriculumGradeWithStatsDto> =>
      request(
        `/api/v1/curriculum/grades/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: input },
        curriculumGradeWithStatsSchema,
      ),
    listBooks: (query?: Partial<ListBooksQuery>): Promise<PaginatedBooksResponse> =>
      request(
        '/api/v1/curriculum/books',
        { method: 'GET', query: query as Record<string, string | number | boolean | undefined> },
        paginatedBooksResponseSchema,
      ),
    getBook: (id: string): Promise<BookDetailDto> =>
      request(
        `/api/v1/curriculum/books/${encodeURIComponent(id)}`,
        { method: 'GET' },
        bookDetailSchema,
      ),
    createBook: (input: CreateBookFormInput): Promise<BookDetailDto> =>
      request('/api/v1/curriculum/books', { method: 'POST', body: input }, bookDetailSchema),
    updateBook: (id: string, input: UpdateBookFormInput): Promise<BookDetailDto> =>
      request(
        `/api/v1/curriculum/books/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: input },
        bookDetailSchema,
      ),
    deleteBook: (id: string): Promise<void> =>
      request<void>(`/api/v1/curriculum/books/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    bulkDeleteBooks: (input: BulkDeleteBooksInput): Promise<BulkDeleteBooksResponse> =>
      request(
        '/api/v1/curriculum/books/bulk-delete',
        { method: 'POST', body: input },
        bulkDeleteBooksResponseSchema,
      ),
    listTopics: (bookId: string): Promise<BookTopicDto[]> =>
      request(
        `/api/v1/curriculum/books/${encodeURIComponent(bookId)}/topics`,
        { method: 'GET' },
        bookTopicListResponseSchema,
      ),
    lookupTopics: (
      bookId: string,
      query: Partial<LookupBookTopicsQuery> & { pageStart: number },
    ): Promise<LookupBookTopicsResponse> =>
      request(
        `/api/v1/curriculum/books/${encodeURIComponent(bookId)}/topics/lookup`,
        { method: 'GET', query: query as Record<string, string | number | boolean | undefined> },
        lookupBookTopicsResponseSchema,
      ),
    createTopic: (bookId: string, input: CreateBookTopicFormInput): Promise<BookTopicDto> =>
      request(
        `/api/v1/curriculum/books/${encodeURIComponent(bookId)}/topics`,
        { method: 'POST', body: input },
        bookTopicSchema,
      ),
    updateTopic: (
      bookId: string,
      topicId: string,
      input: UpdateBookTopicFormInput,
    ): Promise<BookTopicDto> =>
      request(
        `/api/v1/curriculum/books/${encodeURIComponent(bookId)}/topics/${encodeURIComponent(topicId)}`,
        { method: 'PATCH', body: input },
        bookTopicSchema,
      ),
    deleteTopic: (bookId: string, topicId: string): Promise<void> =>
      request<void>(
        `/api/v1/curriculum/books/${encodeURIComponent(bookId)}/topics/${encodeURIComponent(topicId)}`,
        { method: 'DELETE' },
      ),
    replaceTopics: (bookId: string, input: BulkReplaceBookTopicsInput): Promise<BookTopicDto[]> =>
      request(
        `/api/v1/curriculum/books/${encodeURIComponent(bookId)}/topics`,
        { method: 'PUT', body: input },
        bookTopicListResponseSchema,
      ),
    previewImportTsv: (
      input: ImportCurriculumCatalogInput,
    ): Promise<ImportCurriculumCatalogPreviewResponse> =>
      request(
        '/api/v1/curriculum/books/import-tsv/preview',
        { method: 'POST', body: input },
        importCurriculumCatalogPreviewResponseSchema,
      ),
    commitImportTsv: (
      input: ImportCurriculumCatalogInput,
    ): Promise<ImportCurriculumCatalogCommitResponse> =>
      request(
        '/api/v1/curriculum/books/import-tsv/commit',
        { method: 'POST', body: input },
        importCurriculumCatalogCommitResponseSchema,
      ),
    previewSyncGoogleSheet: (
      input: SyncCurriculumGoogleSheetInput,
    ): Promise<ImportCurriculumCatalogPreviewResponse> =>
      request(
        '/api/v1/curriculum/books/sync-google-sheet/preview',
        { method: 'POST', body: input },
        importCurriculumCatalogPreviewResponseSchema,
      ),
    commitSyncGoogleSheet: (
      input: SyncCurriculumGoogleSheetInput,
    ): Promise<ImportCurriculumCatalogCommitResponse> =>
      request(
        '/api/v1/curriculum/books/sync-google-sheet/commit',
        { method: 'POST', body: input },
        importCurriculumCatalogCommitResponseSchema,
      ),
  };
}
