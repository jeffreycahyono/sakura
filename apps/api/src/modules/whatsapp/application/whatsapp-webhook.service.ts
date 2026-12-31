import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import {
  buildMessagePreview,
  isWaMagicLoginTrigger,
  mapWahaAckToDeliveryStatus,
  mapWahaStatusToSessionStatus,
  parseWahaJid,
  shouldProcessWebhookChat,
} from '@sakura/shared';
import { WaMagicLinkService } from '../../auth/application/wa-magic-link.service';
import { RealtimeService } from '../../realtime/realtime.service';
import { InvalidWebhookSignatureError } from '../domain/whatsapp.errors';
import { verifyWahaHmacSignature } from '../domain/whatsapp.policies';
import { WAHA_GATEWAY, type WahaGateway } from '../domain/whatsapp.ports';
import {
  NOTIFICATIONS_REPOSITORY,
  WHATSAPP_REPOSITORY,
  type NotificationsRepository,
  type WhatsappRepository,
} from '../domain/whatsapp.repositories';
import {
  mapConversationToDto,
  mapMessageToDto,
  mapNotificationToDto,
  mapSessionToDto,
} from '../presentation/whatsapp.mappers';

export interface WahaWebhookEnvelope {
  event?: string;
  session?: string;
  engine?: string;
  payload?: Record<string, unknown>;
}

@Injectable()
export class WhatsappWebhookService {
  private readonly logger = new Logger(WhatsappWebhookService.name);

  constructor(
    @Inject(WHATSAPP_REPOSITORY) private readonly repo: WhatsappRepository,
    @Inject(NOTIFICATIONS_REPOSITORY) private readonly notifRepo: NotificationsRepository,
    @Inject(WAHA_GATEWAY) private readonly waha: WahaGateway,
    @Inject(RealtimeService) private readonly realtime: RealtimeService,
    @Optional() @Inject(WaMagicLinkService) private readonly waMagicLink?: WaMagicLinkService,
  ) {}

  async handleWebhook(params: {
    rawBody: Buffer | string;
    signatureHeader?: string;
    body: WahaWebhookEnvelope;
  }): Promise<{ ok: true; ignored?: boolean; reason?: string }> {
    const secret = process.env.WAHA_WEBHOOK_SECRET?.trim();
    if (secret) {
      const valid = verifyWahaHmacSignature(params.rawBody, params.signatureHeader, secret);
      if (!valid) {
        throw new InvalidWebhookSignatureError();
      }
    }

    const sessionName = typeof params.body.session === 'string' ? params.body.session.trim() : '';
    const event = typeof params.body.event === 'string' ? params.body.event.trim() : '';
    const payload = params.body.payload ?? {};

    if (!sessionName || !event) {
      return { ok: true, ignored: true, reason: 'MISSING_EVENT_OR_SESSION' };
    }

    // Ignore sessions belonging to other apps sharing localhost:4444
    const session = await this.repo.findSessionByNameSystem(sessionName);
    if (!session) {
      return { ok: true, ignored: true, reason: 'UNREGISTERED_SESSION' };
    }

    if (event === 'session.status') {
      await this.handleSessionStatus(session.id, session.branchId, session.branchName, session.status, session.sessionName, payload);
      return { ok: true };
    }

    if (event === 'message' || event === 'message.any') {
      await this.handleMessageEvent(session.id, session.branchId, session.branchCode, session.sessionName, payload);
      return { ok: true };
    }

    if (event === 'message.ack') {
      await this.handleMessageAck(session.id, payload);
      return { ok: true };
    }

    return { ok: true, ignored: true, reason: 'UNHANDLED_EVENT' };
  }

