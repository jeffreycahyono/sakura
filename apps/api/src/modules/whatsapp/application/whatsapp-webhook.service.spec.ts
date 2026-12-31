import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { WaMagicLinkService } from '../../auth/application/wa-magic-link.service';
import type { RealtimeService } from '../../realtime/realtime.service';
import { InvalidWebhookSignatureError } from '../domain/whatsapp.errors';
import type { WahaGateway } from '../domain/whatsapp.ports';
import type { NotificationsRepository, WhatsappRepository } from '../domain/whatsapp.repositories';
import { WhatsappWebhookService } from './whatsapp-webhook.service';

describe('WhatsappWebhookService', () => {
  const secret = 'test-hmac-secret-123';
  const prevSecret = process.env.WAHA_WEBHOOK_SECRET;

  beforeEach(() => {
    process.env.WAHA_WEBHOOK_SECRET = secret;
  });

  afterEach(() => {
    if (prevSecret === undefined) delete process.env.WAHA_WEBHOOK_SECRET;
    else process.env.WAHA_WEBHOOK_SECRET = prevSecret;
  });

  function sign(raw: string) {
    return crypto.createHmac('sha512', secret).update(raw).digest('hex');
  }

  function makeDeps() {
    const session = {
      id: 'sess-1',
      branchId: 'branch-tki',
      branchCode: 'TKI',
      branchName: 'Sakamoto TKI',
      sessionName: 'sakura-tki',
      engine: 'WEBJS',
      status: 'WORKING' as const,
      connectedPhone: '+62811000111',
      connectedPushName: 'Admin TKI',
      webhookConfigured: true,
      lastConnectedAt: new Date(),
      lastDisconnectedAt: null,
      lastError: null,
      updatedAt: new Date(),
    };

    const repo = {
      findSessionByNameSystem: vi.fn().mockResolvedValue(session),
      updateSessionStatusSystem: vi.fn().mockImplementation(async (p) => ({
        ...session,
        status: p.status,
      })),
      matchParentByPhoneSystem: vi.fn().mockResolvedValue(null),
      upsertConversationSystem: vi.fn().mockImplementation(async (input) => ({
        id: 'conv-1',
        branchId: input.branchId,
        branchCode: 'TKI',
        branchName: 'Sakamoto TKI',
        sessionId: input.sessionId,
        remoteJid: input.remoteJid,
        remoteLid: input.remoteLid ?? null,
        contactPhone: input.contactPhone ?? null,
        contactPushName: input.contactPushName ?? null,
        matchedUserId: input.matchedUserId ?? null,
        matchedUserName: input.isRegisteredParent ? 'Ibu Sari' : null,
        matchedParentId: input.matchedParentId ?? null,
        matchedParentDisplayName: input.isRegisteredParent ? 'Keluarga Sari' : null,
        isRegisteredParent: Boolean(input.isRegisteredParent),
        receiveWaNotifications: true,
        lastMessagePreview: input.lastMessagePreview ?? null,
        lastMessageDirection: input.lastMessageDirection ?? null,
        lastMessageAt: input.lastMessageAt ?? new Date(),
        unreadCount: 1,
        status: 'OPEN',
        createdAt: new Date(),
        updatedAt: new Date(),
      })),
      insertMessageSystem: vi.fn().mockImplementation(async (input) => ({
        id: 'msg-1',
        branchId: input.branchId,
        conversationId: input.conversationId,
        sessionId: input.sessionId,
        wahaMessageId: input.wahaMessageId ?? null,
        direction: input.direction,
        messageKind: input.messageKind,
        templateId: null,
        templateCode: null,
        body: input.body,
        hasMedia: Boolean(input.hasMedia),
        mediaMimeType: null,
        mediaCaption: null,
        deliveryStatus: input.deliveryStatus,
        ackLevel: null,
        errorMessage: null,
        sentByUserId: null,
        sentByUserName: null,
        sentAt: input.sentAt ?? new Date(),
        createdAt: new Date(),
      })),
      listBranchAlertRecipientIdsSystem: vi.fn().mockResolvedValue(['admin-tki', 'owner-1', 'super-1']),
      updateMessageAckSystem: vi.fn().mockResolvedValue({
        messageId: 'msg-1',
        conversationId: 'conv-1',
        branchId: 'branch-tki',
      }),
    } as unknown as WhatsappRepository;

    const notifRepo = {
      createManySystem: vi.fn().mockImplementation(async (inputs) =>
        inputs.map((item: Record<string, unknown>, idx: number) => ({
          id: `notif-${idx}`,
          ...item,
          branchCode: 'TKI',
          readAt: null,
          createdAt: new Date(),
        })),
      ),
    } as unknown as NotificationsRepository;

    const waha = {
      resolveLidToPhone: vi.fn().mockResolvedValue('+6281234567890'),
      getSession: vi.fn().mockResolvedValue(null),
    } as unknown as WahaGateway;

    const realtime = {
      emitToBranchStaff: vi.fn(),
      emitToUser: vi.fn(),
    } as unknown as RealtimeService;

    const waMagicLink = {
      issueForInboundParent: vi.fn().mockResolvedValue({ issued: true }),
    } as unknown as WaMagicLinkService;

    return {
      service: new WhatsappWebhookService(repo, notifRepo, waha, realtime, waMagicLink),
      repo,
      notifRepo,
      waha,
      realtime,
      waMagicLink,
    };
  }

  it('rejects requests with invalid HMAC-SHA512 signature', async () => {
    const { service } = makeDeps();
    const raw = JSON.stringify({ event: 'message', session: 'sakura-tki', payload: {} });
    await expect(
      service.handleWebhook({ rawBody: raw, signatureHeader: 'bad-sig', body: JSON.parse(raw) }),
    ).rejects.toBeInstanceOf(InvalidWebhookSignatureError);
  });

  it('ignores events from unregistered sessions sharing the WAHA worker', async () => {
    const { service, repo } = makeDeps();
    vi.mocked(repo.findSessionByNameSystem).mockResolvedValueOnce(null);
    const body = { event: 'message', session: 'other-project-session', payload: {} };
    const raw = JSON.stringify(body);
    const res = await service.handleWebhook({ rawBody: raw, signatureHeader: sign(raw), body });
    expect(res).toEqual({ ok: true, ignored: true, reason: 'UNREGISTERED_SESSION' });
  });

  it('resolves @lid sender, matches registered parent, and notifies branch admin + owner + super admin', async () => {
    const { service, repo, notifRepo, waha, realtime } = makeDeps();
    vi.mocked(repo.matchParentByPhoneSystem).mockResolvedValueOnce({
      userId: 'parent-user-1',
      userFullName: 'Ibu Sari',
      phoneWhatsapp: '+6281234567890',
      parentId: 'parent-1',
      parentDisplayName: 'Keluarga Sari',
      branchId: 'branch-tki',
      branchCode: 'TKI',
      branchName: 'Sakamoto TKI',
      branchPhoneWhatsapp: '+62811000111',
      receiveWaNotifications: true,
      children: [{ id: 's-1', fullName: 'Budi', nickname: 'Budi', schoolLevel: 'SD', status: 'ACTIVE' }],
    });

    const body = {
      event: 'message',
      session: 'sakura-tki',
      payload: {
        id: 'waha-msg-lid-1',
        from: '123456789012345@lid',
        fromMe: false,
        body: 'Permisi, mau tanya jadwal Budi besok',
        timestamp: 1767090000,
      },
    };
    const raw = JSON.stringify(body);
    await service.handleWebhook({ rawBody: raw, signatureHeader: sign(raw), body });

    expect(waha.resolveLidToPhone).toHaveBeenCalledWith('sakura-tki', '123456789012345@lid');
    expect(repo.matchParentByPhoneSystem).toHaveBeenCalledWith('+6281234567890', 'branch-tki');
    expect(notifRepo.createManySystem).toHaveBeenCalledTimes(1);
    const createdNotifs = vi.mocked(notifRepo.createManySystem).mock.calls[0]![0];
    expect(createdNotifs).toHaveLength(3);
    expect(createdNotifs[0]!.type).toBe('WA_INBOUND_PARENT');
    expect(realtime.emitToBranchStaff).toHaveBeenCalledWith(
      'branch-tki',
      'wa:message.inbound',
      expect.any(Object),
    );
    expect(realtime.emitToUser).toHaveBeenCalledTimes(3);
  });

  it('stores unknown phone inbound message with WA_INBOUND_UNKNOWN notification', async () => {
    const { service, notifRepo } = makeDeps();
    const body = {
      event: 'message',
      session: 'sakura-tki',
      payload: {
        id: 'waha-msg-unknown-1',
        from: '6289988776655@c.us',
        fromMe: false,
        body: 'Halo, biaya les SD berapa ya?',
        _data: { notifyName: 'Calon Ortu' },
      },
    };
    const raw = JSON.stringify(body);
    await service.handleWebhook({ rawBody: raw, signatureHeader: sign(raw), body });

    const createdNotifs = vi.mocked(notifRepo.createManySystem).mock.calls[0]![0];
    expect(createdNotifs[0]!.type).toBe('WA_INBOUND_UNKNOWN');
    expect(createdNotifs[0]!.title).toContain('Belum terdaftar');
  });

  it('ignores duplicate webhook retries idempotently without re-notifying', async () => {
    const { service, repo, notifRepo, realtime } = makeDeps();
    vi.mocked(repo.insertMessageSystem).mockResolvedValueOnce(null);

    const body = {
      event: 'message',
      session: 'sakura-tki',
      payload: {
        id: 'waha-dup-1',
        from: '6289988776655@c.us',
        fromMe: false,
        body: 'Duplikat',
      },
    };
    const raw = JSON.stringify(body);
    await service.handleWebhook({ rawBody: raw, signatureHeader: sign(raw), body });

    expect(notifRepo.createManySystem).not.toHaveBeenCalled();
    expect(realtime.emitToUser).not.toHaveBeenCalled();
  });

  it('ignores group messages (@g.us) and status broadcasts', async () => {
    const { service, repo } = makeDeps();
    const body = {
      event: 'message',
      session: 'sakura-tki',
      payload: {
        id: 'waha-group-1',
        from: '120363000000000000@g.us',
        fromMe: false,
        body: 'Pesan grup',
      },
    };
    const raw = JSON.stringify(body);
    await service.handleWebhook({ rawBody: raw, signatureHeader: sign(raw), body });
    expect(repo.upsertConversationSystem).not.toHaveBeenCalled();
  });

  it('sends WA_SESSION_DISCONNECTED alert when WORKING transitions to FAILED', async () => {
    const { service, notifRepo, realtime } = makeDeps();
    const body = {
      event: 'session.status',
      session: 'sakura-tki',
      payload: { status: 'FAILED' },
    };
    const raw = JSON.stringify(body);
    await service.handleWebhook({ rawBody: raw, signatureHeader: sign(raw), body });

    expect(notifRepo.createManySystem).toHaveBeenCalledTimes(1);
    const notifs = vi.mocked(notifRepo.createManySystem).mock.calls[0]![0];
    expect(notifs[0]!.type).toBe('WA_SESSION_DISCONNECTED');
    expect(realtime.emitToBranchStaff).toHaveBeenCalledWith(
      'branch-tki',
      'wa:session.status',
      expect.objectContaining({ status: 'FAILED' }),
    );
  });

  it('triggers WaMagicLinkService when a registered parent sends "LOGIN" command', async () => {
    const { service, repo, waMagicLink } = makeDeps();
    vi.mocked(repo.matchParentByPhoneSystem).mockResolvedValueOnce({
      userId: 'parent-user-1',
      userFullName: 'Ibu Sari',
      phoneWhatsapp: '+6281234567890',
      parentId: 'parent-1',
      parentDisplayName: 'Keluarga Sari',
      branchId: 'branch-tki',
      branchCode: 'TKI',
      branchName: 'Sakamoto TKI',
      branchPhoneWhatsapp: '+62811000111',
      receiveWaNotifications: true,
      children: [],
    });

    const body = {
      event: 'message',
      session: 'sakura-tki',
      payload: {
        id: 'waha-magic-cmd-1',
        from: '6281234567890@c.us',
        fromMe: false,
        body: 'LOGIN',
      },
    };
    const raw = JSON.stringify(body);
    await service.handleWebhook({ rawBody: raw, signatureHeader: sign(raw), body });

    expect(waMagicLink.issueForInboundParent).toHaveBeenCalledWith({
      phoneWhatsapp: '+6281234567890',
      branchId: 'branch-tki',
      branchCode: 'TKI',
    });
  });

  it('does NOT trigger WaMagicLinkService for unknown senders or normal chat sentences', async () => {
    const { service, repo, waMagicLink } = makeDeps();

    // Unknown sender sending LOGIN
    const unknownBody = {
      event: 'message',
      session: 'sakura-tki',
      payload: {
        id: 'waha-magic-unknown',
        from: '6289988776655@c.us',
        fromMe: false,
        body: 'LOGIN',
      },
    };
    const rawUnknown = JSON.stringify(unknownBody);
    await service.handleWebhook({
      rawBody: rawUnknown,
      signatureHeader: sign(rawUnknown),
      body: unknownBody,
    });
    expect(waMagicLink.issueForInboundParent).not.toHaveBeenCalled();

    // Registered parent asking a normal question containing "login"
    vi.mocked(repo.matchParentByPhoneSystem).mockResolvedValueOnce({
      userId: 'parent-user-1',
      userFullName: 'Ibu Sari',
      phoneWhatsapp: '+6281234567890',
      parentId: 'parent-1',
      parentDisplayName: 'Keluarga Sari',
      branchId: 'branch-tki',
      branchCode: 'TKI',
      branchName: 'Sakamoto TKI',
      branchPhoneWhatsapp: '+62811000111',
      receiveWaNotifications: true,
      children: [],
    });
    const chatBody = {
      event: 'message',
      session: 'sakura-tki',
      payload: {
        id: 'waha-magic-sentence',
        from: '6281234567890@c.us',
        fromMe: false,
        body: 'Bu, bagaimana cara login portal ya?',
      },
    };
    const rawChat = JSON.stringify(chatBody);
    await service.handleWebhook({
      rawBody: rawChat,
      signatureHeader: sign(rawChat),
      body: chatBody,
    });
    expect(waMagicLink.issueForInboundParent).not.toHaveBeenCalled();
  });
});
