import {
  curriculumGradeListResponseSchema,
  paginatedParentsResponseSchema,
  paginatedStudentsResponseSchema,
  parentDetailSchema,
  parentMeResponseSchema,
  removeParentMemberResponseSchema,
  studentDetailSchema,
  type CreateParentFormInput,
  type CreateParentMemberFormInput,
  type CreateStudentFormInput,
  type CurriculumGradeDto,
  type ListParentsQuery,
  type ListStudentsQuery,
  type PaginatedParentsResponse,
  type PaginatedStudentsResponse,
  type ParentDetailDto,
  type ParentMeResponse,
  type RemoveParentMemberResponse,
  type StudentDetailDto,
  type UpdateParentFormInput,
  type UpdateParentMemberFormInput,
  type UpdateStudentFormInput,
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
  };
}
