import {
  aiSuggestMappingResponseSchema,
  curriculumGradeListResponseSchema,
  extractSyncSourceResponseSchema,
  googleSheetInspectResponseSchema,
  paginatedParentsResponseSchema,
  paginatedStudentsResponseSchema,
  parentDetailSchema,
  parentMeResponseSchema,
  removeParentMemberResponseSchema,
  studentDetailSchema,
  studentSyncCapabilitiesResponseSchema,
  studentSyncCommitResponseSchema,
  studentSyncPreviewResponseSchema,
  studentSyncProfileSchema,
  studentSyncProfileWithRunsSchema,
  type AiSuggestMappingInput,
  type AiSuggestMappingResponse,
  type CreateParentFormInput,
  type CreateParentMemberFormInput,
  type CreateStudentFormInput,
  type CurriculumGradeDto,
  type ExtractSyncSourceInput,
  type ExtractSyncSourceResponse,
  type GoogleSheetInspectInput,
  type GoogleSheetInspectResponse,
  type ListParentsQuery,
  type ListStudentsQuery,
  type PaginatedParentsResponse,
  type PaginatedStudentsResponse,
  type ParentDetailDto,
  type ParentMeResponse,
  type RemoveParentMemberResponse,
  type StudentDetailDto,
  type StudentSyncCapabilitiesResponse,
  type StudentSyncCommitInput,
  type StudentSyncCommitResponse,
  type StudentSyncPreviewInput,
  type StudentSyncPreviewResponse,
  type StudentSyncProfileDto,
  type StudentSyncProfileWithRunsResponse,
  type UpdateParentFormInput,
  type UpdateParentMemberFormInput,
  type UpdateStudentFormInput,
  type UpsertStudentSyncProfileInput,
} from '@sakura/shared';
import type { createHttpClient } from './http.js';

type RequestFn = ReturnType<typeof createHttpClient>['request'];

