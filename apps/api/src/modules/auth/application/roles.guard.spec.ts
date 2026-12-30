import { Reflector } from '@nestjs/core';
import type { ExecutionContext } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { ForbiddenDomainError } from '../../../common/errors/domain.error';
import type { ActorContext } from '../../../common/auth/actor-context';
import { DISALLOW_IMPERSONATION_KEY } from '../../../common/auth/disallow-impersonation.decorator';
import { IS_PUBLIC_KEY } from '../../../common/auth/public.decorator';
import { ROLES_KEY } from '../../../common/auth/roles.decorator';
import { RolesGuard } from '../../../common/auth/roles.guard';

function makeContext(actor: ActorContext | undefined): ExecutionContext {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ actor }),
    }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  it('blocks @DisallowImpersonation() endpoints while actor is impersonating', () => {
    const reflector = {
      getAllAndOverride: (key: string) => {
        if (key === IS_PUBLIC_KEY) return false;
        if (key === DISALLOW_IMPERSONATION_KEY) return true;
        return undefined;
      },
    } as unknown as Reflector;

    const guard = new RolesGuard(reflector);
    const actor: ActorContext = {
      userId: 't1',
      role: 'TEACHER',
      branchId: 'b1',
      impersonatedByUserId: 'sa1',
      impersonation: {
        auditLogId: 'a1',
        realUserId: 'sa1',
        realRole: 'SUPER_ADMIN',
        realBranchId: null,
        realFullName: 'Jeffrey',
        startedAt: '2026-12-21T10:00:00.000Z',
        expiresAt: '2026-12-21T11:00:00.000Z',
        reason: null,
      },
    };

    expect(() => guard.canActivate(makeContext(actor))).toThrow(ForbiddenDomainError);
  });

  it('allows access when actor role matches @Roles()', () => {
    const reflector = {
      getAllAndOverride: (key: string) => {
        if (key === IS_PUBLIC_KEY) return false;
        if (key === DISALLOW_IMPERSONATION_KEY) return false;
        if (key === ROLES_KEY) return ['SUPER_ADMIN', 'OWNER'];
        return undefined;
      },
    } as unknown as Reflector;

    const guard = new RolesGuard(reflector);
    expect(guard.canActivate(makeContext({ userId: 'o1', role: 'OWNER', branchId: null }))).toBe(true);
    expect(() =>
      guard.canActivate(makeContext({ userId: 't1', role: 'TEACHER', branchId: 'b1' })),
    ).toThrow(ForbiddenDomainError);
  });
});
