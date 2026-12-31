import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  listStaffNotificationsQuerySchema,
  uuidParamSchema,
  type ListStaffNotificationsQuery,
  type PaginatedStaffNotificationsResponse,
  type StaffNotificationDto,
  type UnreadCountResponse,
} from '@sakura/shared';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { Roles } from '../../../common/auth/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { NotificationsService } from '../application/notifications.service';

@ApiTags('Notifications')
@Controller('api/v1/notifications')
@Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER')
export class NotificationsController {
  constructor(
    @Inject(NotificationsService) private readonly notificationsService: NotificationsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Daftar notifikasi staf aktif' })
  async list(
    @Actor() actor: ActorContext,
    @Query(new ZodValidationPipe(listStaffNotificationsQuerySchema))
    query: ListStaffNotificationsQuery,
  ): Promise<PaginatedStaffNotificationsResponse> {
    return this.notificationsService.list(actor, query);
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Jumlah notifikasi belum dibaca' })
  async unreadCount(@Actor() actor: ActorContext): Promise<UnreadCountResponse> {
    return this.notificationsService.unreadCount(actor);
  }

  @Post(':id/read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tandai satu notifikasi sudah dibaca' })
  async markRead(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
  ): Promise<StaffNotificationDto> {
    return this.notificationsService.markRead(actor, params.id);
  }

  @Post('read-all')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tandai semua notifikasi sudah dibaca' })
  async markAllRead(@Actor() actor: ActorContext): Promise<{ updated: number }> {
    return this.notificationsService.markAllRead(actor);
  }
}
