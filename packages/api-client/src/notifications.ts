import {
  paginatedStaffNotificationsResponseSchema,
  staffNotificationDtoSchema,
  unreadCountResponseSchema,
  type ListStaffNotificationsQuery,
  type PaginatedStaffNotificationsResponse,
  type StaffNotificationDto,
  type UnreadCountResponse,
} from '@sakura/shared';
import { z } from 'zod';
import type { RequestOptions } from './http.js';

type RequestFn = <T>(
  path: string,
  options: RequestOptions,
  schema?: z.ZodSchema<T>,
) => Promise<T>;

const markAllReadSchema = z.object({ updated: z.number().int().min(0) });

export function createNotificationsApiModule(request: RequestFn) {
  return {
    notifications: {
      list: (
        query?: Partial<ListStaffNotificationsQuery>,
      ): Promise<PaginatedStaffNotificationsResponse> =>
        request(
          '/api/v1/notifications',
          { method: 'GET', query: query as Record<string, string | number | boolean | undefined> },
          paginatedStaffNotificationsResponseSchema,
        ),
      unreadCount: (): Promise<UnreadCountResponse> =>
        request('/api/v1/notifications/unread-count', { method: 'GET' }, unreadCountResponseSchema),
      markRead: (id: string): Promise<StaffNotificationDto> =>
        request(
          `/api/v1/notifications/${encodeURIComponent(id)}/read`,
          { method: 'POST' },
          staffNotificationDtoSchema,
        ),
      markAllRead: (): Promise<{ updated: number }> =>
        request('/api/v1/notifications/read-all', { method: 'POST' }, markAllReadSchema),
    },
  };
}
