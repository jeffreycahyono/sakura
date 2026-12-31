import { Body, Controller, Headers, HttpCode, HttpStatus, Inject, Post, Req } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { FastifyRequest } from 'fastify';
import { Public } from '../../../common/auth/public.decorator';
import {
  WhatsappWebhookService,
  type WahaWebhookEnvelope,
} from '../application/whatsapp-webhook.service';

@ApiTags('WhatsApp Webhooks')
@Controller('api/v1/whatsapp/webhooks')
export class WhatsappWebhooksController {
  constructor(
    @Inject(WhatsappWebhookService) private readonly webhookService: WhatsappWebhookService,
  ) {}

  @Public()
  @Post('waha')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Receiver webhook WAHA Core (verifikasi HMAC-SHA512)' })
  async receiveWahaWebhook(
    @Req() req: FastifyRequest & { rawBody?: Buffer },
    @Headers('x-webhook-hmac') hmacHeader: string | undefined,
    @Body() body: WahaWebhookEnvelope,
  ) {
    const rawBody = req.rawBody ?? Buffer.from(JSON.stringify(body ?? {}));
    return this.webhookService.handleWebhook({
      rawBody,
      signatureHeader: hmacHeader,
      body: body ?? {},
    });
  }
}
