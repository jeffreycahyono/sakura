import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  buildDefaultWahaSessionName,
  buildMessagePreview,
  mapWahaAckToDeliveryStatus,
  parseWahaJid,
  shouldProcessWebhookChat,
  toWahaChatId,
  type InitWhatsappSessionInput,
  type ListWhatsappSessionsResponse,
  type PairingCodeResponse,
  type SyncWahaMessagesResponse,
  type TestOtpMessageInput,
  type WhatsappQrResponse,
  type WhatsappReadinessCheck,
  type WhatsappReadinessResponse,
  type WhatsappSessionDto,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import { AUDIT_LOGGER, type SecurityAuditLogger } from '../../../common/auth/audit-logger.token';
import { BranchNotFoundError } from '../../organization/domain/organization.policies';
import { RealtimeService } from '../../realtime/realtime.service';
import {
  WhatsappSessionNotFoundError,
  WhatsappSessionNotReadyError,
} from '../domain/whatsapp.errors';
import { assertWhatsappBranchAccess } from '../domain/whatsapp.policies';
import { WAHA_GATEWAY, type WahaGateway, type WahaWebhookConfig } from '../domain/whatsapp.ports';
import { WHATSAPP_REPOSITORY, type WhatsappRepository } from '../domain/whatsapp.repositories';
import { mapMessageToDto, mapSessionToDto, mapConversationToDto } from '../presentation/whatsapp.mappers';

const WEBHOOK_EVENTS = ['session.status', 'message', 'message.any', 'message.ack'];

@Injectable()
export class WhatsappSessionService {
  private readonly logger = new Logger(WhatsappSessionService.name);

  constructor(
    @Inject(WHATSAPP_REPOSITORY) private readonly repo: WhatsappRepository,
    @Inject(WAHA_GATEWAY) private readonly waha: WahaGateway,
    @Inject(AUDIT_LOGGER) private readonly auditLogger: SecurityAuditLogger,
    @Inject(RealtimeService) private readonly realtime: RealtimeService,
  ) {}

  private buildWebhookConfig(): WahaWebhookConfig | null {
    const publicUrl = process.env.WAHA_WEBHOOK_PUBLIC_URL?.trim();
    if (!publicUrl) return null;
    const secret = process.env.WAHA_WEBHOOK_SECRET?.trim() || null;
    return {
      url: publicUrl,
      events: WEBHOOK_EVENTS,
      hmacKey: secret,
    };
  }

  private getSessionPrefix(): string {
    return process.env.WAHA_SESSION_PREFIX?.trim() || 'sakura';
  }

  private getDefaultEngine(): string {
    return process.env.WHATSAPP_DEFAULT_ENGINE?.trim() || 'WEBJS';
  }

  private extractMePhone(meId: string | undefined): string | null {
    if (!meId) return null;
    return parseWahaJid(meId).phoneE164;
  }

  async listSessions(actor: ActorContext): Promise<ListWhatsappSessionsResponse> {
    const [branches, existingSessions] = await Promise.all([
      this.repo.listAccessibleBranches(actor),
      this.repo.listSessions(actor),
    ]);

    const wahaConfigured = this.waha.isConfigured();
    let wahaReachable = false;
    const liveMap = new Map<string, Awaited<ReturnType<WahaGateway['listSessions']>>[number]>();

    if (wahaConfigured) {
      try {
        const liveSessions = await this.waha.listSessions();
        wahaReachable = true;
        for (const s of liveSessions) {
          liveMap.set(s.name, s);
        }
      } catch (err) {
        this.logger.warn(
          `WAHA live listSessions unavailable: ${err instanceof Error ? err.message : 'unknown'}`,
        );
      }
    }

    const dbByBranch = new Map(existingSessions.map((s) => [s.branchId, s]));
    const prefix = this.getSessionPrefix();
    const defaultEngine = this.getDefaultEngine();

    const sessions: WhatsappSessionDto[] = [];
    for (const branch of branches) {
      const dbRow = dbByBranch.get(branch.id);
      if (!dbRow) {
        sessions.push({
          id: null,
          branchId: branch.id,
          branchCode: branch.code,
          branchName: branch.name,
          sessionName: buildDefaultWahaSessionName(branch.code, prefix),
          engine: defaultEngine,
          status: 'NOT_CREATED',
          connectedPhone: null,
          connectedPushName: null,
          webhookConfigured: false,
          lastConnectedAt: null,
          lastDisconnectedAt: null,
          lastError: null,
          updatedAt: null,
        });
        continue;
      }

      const live = liveMap.get(dbRow.sessionName);
      if (live && live.status !== dbRow.status) {
        const now = new Date();
        const updated = await this.repo.updateSessionStatusSystem({
          sessionId: dbRow.id,
          status: live.status,
          connectedPhone: live.me?.id ? this.extractMePhone(live.me.id) : dbRow.connectedPhone,
          connectedPushName: live.me?.pushName ?? dbRow.connectedPushName,
          ...(live.status === 'WORKING' ? { lastConnectedAt: now, lastError: null } : {}),
          ...(live.status === 'FAILED' || live.status === 'STOPPED'
            ? { lastDisconnectedAt: now }
            : {}),
        });
        sessions.push(mapSessionToDto(updated));
      } else {
        sessions.push(mapSessionToDto(dbRow));
      }
    }

    return {
      wahaConfigured,
      wahaReachable,
      wahaBaseUrl: this.waha.getBaseUrl(),
      webhookPublicUrlConfigured: Boolean(process.env.WAHA_WEBHOOK_PUBLIC_URL?.trim()),
      webhookSecretConfigured: Boolean(process.env.WAHA_WEBHOOK_SECRET?.trim()),
      sessions,
    };
  }

