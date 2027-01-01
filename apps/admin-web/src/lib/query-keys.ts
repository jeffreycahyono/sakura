import type {
  ListBooksQuery,
  ListBranchesQuery,
  ListImpersonationAuditQuery,
  ListImpersonationTargetsQuery,
  ListParentsQuery,
  ListRoomsQuery,
  ListSecurityAuditQuery,
  ListStaffNotificationsQuery,
  ListStudentsQuery,
  ListUsersQuery,
  ListWhatsappConversationsQuery,
  ListWhatsappMessagesQuery,
  ListWhatsappTemplatesQuery,
  LookupBookTopicsQuery,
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
    gradeDetail: (id: string) => ['curriculum', 'grades', id] as const,
    books: (query?: Partial<ListBooksQuery>) => ['curriculum', 'books', query ?? {}] as const,
    bookDetail: (id: string) => ['curriculum', 'books', 'detail', id] as const,
    topics: (bookId: string) => ['curriculum', 'topics', bookId] as const,
    topicLookup: (bookId: string, query: Partial<LookupBookTopicsQuery> & { pageStart: number }) =>
      ['curriculum', 'topics', bookId, 'lookup', query] as const,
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
  whatsapp: {
    all: ['whatsapp'] as const,
    sessions: ['whatsapp', 'sessions'] as const,
    readiness: ['whatsapp', 'readiness'] as const,
    templates: (query?: Partial<ListWhatsappTemplatesQuery>) =>
      ['whatsapp', 'templates', query ?? {}] as const,
    conversations: (query?: Partial<ListWhatsappConversationsQuery>) =>
      ['whatsapp', 'conversations', query ?? {}] as const,
    conversationDetail: (id: string) => ['whatsapp', 'conversations', 'detail', id] as const,
    messages: (conversationId: string, query?: Partial<ListWhatsappMessagesQuery>) =>
      ['whatsapp', 'messages', conversationId, query ?? {}] as const,
  },
  notifications: {
    all: ['notifications'] as const,
    list: (query?: Partial<ListStaffNotificationsQuery>) =>
      ['notifications', 'list', query ?? {}] as const,
    unreadCount: ['notifications', 'unread-count'] as const,
  },
};