export function createStudentsApiModules(request: RequestFn) {
  return {
    curriculum: {
      listGrades: (): Promise<CurriculumGradeDto[]> =>
        request('/api/v1/curriculum/grades', { method: 'GET' }, curriculumGradeListResponseSchema),
    },
    parents: {
      list: (query?: Partial<ListParentsQuery>): Promise<PaginatedParentsResponse> =>
        request(
          '/api/v1/parents',
          { method: 'GET', query: query as Record<string, string | number | boolean | undefined> },
          paginatedParentsResponseSchema,
        ),
      me: (): Promise<ParentMeResponse> =>
        request('/api/v1/parents/me', { method: 'GET' }, parentMeResponseSchema),
      get: (id: string): Promise<ParentDetailDto> =>
        request(
          `/api/v1/parents/${encodeURIComponent(id)}`,
          { method: 'GET' },
          parentDetailSchema,
        ),
      create: (input: CreateParentFormInput): Promise<ParentDetailDto> =>
        request('/api/v1/parents', { method: 'POST', body: input }, parentDetailSchema),
      update: (id: string, input: UpdateParentFormInput): Promise<ParentDetailDto> =>
        request(
          `/api/v1/parents/${encodeURIComponent(id)}`,
          { method: 'PATCH', body: input },
          parentDetailSchema,
        ),
      addMember: (
        parentId: string,
        input: CreateParentMemberFormInput,
      ): Promise<ParentDetailDto> =>
        request(
          `/api/v1/parents/${encodeURIComponent(parentId)}/members`,
          { method: 'POST', body: input },
          parentDetailSchema,
        ),
      updateMember: (
        parentId: string,
        memberId: string,
        input: UpdateParentMemberFormInput,
      ): Promise<ParentDetailDto> =>
        request(
          `/api/v1/parents/${encodeURIComponent(parentId)}/members/${encodeURIComponent(memberId)}`,
          { method: 'PATCH', body: input },
          parentDetailSchema,
        ),
      removeMember: (
        parentId: string,
        memberId: string,
      ): Promise<RemoveParentMemberResponse> =>
        request(
          `/api/v1/parents/${encodeURIComponent(parentId)}/members/${encodeURIComponent(memberId)}`,
          { method: 'DELETE' },
          removeParentMemberResponseSchema,
        ),
    },
    students: {
      list: (query?: Partial<ListStudentsQuery>): Promise<PaginatedStudentsResponse> =>
        request(
          '/api/v1/students',
          { method: 'GET', query: query as Record<string, string | number | boolean | undefined> },
          paginatedStudentsResponseSchema,
        ),
      get: (id: string, options?: { includeDeleted?: boolean }): Promise<StudentDetailDto> =>
        request(
          `/api/v1/students/${encodeURIComponent(id)}`,
          {
            method: 'GET',
            query: options?.includeDeleted ? { includeDeleted: true } : undefined,
          },
          studentDetailSchema,
        ),
      create: (input: CreateStudentFormInput): Promise<StudentDetailDto> =>
        request('/api/v1/students', { method: 'POST', body: input }, studentDetailSchema),
      update: (id: string, input: UpdateStudentFormInput): Promise<StudentDetailDto> =>
        request(
          `/api/v1/students/${encodeURIComponent(id)}`,
          { method: 'PATCH', body: input },
          studentDetailSchema,
        ),
      delete: (id: string): Promise<void> =>
        request<void>(`/api/v1/students/${encodeURIComponent(id)}`, { method: 'DELETE' }),
      restore: (id: string): Promise<StudentDetailDto> =>
        request(
          `/api/v1/students/${encodeURIComponent(id)}/restore`,
          { method: 'POST' },
          studentDetailSchema,
        ),
    },
    studentSync: {
      capabilities: (): Promise<StudentSyncCapabilitiesResponse> =>
        request(
          '/api/v1/students/sync/capabilities',
          { method: 'GET' },
          studentSyncCapabilitiesResponseSchema,
        ),
      getProfile: (branchId?: string): Promise<StudentSyncProfileWithRunsResponse> =>
        request(
          '/api/v1/students/sync/profile',
          { method: 'GET', query: branchId ? { branchId } : undefined },
          studentSyncProfileWithRunsSchema,
        ),
      saveProfile: (input: UpsertStudentSyncProfileInput): Promise<StudentSyncProfileDto> =>
        request(
          '/api/v1/students/sync/profile',
          { method: 'PUT', body: input },
          studentSyncProfileSchema,
        ),
      inspectGoogleSheet: (input: GoogleSheetInspectInput): Promise<GoogleSheetInspectResponse> =>
        request(
          '/api/v1/students/sync/google-sheet/inspect',
          { method: 'POST', body: input },
          googleSheetInspectResponseSchema,
        ),
      extractJson: (input: ExtractSyncSourceInput): Promise<ExtractSyncSourceResponse> =>
        request(
          '/api/v1/students/sync/extract',
          { method: 'POST', body: input },
          extractSyncSourceResponseSchema,
        ),
      extractFile: (input: {
        file: File | Blob;
        filename?: string;
        branchId?: string;
        sheetName?: string;
        headerRowIndex?: number;
      }): Promise<ExtractSyncSourceResponse> => {
        const form = new FormData();
        if (input.branchId) form.append('branchId', input.branchId);
        if (input.sheetName) form.append('sheetName', input.sheetName);
        if (input.headerRowIndex) form.append('headerRowIndex', String(input.headerRowIndex));
        if (input.filename) {
          form.append('file', input.file, input.filename);
        } else {
          form.append('file', input.file);
        }
        return request(
          '/api/v1/students/sync/extract',
          { method: 'POST', body: form },
          extractSyncSourceResponseSchema,
        );
      },
      aiSuggestMapping: (input: AiSuggestMappingInput): Promise<AiSuggestMappingResponse> =>
        request(
          '/api/v1/students/sync/ai-suggest-mapping',
          { method: 'POST', body: input },
          aiSuggestMappingResponseSchema,
        ),
      preview: (input: StudentSyncPreviewInput): Promise<StudentSyncPreviewResponse> =>
        request(
          '/api/v1/students/sync/preview',
          { method: 'POST', body: input },
          studentSyncPreviewResponseSchema,
        ),
      commit: (input: StudentSyncCommitInput): Promise<StudentSyncCommitResponse> =>
        request(
          '/api/v1/students/sync/commit',
          { method: 'POST', body: input },
          studentSyncCommitResponseSchema,
        ),
    },
  };
}
