import { describe, expect, it, vi } from 'vitest';
import type { SecurityAuditLogger } from '../../../common/auth/audit-logger.token';
import { OtpInvalidOrExpiredError, OtpRateLimitedError } from '../domain/auth.errors';
import type { AuthRepository, OtpStore, WhatsappOtpSender } from '../domain/auth.repositories';
import { WaOtpService } from './wa-otp.service';

describe('WaOtpService', () => {
  const reqMeta = { ipAddress: '127.0.0.1', userAgent: 'vitest', requestId: 'req-1' };

  function makeMocks() {
    let savedHash: string | null = null;
    let sentCode = '';
    const store = new Map<string, number>();

    const otpStore: OtpStore = {
      setOtp: vi.fn().mockImplementation(async (_phone, hash) => {
        savedHash = hash;
      }),
      getOtp: vi.fn().mockImplementation(async () => savedHash),
      deleteOtp: vi.fn().mockImplementation(async () => {
        savedHash = null;
      }),
      acquireCooldown: vi.fn().mockResolvedValue(true),
      incrementAttempts: vi.fn().mockImplementation(async (phone: string) => {
        const next = (store.get(phone) ?? 0) + 1;
        store.set(phone, next);
        return next;
      }),
      resetAttempts: vi.fn().mockImplementation(async (phone: string) => {
        store.delete(phone);
      }),
      checkRateLimit: vi.fn().mockResolvedValue(true),
      setMagicToken: vi.fn(),
      consumeMagicToken: vi.fn(),
      acquireMagicCooldown: vi.fn().mockResolvedValue(true),
    };

    const otpSender: WhatsappOtpSender = {
      sendOtp: vi.fn().mockImplementation(async ({ code }) => {
        sentCode = code;
      }),
      sendMagicLoginLink: vi.fn(),
    };

    const parent = {
      id: '00000000-0000-4000-8000-000000000007',
      role: 'PARENT' as const,
      branchId: '11111111-1111-4111-8111-111111111111',
      branchCode: 'TKI',
      branchName: 'TKI',
      email: 'ibu.rara@example.com',
      phoneWhatsapp: '+6281200000101',
      fullName: 'Ibu Rara',
      nickname: 'Ibu Rara',
      image: null,
      isActive: true,
      hasGoogleLinked: false,
    };

    const authRepo: AuthRepository = {
      findUserSummaryById: vi.fn(),
      findUserByEmail: vi.fn(),
      findActiveParentByPhone: vi.fn().mockResolvedValue(parent),
      findCredentialPasswordHash: vi.fn(),
      upsertCredentialPassword: vi.fn(),
      touchLastLogin: vi.fn(),
      createSession: vi.fn(),
      findSessionByToken: vi.fn(),
      findSessionById: vi.fn(),
      deleteSessionById: vi.fn(),
      startImpersonation: vi.fn(),
      clearImpersonation: vi.fn(),
      listImpersonationTargets: vi.fn(),
      listPublicBranchLoginInfos: vi.fn().mockResolvedValue([]),
      linkGoogleAccount: vi.fn(),
    };

    const auditLogger: SecurityAuditLogger = {
      log: vi.fn().mockResolvedValue(undefined),
    };

    return { otpStore, otpSender, authRepo, auditLogger, getSentCode: () => sentCode, parent };
  }

  it('requests OTP, verifies valid code, and creates session', async () => {
    const { otpStore, otpSender, authRepo, auditLogger, getSentCode, parent } = makeMocks();
    const service = new WaOtpService(authRepo, otpStore, otpSender, auditLogger);

    const reqRes = await service.requestOtp({ phoneWhatsapp: '+6281200000101' }, reqMeta);
    expect(reqRes.ok).toBe(true);
    expect(getSentCode()).toMatch(/^\d{6}$/);

    const verRes = await service.verifyOtp(
      { phoneWhatsapp: '+6281200000101', code: getSentCode() },
      reqMeta,
    );
    expect(verRes.token.length).toBeGreaterThan(20);
    expect(verRes.authMe.effectiveUser.id).toBe(parent.id);
    expect(authRepo.createSession).toHaveBeenCalledTimes(1);
  });

  it('rejects invalid code and locks after 5 attempts', async () => {
    const { otpStore, otpSender, authRepo, auditLogger } = makeMocks();
    const service = new WaOtpService(authRepo, otpStore, otpSender, auditLogger);

    await service.requestOtp({ phoneWhatsapp: '+6281200000101' }, reqMeta);

    for (let i = 0; i < 5; i++) {
      await expect(
        service.verifyOtp({ phoneWhatsapp: '+6281200000101', code: '000000' }, reqMeta),
      ).rejects.toBeInstanceOf(OtpInvalidOrExpiredError);
    }

    await expect(
      service.verifyOtp({ phoneWhatsapp: '+6281200000101', code: '000000' }, reqMeta),
    ).rejects.toBeInstanceOf(OtpRateLimitedError);
  });

  it('uses DEV_FIXED_WA_OTP outside production and ignores it when NODE_ENV=production', async () => {
    const prevEnv = process.env.NODE_ENV;
    const prevFixed = process.env.DEV_FIXED_WA_OTP;
    try {
      process.env.NODE_ENV = 'development';
      process.env.DEV_FIXED_WA_OTP = '654321';
      const devMocks = makeMocks();
      const devService = new WaOtpService(
        devMocks.authRepo,
        devMocks.otpStore,
        devMocks.otpSender,
        devMocks.auditLogger,
      );
      await devService.requestOtp({ phoneWhatsapp: '+6281200000101' }, reqMeta);
      expect(devMocks.getSentCode()).toBe('654321');

      process.env.NODE_ENV = 'production';
      process.env.DEV_FIXED_WA_OTP = '654321';
      const prodMocks = makeMocks();
      const prodService = new WaOtpService(
        prodMocks.authRepo,
        prodMocks.otpStore,
        prodMocks.otpSender,
        prodMocks.auditLogger,
      );
      const codes = new Set<string>();
      for (let i = 0; i < 5; i++) {
        await prodService.requestOtp({ phoneWhatsapp: '+6281200000101' }, reqMeta);
        codes.add(prodMocks.getSentCode());
      }
      expect(codes.has('654321') && codes.size === 1).toBe(false);
    } finally {
      process.env.NODE_ENV = prevEnv;
      if (prevFixed === undefined) {
        delete process.env.DEV_FIXED_WA_OTP;
      } else {
        process.env.DEV_FIXED_WA_OTP = prevFixed;
      }
    }
  });
});
