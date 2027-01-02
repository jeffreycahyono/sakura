import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  branchIdParamSchema,
  initWhatsappSessionSchema,
  requestPairingCodeSchema,
  testOtpMessageSchema,
  type InitWhatsappSessionInput,
  type ListWhatsappSessionsResponse,
  type PairingCodeResponse,
  type RequestPairingCodeInput,
  type SyncWahaMessagesResponse,
  type TestOtpMessageInput,
  type WhatsappQrResponse,
  type WhatsappReadinessResponse,
  type WhatsappSessionDto,
} from '@sakura/shared';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { DisallowImpersonation } from '../../../common/auth/disallow-impersonation.decorator';
import { Roles } from '../../../common/auth/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { WhatsappSessionService } from '../application/whatsapp-session.service';

@ApiTags('WhatsApp')
@Controller('api/v1/whatsapp')
@Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
export class WhatsappSessionsController {
  constructor(
    @Inject(WhatsappSessionService) private readonly sessionService: WhatsappSessionService,
  ) {}

  @Get('sessions')
  @ApiOperation({ summary: 'Daftar status sesi WAHA seluruh cabang yang dapat diakses' })
  async listSessions(@Actor() actor: ActorContext): Promise<ListWhatsappSessionsResponse> {
    return this.sessionService.listSessions(actor);
  }

  @Get('readiness')
  @ApiOperation({ summary: 'Status kesiapan WAHA Core, sesi cabang, webhook & parents-pwa OTP' })
  async getReadiness(@Actor() actor: ActorContext): Promise<WhatsappReadinessResponse> {
    return this.sessionService.getReadiness(actor);
  }

  @Post('sessions/:branchId/init')
  @DisallowImpersonation()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Buat / perbarui sesi WAHA untuk cabang dan daftarkan webhook HMAC' })
  async initSession(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(branchIdParamSchema)) params: { branchId: string },
    @Body(new ZodValidationPipe(initWhatsappSessionSchema)) body: InitWhatsappSessionInput,
  ): Promise<WhatsappSessionDto> {
    return this.sessionService.initSession(actor, params.branchId, body);
  }

  @Get('sessions/:branchId/qr')
  @ApiOperation({ summary: 'Ambil QR Code penautan perangkat WhatsApp untuk cabang' })
  async getQr(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(branchIdParamSchema)) params: { branchId: string },
  ): Promise<WhatsappQrResponse> {
    return this.sessionService.getQr(actor, params.branchId);
  }

  @Post('sessions/:branchId/pairing-code')
  @DisallowImpersonation()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Minta 8-digit pairing code WAHA untuk penautan jarak jauh' })
  async requestPairingCode(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(branchIdParamSchema)) params: { branchId: string },
    @Body(new ZodValidationPipe(requestPairingCodeSchema)) body: RequestPairingCodeInput,
  ): Promise<PairingCodeResponse> {
    return this.sessionService.requestPairingCode(actor, params.branchId, body.phoneWhatsapp);
  }

  @Post('sessions/:branchId/restart')
  @DisallowImpersonation()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Restart sesi WAHA cabang' })
  async restart(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(branchIdParamSchema)) params: { branchId: string },
  ): Promise<WhatsappSessionDto> {
    return this.sessionService.performAction(actor, params.branchId, 'restart');
  }

  @Post('sessions/:branchId/stop')
  @DisallowImpersonation()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Hentikan sementara sesi WAHA cabang tanpa logout' })
  async stop(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(branchIdParamSchema)) params: { branchId: string },
  ): Promise<WhatsappSessionDto> {
    return this.sessionService.performAction(actor, params.branchId, 'stop');
  }

  @Post('sessions/:branchId/logout')
  @DisallowImpersonation()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Putuskan tautan perangkat WhatsApp & logout sesi WAHA cabang' })
  async logout(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(branchIdParamSchema)) params: { branchId: string },
  ): Promise<WhatsappSessionDto> {
    return this.sessionService.performAction(actor, params.branchId, 'logout');
  }

  @Post('sessions/:branchId/sync-webhook')
  @DisallowImpersonation()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Daftarkan ulang konfigurasi webhook HMAC pada sesi WAHA cabang' })
  async syncWebhook(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(branchIdParamSchema)) params: { branchId: string },
  ): Promise<WhatsappSessionDto> {
    return this.sessionService.performAction(actor, params.branchId, 'sync-webhook');
  }

  @Post('sessions/:branchId/sync-messages')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tarik status sesi & pesan terbaru langsung dari WAHA (pull fallback)' })
  async syncMessages(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(branchIdParamSchema)) params: { branchId: string },
  ): Promise<SyncWahaMessagesResponse> {
    return this.sessionService.syncRecentFromWaha(actor, params.branchId);
  }

  @Post('sessions/:branchId/test-otp')
  @DisallowImpersonation()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Kirim pesan uji coba koneksi/OTP melalui sesi WAHA cabang' })
  async sendTestOtp(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(branchIdParamSchema)) params: { branchId: string },
    @Body(new ZodValidationPipe(testOtpMessageSchema)) body: TestOtpMessageInput,
  ): Promise<{ ok: true; sessionName: string; wahaMessageId: string | null }> {
    return this.sessionService.sendTestOtp(actor, params.branchId, body);
  }
}