  private async handleSessionStatus(
    sessionId: string,
    branchId: string,
    branchName: string,
    prevStatus: string,
    sessionName: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    const nextStatus = mapWahaStatusToSessionStatus(
      typeof payload.status === 'string' ? payload.status : undefined,
    );

    let connectedPhone: string | null | undefined;
    let connectedPushName: string | null | undefined;
    if (nextStatus === 'WORKING') {
      try {
        const live = await this.waha.getSession(sessionName);
        if (live?.me?.id) {
          connectedPhone = parseWahaJid(live.me.id).phoneE164;
        }
        if (live?.me?.pushName) {
          connectedPushName = live.me.pushName;
        }
      } catch (err) {
        this.logger.warn(`Failed fetching me info for ${sessionName}: ${err instanceof Error ? err.message : 'unknown'}`);
      }
    }

    const now = new Date();
    const updated = await this.repo.updateSessionStatusSystem({
      sessionId,
      status: nextStatus,
      ...(connectedPhone !== undefined ? { connectedPhone } : {}),
      ...(connectedPushName !== undefined ? { connectedPushName } : {}),
      ...(nextStatus === 'WORKING' ? { lastConnectedAt: now, lastError: null } : {}),
      ...(nextStatus === 'FAILED' || nextStatus === 'STOPPED' ? { lastDisconnectedAt: now } : {}),
    });

    this.realtime.emitToBranchStaff(branchId, 'wa:session.status', mapSessionToDto(updated));

    if (prevStatus === 'WORKING' && (nextStatus === 'FAILED' || nextStatus === 'STOPPED')) {
      const recipients = await this.repo.listBranchAlertRecipientIdsSystem(branchId);
      const created = await this.notifRepo.createManySystem(
        recipients.map((recipientUserId) => ({
          recipientUserId,
          branchId,
          type: 'WA_SESSION_DISCONNECTED' as const,
          title: `Sesi WhatsApp ${branchName} terputus`,
          body: `Status sesi "${sessionName}" berubah menjadi ${nextStatus}. Tautkan ulang agar OTP & pesan masuk tetap berjalan.`,
          linkUrl: `/whatsapp/sessions`,
          metadata: { sessionName, previousStatus: prevStatus, status: nextStatus },
        })),
      );
      for (const n of created) {
        this.realtime.emitToUser(n.recipientUserId, 'notification:new', mapNotificationToDto(n));
      }
    }
  }