  async initSession(
    actor: ActorContext,
    branchId: string,
    input: InitWhatsappSessionInput,
  ): Promise<WhatsappSessionDto> {
    assertWhatsappBranchAccess(actor, branchId);
    const branches = await this.repo.listAccessibleBranches(actor);
    const branch = branches.find((b) => b.id === branchId);
    if (!branch) {
      throw new BranchNotFoundError(branchId);
    }

    const existing = await this.repo.findSessionByBranchId(actor, branchId);
    const sessionName =
      input.sessionName ??
      existing?.sessionName ??
      buildDefaultWahaSessionName(branch.code, this.getSessionPrefix());
    const engine = input.engine ?? existing?.engine ?? this.getDefaultEngine();
    const webhookConfig = this.buildWebhookConfig();

    const wahaSession = await this.waha.createOrUpdateSession({
      sessionName,
      engine,
      webhook: webhookConfig,
    });

    let finalSession = wahaSession;
    if (wahaSession.status === 'STOPPED' || wahaSession.status === 'FAILED') {
      try {
        finalSession = await this.waha.startSession(sessionName);
      } catch (err) {
        this.logger.warn(
          `Start session after create failed for ${sessionName}: ${err instanceof Error ? err.message : 'unknown'}`,
        );
      }
    }

    const saved = await this.repo.upsertSession(actor, {
      branchId,
      sessionName,
      engine: finalSession.engine ?? engine,
      status: finalSession.status,
      connectedPhone: this.extractMePhone(finalSession.me?.id),
      connectedPushName: finalSession.me?.pushName ?? null,
      webhookConfigured: Boolean(webhookConfig),
      ...(finalSession.status === 'WORKING' ? { lastConnectedAt: new Date(), lastError: null } : {}),
      actorUserId: actor.userId,
    });

    const dto = mapSessionToDto(saved);
    this.realtime.emitToBranchStaff(branchId, 'wa:session.status', dto);

    await this.auditLogger.log({
      eventType: 'WA_SESSION_INITIALIZED',
      realUserId: actor.userId,
      effectiveUserId: actor.userId,
      branchId,
      resourceType: 'whatsapp_session',
      resourceId: saved.id,
      metadata: {
        sessionName,
        engine: saved.engine,
        status: saved.status,
        webhookConfigured: Boolean(webhookConfig),
      },
    });

    return dto;
  }

  async getQr(actor: ActorContext, branchId: string): Promise<WhatsappQrResponse> {
    assertWhatsappBranchAccess(actor, branchId);
    const session = await this.repo.findSessionByBranchId(actor, branchId);
    if (!session) {
      throw new WhatsappSessionNotFoundError(branchId);
    }

    const live = await this.waha.getSession(session.sessionName);
    const status = live?.status ?? session.status;

    if (live && live.status !== session.status) {
      const updated = await this.repo.updateSessionStatusSystem({
        sessionId: session.id,
        status: live.status,
        connectedPhone: live.me?.id ? this.extractMePhone(live.me.id) : session.connectedPhone,
        connectedPushName: live.me?.pushName ?? session.connectedPushName,
        ...(live.status === 'WORKING' ? { lastConnectedAt: new Date(), lastError: null } : {}),
      });
      this.realtime.emitToBranchStaff(branchId, 'wa:session.status', mapSessionToDto(updated));
    }

    if (status === 'WORKING') {
      return {
        branchId,
        sessionName: session.sessionName,
        status: 'WORKING',
        qrDataUrl: null,
        rawValue: null,
        fetchedAt: new Date().toISOString(),
      };
    }

    const qr = await this.waha.getQrCode(session.sessionName);
    return {
      branchId,
      sessionName: session.sessionName,
      status,
      qrDataUrl: qr.qrDataUrl,
      rawValue: qr.rawValue,
      fetchedAt: new Date().toISOString(),
    };
  }

