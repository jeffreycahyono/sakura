import {
  branchListResponseSchema,
  branchWithCountsSchema,
  paginatedUsersResponseSchema,
  roomListResponseSchema,
  roomSchema,
  userSchema,
  type BranchWithCountsDto,
  type CreateBranchFormInput,
  type CreateRoomFormInput,
  type CreateStaffUserFormInput,
  type ListBranchesQuery,
  type ListRoomsQuery,
  type ListUsersQuery,
  type PaginatedUsersResponse,
  type RoomDto,
  type UpdateBranchFormInput,
  type UpdateRoomInput,
  type UpdateUserFormInput,
  type UserDto,
} from '@sakura/shared';
import { z } from 'zod';
import { createAuthApiModules } from './auth.js';
import { createCurriculumApiModule } from './curriculum.js';
import { createHttpClient, type HttpClientConfig } from './http.js';
import { createNotificationsApiModule } from './notifications.js';
import { createPushApiModule } from './push.js';
import { createStorageApiModule } from './storage.js';
import { createStudentsApiModules } from './students.js';
import { createWhatsappApiModule } from './whatsapp.js';

const healthLiveSchema = z.object({
  status: z.string(),
  version: z.string().optional(),
});

const healthReadySchema = z.object({
  status: z.string(),
  version: z.string().optional(),
  checks: z.object({
    postgres: z.string(),
    storage: z.string().optional(),
  }),
});

export function createSakuraApiClient(config: HttpClientConfig) {
  const { request } = createHttpClient(config);
  const authModules = createAuthApiModules(request, config.baseUrl);
  const storageModule = createStorageApiModule(request);
  const curriculumModule = createCurriculumApiModule(request);
  const studentsModules = createStudentsApiModules(request);
  const whatsappModule = createWhatsappApiModule(request);
  const notificationsModule = createNotificationsApiModule(request);
  const pushModule = createPushApiModule(request);

  return {
    ...authModules,
    ...storageModule,
    curriculum: curriculumModule,
    ...studentsModules,
    ...whatsappModule,
    ...notificationsModule,
    ...pushModule,
    health: {
      live: () => request('/health/live', { method: 'GET' }, healthLiveSchema),
      ready: () => request('/health/ready', { method: 'GET' }, healthReadySchema),
    },
    branches: {
      list: (query?: ListBranchesQuery): Promise<BranchWithCountsDto[]> =>
        request(
          '/api/v1/branches',
          { method: 'GET', query: query as Record<string, string | number | boolean | undefined> },
          branchListResponseSchema,
        ),
      get: (id: string): Promise<BranchWithCountsDto> =>
        request(`/api/v1/branches/${encodeURIComponent(id)}`, { method: 'GET' }, branchWithCountsSchema),
      create: (input: CreateBranchFormInput): Promise<BranchWithCountsDto> =>
        request('/api/v1/branches', { method: 'POST', body: input }, branchWithCountsSchema),
      update: (id: string, input: UpdateBranchFormInput): Promise<BranchWithCountsDto> =>
        request(
          `/api/v1/branches/${encodeURIComponent(id)}`,
          { method: 'PATCH', body: input },
          branchWithCountsSchema,
        ),
    },
    rooms: {
      listByBranch: (branchId: string, query?: ListRoomsQuery): Promise<RoomDto[]> =>
        request(
          `/api/v1/branches/${encodeURIComponent(branchId)}/rooms`,
          { method: 'GET', query: query as Record<string, string | number | boolean | undefined> },
          roomListResponseSchema,
        ),
      create: (branchId: string, input: CreateRoomFormInput): Promise<RoomDto> =>
        request(
          `/api/v1/branches/${encodeURIComponent(branchId)}/rooms`,
          { method: 'POST', body: input },
          roomSchema,
        ),
      update: (id: string, input: UpdateRoomInput): Promise<RoomDto> =>
        request(`/api/v1/rooms/${encodeURIComponent(id)}`, { method: 'PATCH', body: input }, roomSchema),
      delete: (id: string): Promise<void> =>
        request<void>(`/api/v1/rooms/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    },
    users: {
      list: (query?: Partial<ListUsersQuery>): Promise<PaginatedUsersResponse> =>
        request(
          '/api/v1/users',
          { method: 'GET', query: query as Record<string, string | number | boolean | undefined> },
          paginatedUsersResponseSchema,
        ),
      get: (id: string): Promise<UserDto> =>
        request(`/api/v1/users/${encodeURIComponent(id)}`, { method: 'GET' }, userSchema),
      create: (input: CreateStaffUserFormInput): Promise<UserDto> =>
        request('/api/v1/users', { method: 'POST', body: input }, userSchema),
      update: (id: string, input: UpdateUserFormInput): Promise<UserDto> =>
        request(`/api/v1/users/${encodeURIComponent(id)}`, { method: 'PATCH', body: input }, userSchema),
    },
  };
}

export type SakuraApiClient = ReturnType<typeof createSakuraApiClient>;
