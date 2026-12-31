import { Inject, Injectable } from '@nestjs/common';
import type {
  ListStaffNotificationsQuery,
  PaginatedStaffNotificationsResponse,
  StaffNotificationDto,
  UnreadCountResponse,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import { NotFoundDomainError } from '../../../common/errors/domain.error';
import {
  NOTIFICATIONS_REPOSITORY,
  type NotificationsRepository,
} from '../domain/whatsapp.repositories';
import { mapNotificationToDto } from '../presentation/whatsapp.mappers';

@Injectable()
export class NotificationsService {
  constructor(
    @Inject(NOTIFICATIONS_REPOSITORY) private readonly repo: NotificationsRepository,
  ) {}

  async list(
    actor: ActorContext,
    query: ListStaffNotificationsQuery,
  ): Promise<PaginatedStaffNotificationsResponse> {
    const { data, total } = await this.repo.listForUser(actor, query);
    return {
      data: data.map(mapNotificationToDto),
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / query.pageSize),
      },
    };
  }

  async unreadCount(actor: ActorContext): Promise<UnreadCountResponse> {
    const count = await this.repo.countUnreadForUser(actor);
    return { unreadCount: count };
  }

  async markRead(actor: ActorContext, notificationId: string): Promise<StaffNotificationDto> {
    const updated = await this.repo.markRead(actor, notificationId);
    if (!updated) {
      throw new NotFoundDomainError('NOTIFICATION_NOT_FOUND', 'Notifikasi tidak ditemukan.');
    }
    return mapNotificationToDto(updated);
  }

  async markAllRead(actor: ActorContext): Promise<{ updated: number }> {
    const updated = await this.repo.markAllRead(actor);
    return { updated };
  }
}
