import { describe, expect, it, vi } from 'vitest';
import type { AuthUserSummary } from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import type { SecurityAuditLogger } from '../../../common/auth/audit-logger.token';
import { ImpersonationNotAllowedError } from '../domain/auth.errors';
import type { AuthRepository, AuthSessionWithUsers } from '../domain/auth.repositories';
import { ImpersonationService } from './impersonation.service';

const tkiId = '11111111-1111-4111-8111-111111111111';
const kbpId = '22222222-2222-4222-8222-222222222222';

function makeUser(overrides: Partial<AuthUserSummary>): AuthUserSummary {
  return {
    id: '00000000-0000-4000-8000-000000000001',
    role: 'SUPER_ADMIN',
    branchId: null,
    branchCode: null,
    branchName: null,
    email: 'jeffreycahyono@gmail.com',
    phoneWhatsapp: null,
    fullName: 'Jeffrey Cahyono',
    nickname: 'Jeffrey',
    image: null,
    isActive: true,
    hasGoogleLinked: false,
    ...overrides,
  };
}

function makeDeps(realUser: AuthUserSummary, targetUser: AuthUserSummary) {
  const session: AuthSessionWithUsers = {
    id: 'sess-1',
    token: 'tok-1',
    userId: realUser.id,
    expiresAt: new Date('2027-01-01T00:00:00.000Z'),
    impersonatedUserId: null,
    impersonationAuditLogId: null,
    impersonationExpiresAt: null,
    realUser,
    impersonatedUser: null,
    activeAuditLog: null,
  };

  const authRepo: AuthRepository = {
    findUserSummaryById: vi.fn().mockImplementation(async (id: string) => {
      if (id === realUser.id) return realUser;
      if (id === targetUser.id) return targetUser;
      return null;
    }),
    findUserByEmail: vi.fn(),
    findActiveParentByPhone: vi.fn(),
    findCredentialPasswordHash: vi.fn(),
    upsertCredentialPassword: vi.fn(),
    touchLastLogin: vi.fn(),
    createSession: vi.fn(),
    findSessionByToken: vi.fn().mockResolvedValue(session),
    findSessionById: vi.fn().mockResolvedValue(session),
    deleteSessionById: vi.fn(),
    startImpersonation: vi.fn().mockImplementation(async (input) => {
      session.impersonatedUserId = input.targetUserId;
      session.impersonationAuditLogId = 'aaaa1111-1111-4111-8111-111111111111';
      session.impersonationExpiresAt = input.expiresAt;
      session.impersonatedUser = targetUser;
      session.activeAuditLog = {
        id: 'aaaa1111-1111-4111-8111-111111111111',
        startedAt: new Date('2026-12-21T10:00:00.000Z'),
        expiresAt: input.expiresAt,
        reason: input.reason,
      };
      return {
        auditLogId: 'aaaa1111-1111-4111-8111-111111111111',
        startedAt: session.activeAuditLog.startedAt,
      };
    }),
    clearImpersonation: vi.fn().mockImplementation(async () => {
      session.impersonatedUserId = null;
      session.impersonationAuditLogId = null;
      session.impersonationExpiresAt = null;
      session.impersonatedUser = null;
      session.activeAuditLog = null;
    }),
    listImpersonationTargets: vi.fn().mockResolvedValue({ data: [targetUser], total: 1 }),
    listPublicBranchLoginInfos: vi.fn().mockResolvedValue([]),
    linkGoogleAccount: vi.fn(),
  };

  const auditLogger: SecurityAuditLogger = {
    log: vi.fn().mockResolvedValue(undefined),
  };

  return { authRepo, auditLogger };
}

describe('ImpersonationService', () => {
  const reqMeta = { ipAddress: '127.0.0.1', userAgent: 'vitest', requestId: 'req-1' };

  it('allows SUPER_ADMIN to impersonate OWNER and writes audit log', async () => {
    const sa = makeUser({});
    const owner = makeUser({
      id: '00000000-0000-4000-8000-000000000002',
      role: 'OWNER',
      fullName: 'Vanny',
      email: 'vanny@sakamoto-center.id',
    });
    const { authRepo, auditLogger } = makeDeps(sa, owner);
    const service = new ImpersonationService(authRepo, auditLogger);
    const actor: ActorContext = {
      userId: sa.id,
      role: sa.role,
      branchId: null,
      sessionId: 'sess-1',
    };

    const res = await service.start(actor, { targetUserId: owner.id, reason: 'Support' }, reqMeta);
    expect(res.realUser.id).toBe(sa.id);
    expect(res.effectiveUser.id).toBe(owner.id);
    expect(res.impersonation?.reason).toBe('Support');
    expect(auditLogger.log).toHaveBeenCalledWith(
      expect.objectContaining({ eventType: 'IMPERSONATION_STARTED', effectiveUserId: owner.id }),
    );
  });

  it('blocks BRANCH_ADMIN (TKI) from impersonating KBP TEACHER', async () => {
    const dina = makeUser({
      id: '00000000-0000-4000-8000-000000000003',
      role: 'BRANCH_ADMIN',
      branchId: tkiId,
      fullName: 'Dina',
    });
    const winna = makeUser({
      id: '00000000-0000-4000-8000-000000000006',
      role: 'TEACHER',
      branchId: kbpId,
      fullName: 'Winna',
    });
    const { authRepo, auditLogger } = makeDeps(dina, winna);
    const service = new ImpersonationService(authRepo, auditLogger);
    const actor: ActorContext = {
      userId: dina.id,
      role: dina.role,
      branchId: tkiId,
      sessionId: 'sess-1',
    };

    await expect(
      service.start(actor, { targetUserId: winna.id, reason: null }, reqMeta),
    ).rejects.toBeInstanceOf(ImpersonationNotAllowedError);
  });

  it('forces BRANCH_ADMIN branch scope when listing impersonation targets even if client sends another branchId', async () => {
    const dina = makeUser({
      id: '00000000-0000-4000-8000-000000000003',
      role: 'BRANCH_ADMIN',
      branchId: tkiId,
      fullName: 'Dina',
    });
    const marlinne = makeUser({
      id: '00000000-0000-4000-8000-000000000005',
      role: 'TEACHER',
      branchId: tkiId,
      fullName: 'Marlinne',
    });
    const { authRepo, auditLogger } = makeDeps(dina, marlinne);
    const service = new ImpersonationService(authRepo, auditLogger);
    const actor: ActorContext = {
      userId: dina.id,
      role: dina.role,
      branchId: tkiId,
      sessionId: 'sess-1',
    };

    await service.listTargets(actor, { page: 1, pageSize: 20, branchId: kbpId });
    expect(authRepo.listImpersonationTargets).toHaveBeenCalledWith(
      expect.objectContaining({
        forcedBranchId: tkiId,
        allowedRoles: ['TEACHER', 'PARENT'],
      }),
    );
  });
});
