import { describe, expect, it, vi } from 'vitest';
import type { ActorContext } from '../../../common/auth/actor-context';
import type { SecurityAuditLogger } from '../../../common/auth/audit-logger.token';
import {
  GoogleAccountAlreadyLinkedError,
  GoogleTokenInvalidError,
} from '../domain/auth.errors';
import type { AuthRepository, GoogleIdTokenVerifier } from '../domain/auth.repositories';
import type { AuthService } from './auth.service';
import { GoogleLinkService } from './google-link.service';

describe('GoogleLinkService', () => {
  const actor: ActorContext = {
    userId: '00000000-0000-4000-8000-000000000007',
    role: 'PARENT',
    branchId: '11111111-1111-4111-8111-111111111111',
    impersonatedByUserId: null,
    impersonation: null,
    sessionId: 'sess-1',
  };
  const reqMeta = { ipAddress: '127.0.0.1', userAgent: 'vitest', requestId: 'req-g-1' };

  function makeMocks() {
    const verifier: GoogleIdTokenVerifier = {
      verify: vi.fn().mockResolvedValue({
        sub: 'google-sub-123',
        email: 'Ibu.Rara@Gmail.com',
        emailVerified: true,
      }),
    };

    const linkedUser = {
      id: actor.userId!,
      role: 'PARENT' as const,
      branchId: actor.branchId,
      branchCode: 'TKI',
      branchName: 'Sakamoto TKI',
      email: 'ibu.rara@gmail.com',
      phoneWhatsapp: '+6281200000101',
      fullName: 'Ibu Rara',
      nickname: 'Rara',
      image: null,
      isActive: true,
      hasGoogleLinked: true,
    };

    const authRepo = {
      linkGoogleAccount: vi.fn().mockResolvedValue(linkedUser),
    } as unknown as AuthRepository;

    const authService = {
      getMe: vi.fn().mockResolvedValue({
        realUser: linkedUser,
        effectiveUser: linkedUser,
        impersonation: null,
        capabilities: {
          canImpersonate: false,
          allowedImpersonationRoles: [],
          impersonationBranchScoped: false,
          assignableStaffRoles: [],
        },
      }),
    } as unknown as AuthService;

    const auditLogger: SecurityAuditLogger = {
      log: vi.fn().mockResolvedValue(undefined),
    };

    return {
      service: new GoogleLinkService(authRepo, verifier, authService, auditLogger),
      verifier,
      authRepo,
      authService,
      auditLogger,
    };
  }

  it('verifies ID token, links normalized lowercase email, writes audit log, and returns refreshed AuthMe', async () => {
    const { service, authRepo, auditLogger } = makeMocks();
    const res = await service.linkWithIdToken(actor, { idToken: 'x'.repeat(40) }, reqMeta);

    expect(authRepo.linkGoogleAccount).toHaveBeenCalledWith({
      userId: actor.userId,
      googleAccountId: 'google-sub-123',
      email: 'ibu.rara@gmail.com',
    });
    expect(auditLogger.log).toHaveBeenCalledWith(
      expect.objectContaining({ eventType: 'OAUTH_LINKED', realUserId: actor.userId }),
    );
    expect(res.effectiveUser.hasGoogleLinked).toBe(true);
    expect(res.effectiveUser.email).toBe('ibu.rara@gmail.com');
  });

  it('rejects unverified Google email', async () => {
    const { service, verifier, authRepo } = makeMocks();
    vi.mocked(verifier.verify).mockResolvedValueOnce({
      sub: 'google-sub-123',
      email: 'unverified@gmail.com',
      emailVerified: false,
    });

    await expect(
      service.linkWithIdToken(actor, { idToken: 'x'.repeat(40) }, reqMeta),
    ).rejects.toBeInstanceOf(GoogleTokenInvalidError);
    expect(authRepo.linkGoogleAccount).not.toHaveBeenCalled();
  });

  it('propagates GoogleAccountAlreadyLinkedError (409) when email belongs to another account', async () => {
    const { service, authRepo } = makeMocks();
    vi.mocked(authRepo.linkGoogleAccount).mockRejectedValueOnce(
      new GoogleAccountAlreadyLinkedError(),
    );

    await expect(
      service.linkWithIdToken(actor, { idToken: 'x'.repeat(40) }, reqMeta),
    ).rejects.toBeInstanceOf(GoogleAccountAlreadyLinkedError);
  });
});