  async requestPairingCode(
    actor: ActorContext,
    branchId: string,
    phoneWhatsapp: string,
  ): Promise<PairingCodeResponse> {
    assertWhatsappBranchAccess(actor, branchId);
    const session = await this.repo.findSessionByBranchId(actor, branchId);
    if (!session) {
      throw new WhatsappSessionNotFoundError(branchId);
    }

    const code = await this.waha.requestPairingCode(
      session.sessionName,
      phoneWhatsapp.replace(/\D/g, ''),
    );

    return {
      branchId,
      sessionName: session.sessionName,
      phoneWhatsapp,
      code,
    };
  }

  async performAction(
    actor: ActorContext,
    branchId: string,
    action: 'restart' | 'stop' | 'logout' | 'sync-webhook',
  ): Promise<WhatsappSessionDto> {
    assertWhatsappBranchAccess(actor, branchId);
    const session = await this.repo.findSessionByBranchId(actor, branchId);
    if (!session) {
      throw new WhatsappSessionNotFoundError(branchId);
    }

    let info;
    let webhookConfigured = session.webhookConfigured;
    if (action === 'restart') {
      info = await this.waha.restartSession(session.sessionName);
    } else if (action === 'stop') {
      info = await this.waha.stopSession(session.sessionName);
    } else if (action === 'logout') {
      info = await this.waha.logoutSession(session.sessionName);
    } else {
      const webhookConfig = this.buildWebhookConfig();
      info = await this.waha.createOrUpdateSession({
        sessionName: session.sessionName,
        engine: session.engine,
        webhook: webhookConfig,
      });
      webhookConfigured = Boolean(webhookConfig);
    }

    const now = new Date();
    const updated = await this.repo.upsertSession(actor, {
      branchId,
      sessionName: session.sessionName,
      engine: info.engine ?? session.engine,
      status: info.status,
      connectedPhone: action === 'logout' ? null : (this.extractMePhone(info.me?.id) ?? session.connectedPhone),
      connectedPushName: action === 'logout' ? null : (info.me?.pushName ?? session.connectedPushName),
      webhookConfigured,
      ...(info.status === 'WORKING' ? { lastConnectedAt: now, lastError: null } : {}),
      ...(action === 'stop' || action === 'logout' ? { lastDisconnectedAt: now } : {}),
      actorUserId: actor.userId,
    });

    const dto = mapSessionToDto(updated);
    this.realtime.emitToBranchStaff(branchId, 'wa:session.status', dto);

    if (action === 'logout') {
      await this.auditLogger.log({
        eventType: 'WA_SESSION_LOGOUT',
        realUserId: actor.userId,
        effectiveUserId: actor.userId,
        branchId,
        resourceType: 'whatsapp_session',
        resourceId: savedIdOrNull(updated.id),
        metadata: { sessionName: session.sessionName },
      });
    }

    return dto;
  }

