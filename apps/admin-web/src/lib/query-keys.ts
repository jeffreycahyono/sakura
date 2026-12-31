import type {
  ListBranchesQuery,
  ListImpersonationAuditQuery,
  ListImpersonationTargetsQuery,
  ListParentsQuery,
  ListRoomsQuery,
  ListSecurityAuditQuery,
  ListStudentsQuery,
  ListUsersQuery,
} from '@sakura/shared';

export const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  impersonation: {
    all: ['impersonation'] as const,
    targets: (query?: Partial<ListImpersonationTargetsQuery>) =>
      ['impersonation', 'targets', query ?? {}] as const,
  },
  audit: {
    all: ['audit'] as const,
    impersonation: (query?: Partial<ListImpersonationAuditQuery>) =>
      ['audit', 'impersonation', query ?? {}] as const,
    security: (query?: Partial<ListSecurityAuditQuery>) =>
      ['audit', 'security', query ?? {}] as const,
  },
  branches: {
    all: ['branches'] as const,
    list: (query?: ListBranchesQuery) => ['branches', 'list', query ?? {}] as const,
    detail: (id: string) => ['branches', 'detail', id] as const,
  },
  rooms: {
    all: ['rooms'] as const,
    byBranch: (branchId: string, query?: ListRoomsQuery) =>
      ['rooms', 'branch', branchId, query ?? {}] as const,
  },
  users: {
    all: ['users'] as const,
    list: (query?: Partial<ListUsersQuery>) => ['users', 'list', query ?? {}] as const,
    detail: (id: string) => ['users', 'detail', id] as const,
  },
  curriculum: {
    all: ['curriculum'] as const,
    grades: ['curriculum', 'grades'] as const,
  },
  parents: {
    all: ['parents'] as const,
    list: (query?: Partial<ListParentsQuery>) => ['parents', 'list', query ?? {}] as const,
    detail: (id: string) => ['parents', 'detail', id] as const,
    me: ['parents', 'me'] as const,
  },
  students: {
    all: ['students'] as const,
    list: (query?: Partial<ListStudentsQuery>) => ['students', 'list', query ?? {}] as const,
    detail: (id: string) => ['students', 'detail', id] as const,
  },
  studentSync: {
    all: ['student-sync'] as const,
    capabilities: ['student-sync', 'capabilities'] as const,
    profile: (branchId?: string) => ['student-sync', 'profile', branchId ?? 'default'] as const,
  },
};
