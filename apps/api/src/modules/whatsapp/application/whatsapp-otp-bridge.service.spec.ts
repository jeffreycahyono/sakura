import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WahaGateway } from '../domain/whatsapp.ports';
import type { WhatsappRepository } from '../domain/whatsapp.repositories';
import { WhatsappOtpBridgeService } from './whatsapp-otp-bridge.service';

describe('WhatsappOtpBridgeService', () => {
  const prevFallback = process.env.WAHA_FALLBACK_SESSION;

  afterEach(() => {
    if (prevFallback === undefined) delete process.env.WAHA_FALLBACK_SESSION;
    else process.env.WAHA_FALLBACK_SESSION = prevFallback;
  });

  it('sends OTP via branch WORKING session and stores ONLY redacted body without 6-digit code', async () => {
    const repo = {
      findSessionByBranchIdSystem: vi.fn().mockResolvedValue({
        id: 'sess-tki',
        branchId: 'branch-tki',
        branchCode: 'TKI',
        branchName: 'Sakamoto TKI',
        sessionName: 'sakura-tki',
        engine: 'WEBJS',
        status: 'WORKING',
      }),
      findTemplateByCodeSystem: vi.fn().mockResolvedValue({
        id: 'tpl-otp',
        body: 'OTP {{branch_name}}: {{otp_code}} ({{ttl_minutes}} menit)',
      }),
      matchParentByPhoneSystem: vi.fn().mockResolvedValue(null),
      upsertConversationSystem: vi.fn().mockResolvedValue({ id: 'conv-1' }),
      insertMessageSystem: vi.fn().mockResolvedValue({ id: 'msg-otp-1' }),
    } as unknown as WhatsappRepository;

    const waha = {
      isConfigured: vi.fn().mockReturnValue(true),
      sendText: vi.fn().mockResolvedValue({ wahaMessageId: 'waha-otp-1' }),
    } as unknown as WahaGateway;

    const service = new WhatsappOtpBridgeService(repo, waha);
    await service.sendOtp({
      phoneWhatsapp: '+6281234567890',
      code: '739154',
      branchId: 'branch-tki',
      branchCode: 'TKI',
    });

    expect(waha.sendText).toHaveBeenCalledWith({
      sessionName: 'sakura-tki',
      chatId: '6281234567890@c.us',
      text: 'OTP Sakamoto TKI: 739154 (5 menit)',
    });

    const insertedMsg = vi.mocked(repo.insertMessageSystem).mock.calls[0]![0];
    expect(insertedMsg.messageKind).toBe('OTP');
    expect(insertedMsg.body).not.toContain('739154');
    expect(insertedMsg.body.toLowerCase()).toContain('otp');
  });

  it('uses WAHA_FALLBACK_SESSION when branch session is disconnected', async () => {
    process.env.WAHA_FALLBACK_SESSION = 'sakura-fallback';
    const repo = {
      findSessionByBranchIdSystem: vi.fn().mockResolvedValue({
        id: 'sess-kbp',
        branchId: 'branch-kbp',
        branchCode: 'KBP',
        branchName: 'Sakamoto KBP',
        sessionName: 'sakura-kbp',
        engine: 'WEBJS',
        status: 'FAILED',
      }),
      findTemplateByCodeSystem: vi.fn().mockResolvedValue(null),
      matchParentByPhoneSystem: vi.fn().mockResolvedValue(null),
      upsertConversationSystem: vi.fn().mockResolvedValue({ id: 'conv-2' }),
      insertMessageSystem: vi.fn().mockResolvedValue({ id: 'msg-otp-2' }),
    } as unknown as WhatsappRepository;

    const waha = {
      isConfigured: vi.fn().mockReturnValue(true),
      sendText: vi.fn().mockResolvedValue({ wahaMessageId: 'waha-otp-2' }),
    } as unknown as WahaGateway;

    const service = new WhatsappOtpBridgeService(repo, waha);
    await service.sendOtp({
      phoneWhatsapp: '+6281299990000',
      code: '123456',
      branchId: 'branch-kbp',
      branchCode: 'KBP',
    });

    expect(waha.sendText).toHaveBeenCalledWith(
      expect.objectContaining({ sessionName: 'sakura-fallback' }),
    );
  });

  it('sends magic login link via branch session and persists redacted MAGIC_LINK row without token', async () => {
    const repo = {
      findSessionByBranchIdSystem: vi.fn().mockResolvedValue({
        id: 'sess-tki',
        branchId: 'branch-tki',
        branchCode: 'TKI',
        branchName: 'Sakamoto TKI',
        sessionName: 'sakura-tki',
        engine: 'WEBJS',
        status: 'WORKING',
      }),
      findTemplateByCodeSystem: vi.fn().mockResolvedValue(null),
      matchParentByPhoneSystem: vi.fn().mockResolvedValue(null),
      upsertConversationSystem: vi.fn().mockResolvedValue({ id: 'conv-3' }),
      insertMessageSystem: vi.fn().mockResolvedValue({ id: 'msg-magic-1' }),
    } as unknown as WhatsappRepository;

    const waha = {
      isConfigured: vi.fn().mockReturnValue(true),
      sendText: vi.fn().mockResolvedValue({ wahaMessageId: 'waha-magic-1' }),
    } as unknown as WahaGateway;

    const service = new WhatsappOtpBridgeService(repo, waha);
    const secretUrl = 'https://portal.sakuracenter.id/auth/magic?token=SUPER_SECRET_TOKEN_XYZ';
    await service.sendMagicLoginLink({
      phoneWhatsapp: '+6281234567890',
      parentName: 'Ibu Sari',
      magicUrl: secretUrl,
      ttlMinutes: 10,
      branchId: 'branch-tki',
      branchCode: 'TKI',
    });

    expect(waha.sendText).toHaveBeenCalledWith(
      expect.objectContaining({
        sessionName: 'sakura-tki',
        chatId: '6281234567890@c.us',
        text: expect.stringContaining(secretUrl),
      }),
    );

    const insertedMsg = vi.mocked(repo.insertMessageSystem).mock.calls[0]![0];
    expect(insertedMsg.messageKind).toBe('MAGIC_LINK');
    expect(insertedMsg.body).not.toContain('SUPER_SECRET_TOKEN_XYZ');
    expect(insertedMsg.body).not.toContain('http');
  });
});