  /**
   * Pull fallback for remote-tunneled WAHA setups where a reverse webhook tunnel is not yet active.
   * Refreshes session status and imports recent direct messages idempotently.
   */
  async syncRecentFromWaha(
    actor: ActorContext,
    branchId: string,
  ): Promise<SyncWahaMessagesResponse> {
    assertWhatsappBranchAccess(actor, branchId);
    const session = await this.repo.findSessionByBranchId(actor, branchId);
    if (!session) {
      throw new WhatsappSessionNotFoundError(branchId);
    }

    const live = await this.waha.getSession(session.sessionName);
    let currentStatus = session.status;
    if (live) {
      currentStatus = live.status;
      const updated = await this.repo.updateSessionStatusSystem({
        sessionId: session.id,
        status: live.status,
        connectedPhone: live.me?.id ? this.extractMePhone(live.me.id) : session.connectedPhone,
        connectedPushName: live.me?.pushName ?? session.connectedPushName,
        ...(live.status === 'WORKING' ? { lastConnectedAt: new Date(), lastError: null } : {}),
      });
      this.realtime.emitToBranchStaff(branchId, 'wa:session.status', mapSessionToDto(updated));
    }

    if (currentStatus !== 'WORKING') {
      return {
        branchId,
        sessionName: session.sessionName,
        status: currentStatus,
        chatsScanned: 0,
        messagesImported: 0,
      };
    }

    const chats = await this.waha.getRecentChats(session.sessionName, 20);
    let chatsScanned = 0;
    let messagesImported = 0;

    for (const chat of chats) {
      if (!shouldProcessWebhookChat(chat.id)) continue;
      chatsScanned += 1;

      const parsed = parseWahaJid(chat.id);
      let contactPhone = parsed.phoneE164;
      let remoteLid: string | null = parsed.kind === 'LID' ? parsed.raw : null;

      if (!contactPhone && remoteLid) {
        contactPhone = await this.waha.resolveLidToPhone(session.sessionName, remoteLid);
      }

      const matched = contactPhone
        ? await this.repo.matchParentByPhoneSystem(contactPhone, branchId)
        : null;

      const msgs = await this.waha.getChatMessages(session.sessionName, chat.id, 15);
      if (msgs.length === 0) continue;

      const sorted = [...msgs].sort((a, b) => a.timestamp - b.timestamp);
      for (const msg of sorted) {
        if (!contactPhone && msg.altPhoneJid) {
          const alt = parseWahaJid(msg.altPhoneJid);
          if (alt.phoneE164) contactPhone = alt.phoneE164;
        }
        const sentAt = new Date(msg.timestamp > 1_000_000_000_000 ? msg.timestamp : msg.timestamp * 1000);
        const bodyText = msg.body || (msg.mediaCaption ?? '');
        const direction = msg.fromMe ? 'OUTBOUND' : 'INBOUND';
        const preview = buildMessagePreview(bodyText, msg.hasMedia);

        const conversation = await this.repo.upsertConversationSystem({
          branchId,
          sessionId: session.id,
          remoteJid: chat.id,
          remoteLid,
          contactPhone,
          contactPushName: msg.pushName ?? chat.name ?? null,
          matchedUserId: matched?.userId ?? null,
          matchedParentId: matched?.parentId ?? null,
          isRegisteredParent: Boolean(matched),
          lastMessagePreview: preview,
          lastMessageDirection: direction,
          lastMessageAt: sentAt,
          incrementUnread: false,
        });

        const inserted = await this.repo.insertMessageSystem({
          branchId,
          conversationId: conversation.id,
          sessionId: session.id,
          wahaMessageId: msg.id,
          direction,
          messageKind: msg.hasMedia ? 'MEDIA' : 'TEXT',
          body: bodyText || (msg.hasMedia ? '[Lampiran media]' : ''),
          hasMedia: msg.hasMedia,
          mediaMimeType: msg.mediaMimeType ?? null,
          mediaCaption: msg.mediaCaption ?? null,
          deliveryStatus: msg.fromMe ? mapWahaAckToDeliveryStatus(msg.ack) : 'RECEIVED',
          ackLevel: msg.ack ?? null,
          sentAt,
        });

        if (inserted) {
          messagesImported += 1;
          this.realtime.emitToBranchStaff(
            branchId,
            msg.fromMe ? 'wa:message.outbound' : 'wa:message.inbound',
            {
              conversation: mapConversationToDto(conversation),
              message: mapMessageToDto(inserted),
            },
          );
        }
      }
    }

    return {
      branchId,
      sessionName: session.sessionName,
      status: currentStatus,
      chatsScanned,
      messagesImported,
    };
  }

  async sendTestOtp(
    actor: ActorContext,
    branchId: string,
    input: TestOtpMessageInput,
  ): Promise<{ ok: true; sessionName: string; wahaMessageId: string | null }> {
    assertWhatsappBranchAccess(actor, branchId);
    const session = await this.repo.findSessionByBranchId(actor, branchId);
    if (!session) {
      throw new WhatsappSessionNotFoundError(branchId);
    }
    if (session.status !== 'WORKING') {
      throw new WhatsappSessionNotReadyError(session.sessionName, session.status);
    }

    const text =
      input.message?.trim() ||
      `[UJI KONEKSI SAKURA] Sesi WhatsApp "${session.sessionName}" (${session.branchName}) aktif dan siap digunakan untuk pengiriman OTP & pesan Portal Orang Tua.`;

    const result = await this.waha.sendText({
      sessionName: session.sessionName,
      chatId: toWahaChatId(input.phoneWhatsapp),
      text,
    });

    await this.auditLogger.log({
      eventType: 'WA_TEST_OTP_SENT',
      realUserId: actor.userId,
      effectiveUserId: actor.userId,
      branchId,
      resourceType: 'whatsapp_session',
      resourceId: session.id,
      metadata: {
        sessionName: session.sessionName,
        phoneSuffix: input.phoneWhatsapp.slice(-4),
      },
    });

    return {
      ok: true,
      sessionName: session.sessionName,
      wahaMessageId: result.wahaMessageId,
    };
  }

