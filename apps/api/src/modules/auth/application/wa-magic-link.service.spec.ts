import { describe, expect, it, vi } from 'vitest';
import type { SecurityAuditLogger } from '../../../common/auth/audit-logger.token';
import { MagicLinkInvalidOrExpiredError } from '../domain/auth.errors';
import type { AuthRepository, OtpStore, WhatsappOtpSender } from '../domain/auth.repositories';
import { WaMagicLinkService } from './wa-magic-link.service';

describe('WaMagicLinkService', () => {
  const reqMeta = { ipAddress: '127.0.0.1', userAgent: 'vitest', requestId: 'req-magic-1' };
  const parent = {
    id: '00000000-0000-4000-8000-000000000007',
    role: 'PARENT' as const,
    branchId: '11111111-1111-4111-8111-111111111111',
    branchCode: 'TKI',
    branchName: 'Sakamoto TKI',
    email: null,
    phoneWhatsapp: '+6281200000101',
    fullName: 'Ibu Rara',
    nickname: 'Rara',
    image: null,
    isActive: true,
    hasGoogleLinked: false,
  };

  function makeMocks() {
    const tokenStore = new Map<string, string>();
    let capturedMagicUrl = '';

    const otpStore: OtpStore = {
      setOtp: vi.fn(),
      getOtp: vi.fn(),
      deleteOtp: vi.fn(),
      acquireCooldown: vi.fn().mockResolvedValue(true),
      incrementAttempts: vi.fn(),
      resetAttempts: vi.fn(),
      checkRateLimit: vi.fn().mockResolvedValue(true),
      setMagicToken: vi.fn().mockImplementation(async (hash: string, userId: string) => {
        tokenStore.set(hash, userId);
      }),
      consumeMagicToken: vi.fn().mockImplementation(async (hash: string) => {
        const val = tokenStore.get(hash) ?? null;
        tokenStore.delete(hash);
        return val;
      }),
      acquireMagicCooldown: vi.fn().mockResolvedValue(true),
    };

    const otpSender: WhatsappOtpSender = {
      sendOtp: vi.fn(),
      sendMagicLoginLink: vi.fn().mockImplementation(async ({ magicUrl }) => {
        capturedMagicUrl = magicUrl;
      }),
    };

    const authRepo = {
      findUserSummaryById: vi.fn().mockResolvedValue(parent),
      findActiveParentByPhone: vi.fn().mockResolvedValue(parent),
      createSession: vi.fn().mockResolvedValue(undefined),
      touchLastLogin: vi.fn().mockResolvedValue(undefined),
    } as unknown as AuthRepository;

    const auditLogger: SecurityAuditLogger = {
      log: vi.fn().mockResolvedValue(undefined),
    };

    const service = new WaMagicLinkService(authRepo, otpStore, otpSender, auditLogger);

    return {
      service,
      otpStore,
      otpSender,
      authRepo,
      auditLogger,
      getMagicUrl: () => capturedMagicUrl,
    };
  }

  it('issues a hashed single-use token, sends WA link, and verifies exactly once', async () => {
    const { service, otpStore, otpSender, authRepo, auditLogger, getMagicUrl } = makeMocks();

    const issued = await service.issueForInboundParent({
      phoneWhatsapp: '+6281200000101',
      branchId: parent.branchId,
      branchCode: 'TKI',
    });

    expect(issued).toEqual({ issued: true });
    expect(otpSender.sendMagicLoginLink).toHaveBeenCalledTimes(1);
    const magicUrl = getMagicUrl();
    const rawToken = new URL(magicUrl).searchParams.get('token');
    expect(rawToken).toBeTruthy();

    // Token stored hashed, never raw
    const storedHash = vi.mocked(otpStore.setMagicToken).mock.calls[0]![0];
    expect(storedHash).not.toBe(rawToken);
    expect(auditLogger.log).toHaveBeenCalledWith(
      expect.objectContaining({ eventType: 'WA_MAGIC_LINK_ISSUED', realUserId: parent.id }),
    );

    // First verification succeeds and creates session
    const verified = await service.verifyMagicToken({ token: rawToken! }, reqMeta);
    expect(verified.authMe.effectiveUser.id).toBe(parent.id);
    expect(verified.token.length).toBeGreaterThan(20);
    expect(authRepo.createSession).toHaveBeenCalledTimes(1);
    expect(auditLogger.log).toHaveBeenCalledWith(
      expect.objectContaining({ eventType: 'WA_MAGIC_LINK_VERIFIED', realUserId: parent.id }),
    );

    // Second reuse MUST fail (single-use)
    await expect(service.verifyMagicToken({ token: rawToken! }, reqMeta)).rejects.toBeInstanceOf(
      MagicLinkInvalidOrExpiredError,
    );
  });

  it('silently skips when cooldown or hourly rate limit is active', async () => {
    const { service, otpStore, otpSender } = makeMocks();
    vi.mocked(otpStore.acquireMagicCooldown).mockResolvedValueOnce(false);

    const cdRes = await service.issueForInboundParent({
      phoneWhatsapp: '+6281200000101',
      branchId: parent.branchId,
      branchCode: 'TKI',
    });
    expect(cdRes).toEqual({ issued: false, reason: 'RATE_LIMITED' });
    expect(otpSender.sendMagicLoginLink).not.toHaveBeenCalled();

    vi.mocked(otpStore.checkRateLimit).mockResolvedValueOnce(false);
    const rlRes = await service.issueForInboundParent({
      phoneWhatsapp: '+6281200000101',
      branchId: parent.branchId,
      branchCode: 'TKI',
    });
    expect(rlRes).toEqual({ issued: false, reason: 'RATE_LIMITED' });
  });

  it('silently ignores unknown or inactive senders without leaking existence', async () => {
    const { service, authRepo, otpSender } = makeMocks();
    vi.mocked(authRepo.findActiveParentByPhone).mockResolvedValueOnce(null);

    const res = await service.issueForInboundParent({
      phoneWhatsapp: '+6289999999999',
      branchId: parent.branchId,
      branchCode: 'TKI',
    });
    expect(res).toEqual({ issued: false, reason: 'NOT_FOUND' });
    expect(otpSender.sendMagicLoginLink).not.toHaveBeenCalled();
  });

  it('rejects expired/invalid tokens and inactive or non-parent users', async () => {
    const { service, otpStore, authRepo } = makeMocks();
    await expect(
      service.verifyMagicToken({ token: 'nonexistent-token-123456' }, reqMeta),
    ).rejects.toBeInstanceOf(MagicLinkInvalidOrExpiredError);

    vi.mocked(otpStore.consumeMagicToken).mockResolvedValueOnce(parent.id);
    vi.mocked(authRepo.findUserSummaryById).mockResolvedValueOnce({ ...parent, isActive: false });
    await expect(
      service.verifyMagicToken({ token: 'valid-token-inactive-123456' }, reqMeta),
    ).rejects.toBeInstanceOf(MagicLinkInvalidOrExpiredError);
  });
});
