import {
  Body,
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
  listWhatsappConversationsQuerySchema,
  listWhatsappMessagesQuerySchema,
  relinkConversationSchema,
  sendWhatsappMessageSchema,
  uuidParamSchema,
  type ListWhatsappConversationsQuery,
  type ListWhatsappMessagesQuery,
  type PaginatedWhatsappConversationsResponse,
  type PaginatedWhatsappMessagesResponse,
  type RelinkConversationInput,
  type SendWhatsappMessageInput,
  type SendWhatsappMessageResponse,
  type WhatsappConversationDetailDto,
  type WhatsappConversationDto,
} from '@sakura/shared';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { DisallowImpersonation } from '../../../common/auth/disallow-impersonation.decorator';
import { Roles } from '../../../common/auth/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { WhatsappMessagingService } from '../application/whatsapp-messaging.service';

@ApiTags('WhatsApp Messaging')
@Controller('api/v1/whatsapp')
@Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
export class WhatsappMessagesController {
  constructor(
    @Inject(WhatsappMessagingService) private readonly messagingService: WhatsappMessagingService,
  ) {}

  @Get('conversations')
  @ApiOperation({ summary: 'Daftar percakapan dua arah WhatsApp' })
  async listConversations(
    @Actor() actor: ActorContext,
    @Query(new ZodValidationPipe(listWhatsappConversationsQuerySchema))
    query: ListWhatsappConversationsQuery,
  ): Promise<PaginatedWhatsappConversationsResponse> {
    return this.messagingService.listConversations(actor, query);
  }

  @Get('conversations/:id')
  @ApiOperation({ summary: 'Detail percakapan WhatsApp beserta profil keluarga & anak' })
  async getConversation(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
  ): Promise<WhatsappConversationDetailDto> {
    return this.messagingService.getConversationDetail(actor, params.id);
  }

  @Get('conversations/:id/messages')
  @ApiOperation({ summary: 'Riwayat pesan dalam percakapan WhatsApp' })
  async listMessages(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
    @Query(new ZodValidationPipe(listWhatsappMessagesQuerySchema)) query: ListWhatsappMessagesQuery,
  ): Promise<PaginatedWhatsappMessagesResponse> {
    return this.messagingService.listMessages(actor, params.id, query);
  }

  @Post('conversations/:id/read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tandai percakapan sudah dibaca (reset unread + sendSeen)' })
  async markRead(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
  ): Promise<WhatsappConversationDto> {
    return this.messagingService.markConversationRead(actor, params.id);
  }

  @Post('conversations/:id/relink-parent')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tautkan percakapan nomor belum dikenal ke data keluarga terdaftar' })
  async relinkParent(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
    @Body(new ZodValidationPipe(relinkConversationSchema)) body: RelinkConversationInput,
  ): Promise<WhatsappConversationDetailDto> {
    return this.messagingService.relinkConversation(actor, params.id, body);
  }

  @Post('messages/send')
  @DisallowImpersonation()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Kirim pesan WhatsApp (template atau kustom) melalui sesi cabang' })
  async sendMessage(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(sendWhatsappMessageSchema)) body: SendWhatsappMessageInput,
  ): Promise<SendWhatsappMessageResponse> {
    return this.messagingService.sendMessage(actor, body);
  }
}