  async getReadiness(actor: ActorContext): Promise<WhatsappReadinessResponse> {
    const [branches, sessions, templateFlags] = await Promise.all([
      this.repo.listAccessibleBranches(actor),
      this.repo.listSessions(actor),
      this.repo.countSystemTemplates(actor),
    ]);

    const wahaConfigured = this.waha.isConfigured();
    const wahaReachable = wahaConfigured ? await this.waha.checkHealth() : false;
    const webhookPublicUrlConfigured = Boolean(process.env.WAHA_WEBHOOK_PUBLIC_URL?.trim());
    const webhookSecretConfigured = Boolean(process.env.WAHA_WEBHOOK_SECRET?.trim());
    const parentsPwaPublicUrl = process.env.PARENTS_PWA_PUBLIC_URL?.trim() || null;
    const fallbackSession = process.env.WAHA_FALLBACK_SESSION?.trim() || null;

    const workingBranchSessions = sessions.filter((s) => s.status === 'WORKING').length;

    const checks: WhatsappReadinessCheck[] = [
      {
        key: 'waha_config',
        label: 'Konfigurasi API WAHA (URL & API Key)',
        ok: wahaConfigured,
        severity: 'REQUIRED',
        detail: wahaConfigured
          ? `Terarah ke ${this.waha.getBaseUrl()}`
          : 'Set WAHA_BASE_URL dan WAHA_API_KEY di .env API.',
      },
      {
        key: 'waha_reachable',
        label: 'Worker WAHA Core dapat dijangkau',
        ok: wahaReachable,
        severity: 'REQUIRED',
        detail: wahaReachable
          ? 'Worker WAHA merespons dengan normal.'
          : 'Pastikan tunnel localhost:4444 ke Docker WAHA aktif dan API Key valid.',
      },
      {
        key: 'branch_session',
        label: 'Minimal 1 sesi cabang berstatus WORKING',
        ok: workingBranchSessions > 0,
        severity: 'REQUIRED',
        detail: `${workingBranchSessions} dari ${branches.length} cabang aktif terhubung.`,
      },
      {
        key: 'system_templates',
        label: 'Template undangan login & OTP tersedia',
        ok: templateFlags.hasInvite && templateFlags.hasOtp,
        severity: 'REQUIRED',
        detail:
          templateFlags.hasInvite && templateFlags.hasOtp
            ? 'Template PARENT_PORTAL_INVITE dan WA_OTP_LOGIN siap.'
            : 'Pastikan migrasi seed template sistem sudah dijalankan.',
      },
      {
        key: 'webhook_url',
        label: 'Webhook dua arah (WAHA_WEBHOOK_PUBLIC_URL)',
        ok: webhookPublicUrlConfigured && webhookSecretConfigured,
        severity: 'RECOMMENDED',
        detail:
          webhookPublicUrlConfigured && webhookSecretConfigured
            ? 'Webhook publik + HMAC-SHA512 siap menerima pesan masuk real-time.'
            : 'Belum diatur. Gunakan tombol "Sinkronkan Status & Pesan" di dev lokal atau pasang reverse tunnel.',
      },
      {
        key: 'parents_pwa_url',
        label: 'URL Publik Portal Orang Tua (PARENTS_PWA_PUBLIC_URL)',
        ok: Boolean(parentsPwaPublicUrl),
        severity: 'RECOMMENDED',
        detail: parentsPwaPublicUrl
          ? `Tautan undangan mengarah ke ${parentsPwaPublicUrl}`
          : 'Set PARENTS_PWA_PUBLIC_URL (mis. http://localhost:5174) sebelum scaffold parents-pwa.',
      },
    ];

    const readyForParentsPwaOtp = checks
      .filter((c) => c.severity === 'REQUIRED')
      .every((c) => c.ok);

    return {
      readyForParentsPwaOtp,
      wahaConfigured,
      wahaReachable,
      webhookPublicUrlConfigured,
      webhookSecretConfigured,
      parentsPwaUrlConfigured: Boolean(parentsPwaPublicUrl),
      parentsPwaPublicUrl,
      fallbackSession,
      workingBranchSessions,
      totalBranches: branches.length,
      checks,
    };
  }
}

function savedIdOrNull(id: string | null | undefined): string | null {
  return id ?? null;
}