  private async handleMessageEvent(
    sessionId: string,
    branchId: string,
    branchCode: string,
    sessionName: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    const fromMe = Boolean(payload.fromMe);
    const fromJid = typeof payload.from === 'string' ? payload.from : '';
    const toJid = typeof payload.to === 'string' ? payload.to : '';
    const remoteJid = fromMe ? toJid : fromJid;

    if (!shouldProcessWebhookChat(remoteJid)) {
      return;
    }

    const rawId = payload.id;
    const wahaMessageId =
      typeof rawId === 'string'
        ? rawId
        : rawId && typeof rawId === 'object' && '_serialized' in rawId
          ? String((rawId as { _serialized?: unknown })._serialized ?? '')
          : null;

    const rawData = (payload._data ?? {}) as {
      notifyName?: string;
      pushName?: string;
      mimetype?: string;
      caption?: string;
      key?: {
        senderPn?: string;
        remoteJidAlt?: string;
      };
    };

    const parsed = parseWahaJid(remoteJid);
    const remoteLid = parsed.kind === 'LID' ? parsed.raw : null;
    let contactPhone = parsed.phoneE164;

    if (!contactPhone) {
      const altJid = rawData.key?.senderPn ?? rawData.key?.remoteJidAlt;
      if (altJid) {
        const altParsed = parseWahaJid(altJid);
        if (altParsed.phoneE164) contactPhone = altParsed.phoneE164;
      }
    }

    if (!contactPhone && remoteLid) {
      contactPhone = await this.waha.resolveLidToPhone(sessionName, remoteLid);
    }

    const bodyText = typeof payload.body === 'string' ? payload.body : '';
    const hasMedia = Boolean(payload.hasMedia);
    const pushName = rawData.notifyName ?? rawData.pushName ?? null;
    const rawTs = typeof payload.timestamp === 'number' ? payload.timestamp : Math.floor(Date.now() / 1000);
    const sentAt = new Date(rawTs > 1_000_000_000_000 ? rawTs : rawTs * 1000);
    const direction = fromMe ? 'OUTBOUND' : 'INBOUND';

    const matched = contactPhone
      ? await this.repo.matchParentByPhoneSystem(contactPhone, branchId)
      : null;

    const conversation = await this.repo.upsertConversationSystem({
      branchId,
      sessionId,
      remoteJid,
      remoteLid,
      contactPhone,
      contactPushName: fromMe ? null : pushName,
      matchedUserId: matched?.userId ?? null,
      matchedParentId: matched?.parentId ?? null,
      isRegisteredParent: Boolean(matched),
      lastMessagePreview: buildMessagePreview(bodyText || rawData.caption, hasMedia),
      lastMessageDirection: direction,
      lastMessageAt: sentAt,
      incrementUnread: !fromMe,
    });

    const inserted = await this.repo.insertMessageSystem({
      branchId,
      conversationId: conversation.id,
      sessionId,
      wahaMessageId: wahaMessageId || null,
      direction,
      messageKind: hasMedia ? 'MEDIA' : 'TEXT',
      body: bodyText || rawData.caption || (hasMedia ? '[Lampiran media]' : ''),
      hasMedia,
      mediaMimeType: rawData.mimetype ?? null,
      mediaCaption: rawData.caption ?? null,
      deliveryStatus: fromMe ? 'SENT' : 'RECEIVED',
      sentAt,
    });

    // Duplicate webhook retry — skip re-notifying
    if (!inserted) {
      return;
    }

    const convDto = mapConversationToDto(conversation);
    const msgDto = mapMessageToDto(inserted);

    if (fromMe) {
      this.realtime.emitToBranchStaff(branchId, 'wa:message.outbound', {
        conversation: convDto,
        message: msgDto,
      });
      return;
    }

    this.realtime.emitToBranchStaff(branchId, 'wa:message.inbound', {
      conversation: convDto,
      message: msgDto,
    });

    // WA-initiated signed login link: trigger only for registered active parent exact commands
    if (matched && contactPhone && this.waMagicLink && isWaMagicLoginTrigger(bodyText)) {
      void this.waMagicLink
        .issueForInboundParent({
          phoneWhatsapp: contactPhone,
          branchId,
          branchCode,
        })
        .catch((err) => {
          this.logger.warn(
            `Failed to issue WA magic login link (branch=${branchCode}): ${err instanceof Error ? err.message : 'unknown'}`,
          );
        });
    }

    const recipients = await this.repo.listBranchAlertRecipientIdsSystem(branchId);
    const isRegistered = Boolean(matched);
    const senderLabel = matched
      ? matched.userFullName
      : pushName || contactPhone || remoteJid;
    const childSuffix =
      matched && matched.children.length > 0
        ? ` (${matched.children.map((c) => c.fullName).join(', ')})`
        : '';

    const notifications = await this.notifRepo.createManySystem(
      recipients.map((recipientUserId) => ({
        recipientUserId,
        branchId,
        type: isRegistered ? ('WA_INBOUND_PARENT' as const) : ('WA_INBOUND_UNKNOWN' as const),
        title: isRegistered
          ? `Pesan WA dari Orang Tua (${branchCode}): ${senderLabel}${childSuffix}`
          : `Pesan WA baru (Belum terdaftar · ${branchCode}): ${senderLabel}`,
        body: buildMessagePreview(bodyText || rawData.caption, hasMedia, 180),
        linkUrl: `/whatsapp/inbox?conversationId=${conversation.id}`,
        metadata: {
          conversationId: conversation.id,
          messageId: inserted.id,
          isRegisteredParent: isRegistered,
          contactPhone,
          branchCode,
        },
      })),
    );

    for (const notif of notifications) {
      this.realtime.emitToUser(notif.recipientUserId, 'notification:new', mapNotificationToDto(notif));
    }
  }

  private async handleMessageAck(
    sessionId: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    const rawId = payload.id;
    const wahaMessageId =
      typeof rawId === 'string'
        ? rawId
        : rawId && typeof rawId === 'object' && '_serialized' in rawId
          ? String((rawId as { _serialized?: unknown })._serialized ?? '')
          : null;
    if (!wahaMessageId) return;

    const ackLevel = typeof payload.ack === 'number' ? payload.ack : null;
    if (ackLevel === null) return;
    const deliveryStatus = mapWahaAckToDeliveryStatus(ackLevel);

    const updated = await this.repo.updateMessageAckSystem({
      sessionId,
      wahaMessageId,
      deliveryStatus,
      ackLevel,
    });
    if (!updated) return;

    this.realtime.emitToBranchStaff(updated.branchId, 'wa:message.ack', {
      branchId: updated.branchId,
      conversationId: updated.conversationId,
      messageId: updated.messageId,
      deliveryStatus,
      ackLevel,
    });
  }
}
