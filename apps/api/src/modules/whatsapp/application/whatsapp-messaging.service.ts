import { Inject, Injectable } from '@nestjs/common';
import {
  buildMessagePreview,
  renderWhatsappTemplate,
  toWahaChatId,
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
import type { ActorContext } from '../../../common/auth/actor-context';
import { AUDIT_LOGGER, type SecurityAuditLogger } from '../../../common/auth/audit-logger.token';
import { ValidationDomainError } from '../../../common/errors/domain.error';
import { RealtimeService } from '../../realtime/realtime.service';
import {
  WhatsappConversationNotFoundError,
  WhatsappNotificationOptOutError,
  WhatsappRateLimitedError,
  WhatsappSessionNotFoundError,
  WhatsappSessionNotReadyError,
  WhatsappTemplateNotFoundError,
} from '../domain/whatsapp.errors';
import { assertWhatsappBranchAccess } from '../domain/whatsapp.policies';
import {
  WA_RATE_LIMITER,
  WAHA_GATEWAY,
  type WahaGateway,
  type WaRateLimiter,
} from '../domain/whatsapp.ports';
import {
  WHATSAPP_REPOSITORY,
  type MatchedParentInfo,
  type WhatsappRepository,
} from '../domain/whatsapp.repositories';
import {
  mapConversationDetailToDto,
  mapConversationToDto,
  mapMessageToDto,
} from '../presentation/whatsapp.mappers';

@Injectable()
export class WhatsappMessagingService {
  constructor(
    @Inject(WHATSAPP_REPOSITORY) private readonly repo: WhatsappRepository,
    @Inject(WAHA_GATEWAY) private readonly waha: WahaGateway,
    @Inject(WA_RATE_LIMITER) private readonly rateLimiter: WaRateLimiter,
    @Inject(AUDIT_LOGGER) private readonly auditLogger: SecurityAuditLogger,
    @Inject(RealtimeService) private readonly realtime: RealtimeService,
  ) {}

  async listConversations(
    actor: ActorContext,
    query: ListWhatsappConversationsQuery,
  ): Promise<PaginatedWhatsappConversationsResponse> {
    const { data, total } = await this.repo.listConversations(actor, query);
    return {
      data: data.map(mapConversationToDto),
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / query.pageSize),
      },
    };
  }

  async getConversationDetail(
    actor: ActorContext,
    conversationId: string,
  ): Promise<WhatsappConversationDetailDto> {
    const detail = await this.repo.findConversationById(actor, conversationId);
    if (!detail) {
      throw new WhatsappConversationNotFoundError(conversationId);
    }
    return mapConversationDetailToDto(detail);
  }

  async listMessages(
    actor: ActorContext,
    conversationId: string,
    query: ListWhatsappMessagesQuery,
  ): Promise<PaginatedWhatsappMessagesResponse> {
    const conv = await this.repo.findConversationById(actor, conversationId);
    if (!conv) {
      throw new WhatsappConversationNotFoundError(conversationId);
    }
    const { data, total } = await this.repo.listMessages(actor, conversationId, query);
    return {
      data: data.map(mapMessageToDto),
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / query.pageSize),
      },
    };
  }

  async markConversationRead(
    actor: ActorContext,
    conversationId: string,
  ): Promise<WhatsappConversationDto> {
    const conv = await this.repo.findConversationById(actor, conversationId);
    if (!conv) {
      throw new WhatsappConversationNotFoundError(conversationId);
    }
    const updated = await this.repo.resetConversationUnread(actor, conversationId);
    const session = await this.repo.findSessionByBranchId(actor, conv.branchId);
    if (session && session.status === 'WORKING') {
      void this.waha.sendSeen({ sessionName: session.sessionName, chatId: conv.remoteJid });
    }
    return mapConversationToDto(updated);
  }

  async relinkConversation(
    actor: ActorContext,
    conversationId: string,
    input: RelinkConversationInput,
  ): Promise<WhatsappConversationDetailDto> {
    const conv = await this.repo.findConversationById(actor, conversationId);
    if (!conv) {
      throw new WhatsappConversationNotFoundError(conversationId);
    }
    const parentInfo = await this.repo.findParentById(actor, input.parentId);
    if (!parentInfo) {
      throw new ValidationDomainError('PARENT_NOT_FOUND', 'Data keluarga tidak ditemukan.');
    }
    assertWhatsappBranchAccess(actor, parentInfo.branchId);

    const updated = await this.repo.relinkConversationParent(
      actor,
      conversationId,
      parentInfo.parentId,
      input.userId ?? parentInfo.userId,
    );
    return mapConversationDetailToDto(updated);
  }

  async sendMessage(
    actor: ActorContext,
    input: SendWhatsappMessageInput,
  ): Promise<SendWhatsappMessageResponse> {
    let targetBranchId: string | null = input.branchId ?? actor.branchId;
    let remoteJid: string | null = null;
    let contactPhone: string | null = input.phoneWhatsapp ?? null;
    let matchedParent: MatchedParentInfo | null = null;

    if (input.conversationId) {
      const conv = await this.repo.findConversationById(actor, input.conversationId);
      if (!conv) {
        throw new WhatsappConversationNotFoundError(input.conversationId);
      }
      targetBranchId = conv.branchId;
      remoteJid = conv.remoteJid;
      contactPhone = conv.contactPhone;
      if (conv.matchedParentId) {
        matchedParent = await this.repo.findParentById(actor, conv.matchedParentId);
      }
    } else if (input.parentMemberId) {
      matchedParent = await this.repo.findParentMemberById(actor, input.parentMemberId);
      if (!matchedParent) {
        throw new ValidationDomainError(
          'PARENT_MEMBER_NOT_FOUND',
          'Akun login orang tua / wali tidak ditemukan.',
        );
      }
      if (!matchedParent.receiveWaNotifications && !input.forceSend) {
        throw new WhatsappNotificationOptOutError(matchedParent.userFullName);
      }
      targetBranchId = matchedParent.branchId;
      contactPhone = matchedParent.phoneWhatsapp;
      remoteJid = toWahaChatId(matchedParent.phoneWhatsapp);
    } else if (input.phoneWhatsapp) {
      contactPhone = input.phoneWhatsapp;
      remoteJid = toWahaChatId(input.phoneWhatsapp);
      matchedParent = await this.repo.matchParentByPhoneSystem(
        input.phoneWhatsapp,
        targetBranchId,
      );
      if (!targetBranchId && matchedParent) {
        targetBranchId = matchedParent.branchId;
      }
    }

    if (!targetBranchId) {
      throw new ValidationDomainError(
        'BRANCH_REQUIRED',
        'Pilih cabang pengirim pesan WhatsApp terlebih dahulu.',
      );
    }
    assertWhatsappBranchAccess(actor, targetBranchId);

    if (!remoteJid) {
      throw new ValidationDomainError(
        'RECIPIENT_REQUIRED',
        'Nomor WhatsApp tujuan tidak valid.',
      );
    }

    if (input.idempotencyKey) {
      const existing = await this.repo.findConversationByIdempotencyKey(
        actor,
        targetBranchId,
        input.idempotencyKey,
      );
      if (existing) {
        return {
          conversation: mapConversationToDto(existing.conversation),
          message: mapMessageToDto(existing.message),
        };
      }
    }

    const session = await this.repo.findSessionByBranchId(actor, targetBranchId);
    if (!session) {
      throw new WhatsappSessionNotFoundError(targetBranchId);
    }
    if (session.status !== 'WORKING') {
      throw new WhatsappSessionNotReadyError(session.sessionName, session.status);
    }

    const allowed = await this.rateLimiter.consume(session.sessionName);
    if (!allowed) {
      throw new WhatsappRateLimitedError();
    }

    let messageBody = '';
    let messageKind: 'TEXT' | 'TEMPLATE' = 'TEXT';
    let templateId: string | null = null;

    if (input.mode === 'TEMPLATE') {
      const template = await this.repo.findTemplateById(actor, input.templateId!);
      if (!template) {
        throw new WhatsappTemplateNotFoundError(input.templateId);
      }
      const branches = await this.repo.listAccessibleBranches(actor);
      const branch = branches.find((b) => b.id === targetBranchId);

      const vars: Record<string, string> = {
        portal_url: process.env.PARENTS_PWA_PUBLIC_URL?.trim() || 'http://localhost:5174',
        branch_name: branch?.name ?? session.branchName,
        branch_code: branch?.code ?? session.branchCode,
        admin_phone: branch?.phoneWhatsapp ?? '-',
        ...(matchedParent
          ? {
              parent_name: matchedParent.userFullName,
              phone_whatsapp: matchedParent.phoneWhatsapp,
              student_names:
                matchedParent.children.length > 0
                  ? matchedParent.children.map((c) => c.fullName).join(', ')
                  : 'Ananda',
            }
          : contactPhone
            ? { phone_whatsapp: contactPhone }
            : {}),
        ...(input.templateVariables ?? {}),
      };

      const { rendered } = renderWhatsappTemplate(template.body, vars);
      messageBody = rendered;
      messageKind = 'TEMPLATE';
      templateId = template.id;
    } else {
      messageBody = input.customText!.trim();
      messageKind = 'TEXT';
    }

    const sentAt = new Date();
    const sendResult = await this.waha.sendText({
      sessionName: session.sessionName,
      chatId: remoteJid,
      text: messageBody,
    });

    const conversation = await this.repo.upsertConversation(actor, {
      branchId: targetBranchId,
      sessionId: session.id,
      remoteJid,
      contactPhone,
      matchedUserId: matchedParent?.userId ?? null,
      matchedParentId: matchedParent?.parentId ?? null,
      isRegisteredParent: Boolean(matchedParent),
      lastMessagePreview: buildMessagePreview(messageBody, false),
      lastMessageDirection: 'OUTBOUND',
      lastMessageAt: sentAt,
      incrementUnread: false,
    });

    const message = await this.repo.insertMessage(actor, {
      branchId: targetBranchId,
      conversationId: conversation.id,
      sessionId: session.id,
      wahaMessageId: sendResult.wahaMessageId,
      direction: 'OUTBOUND',
      messageKind,
      templateId,
      body: messageBody,
      deliveryStatus: 'SENT',
      ackLevel: 1,
      sentByUserId: actor.userId,
      idempotencyKey: input.idempotencyKey ?? null,
      sentAt,
    });

    const convDto = mapConversationToDto(conversation);
    const msgDto = mapMessageToDto(message);
    this.realtime.emitToBranchStaff(targetBranchId, 'wa:message.outbound', {
      conversation: convDto,
      message: msgDto,
    });

    await this.auditLogger.log({
      eventType: 'WA_MESSAGE_SENT',
      realUserId: actor.userId,
      effectiveUserId: actor.userId,
      branchId: targetBranchId,
      resourceType: 'whatsapp_message',
      resourceId: message.id,
      metadata: {
        sessionName: session.sessionName,
        mode: input.mode,
        templateId,
        isRegisteredParent: Boolean(matchedParent),
      },
    });

    return {
      conversation: convDto,
      message: msgDto,
    };
  }
}
