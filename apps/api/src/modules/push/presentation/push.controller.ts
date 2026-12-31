import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  pushSubscriptionDeleteSchema,
  pushSubscriptionInputSchema,
  type PushSubscriptionDeleteInput,
  type PushSubscriptionInput,
  type PushSubscriptionStatusResponse,
  type PushTestResponse,
  type VapidPublicKeyResponse,
} from '@sakura/shared';
import type { FastifyRequest } from 'fastify';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { DisallowImpersonation } from '../../../common/auth/disallow-impersonation.decorator';
import { Roles } from '../../../common/auth/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { PushService } from '../application/push.service';

@ApiTags('Web Push')
@Controller('api/v1/push')
export class PushController {
  constructor(@Inject(PushService) private readonly pushService: PushService) {}

  @Get('vapid-public-key')
  @ApiOperation({ summary: 'Dapatkan VAPID public key untuk pendaftaran Web Push' })
  getVapidPublicKey(): VapidPublicKeyResponse {
    return this.pushService.getVapidPublicKey();
  }

  @Get('subscriptions/status')
  @Roles('PARENT')
  @ApiOperation({ summary: 'Status langganan notifikasi perangkat milik Orang Tua aktif' })
  async getStatus(@Actor() actor: ActorContext): Promise<PushSubscriptionStatusResponse> {
    return this.pushService.getStatus(actor);
  }

  @Post('subscriptions')
  @Roles('PARENT')
  @DisallowImpersonation()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Daftarkan endpoint Web Push perangkat Orang Tua' })
  async subscribe(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(pushSubscriptionInputSchema)) body: PushSubscriptionInput,
    @Req() req: FastifyRequest,
  ): Promise<PushSubscriptionStatusResponse> {
    const ua = req.headers['user-agent'];
    const userAgent = Array.isArray(ua) ? (ua[0] ?? null) : (ua ?? null);
    return this.pushService.subscribe(actor, body, userAgent);
  }

  @Delete('subscriptions')
  @Roles('PARENT')
  @DisallowImpersonation()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Hapus endpoint Web Push perangkat Orang Tua' })
  async unsubscribe(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(pushSubscriptionDeleteSchema)) body: PushSubscriptionDeleteInput,
  ): Promise<PushSubscriptionStatusResponse> {
    return this.pushService.unsubscribe(actor, body.endpoint);
  }

  @Post('test')
  @Roles('PARENT')
  @DisallowImpersonation()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Kirim notifikasi uji coba ke perangkat Orang Tua terdaftar' })
  async sendTest(@Actor() actor: ActorContext): Promise<PushTestResponse> {
    return this.pushService.sendTestNotification(actor);
  }
}
