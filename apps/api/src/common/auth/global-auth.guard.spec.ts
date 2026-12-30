import type { ExecutionContext } from '@nestjs/common';
import { UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ActorContext, RequestWithActor } from './actor-context';
import { DevContextGuard } from './dev-context.guard';
import { GlobalAuthGuard } from './global-auth.guard';
import { IS_PUBLIC_KEY } from './public.decorator';
import type { SessionResolver } from './session-resolver.token';

function makeContext(request: RequestWithActor): ExecutionContext {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;
}

function makeReflector(isPublic = false): Reflector {
  return {
    getAllAndOverride: (key: string) => (key === IS_PUBLIC_KEY ? isPublic : undefined),
  } as unknown as Reflector;
}

const sampleSessionActor: ActorContext = {
  userId: '00000000-0000-4000-8000-000000000001',
  role: 'SUPER_ADMIN',
  branchId: null,
  impersonatedByUserId: null,
  impersonation: null,
  sessionId: 'sess-123',
};

describe('GlobalAuthGuard & DevContextGuard (fail-closed + session precedence)', () => {
  const originalAuthMode = process.env.AUTH_MODE;
  const originalNodeEnv = process.env.NODE_ENV;

  afterEach(() => {
    if (originalAuthMode === undefined) {
      delete process.env.AUTH_MODE;
    } else {
      process.env.AUTH_MODE = originalAuthMode;
    }
    if (originalNodeEnv === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = originalNodeEnv;
    }
  });

  it('fails closed when AUTH_MODE is unset in development and attaches valid session actor', async () => {
    delete process.env.AUTH_MODE;
    process.env.NODE_ENV = 'development';

    const sessionResolver: SessionResolver = {
      resolveFromRequest: vi.fn().mockResolvedValue(sampleSessionActor),
    };
    const guard = new GlobalAuthGuard(makeReflector(false), sessionResolver);
    const request: RequestWithActor = {
      headers: { cookie: 'sakura.session_token=valid-token' },
    };

    const allowed = await guard.canActivate(makeContext(request));
    expect(allowed).toBe(true);
    expect(sessionResolver.resolveFromRequest).toHaveBeenCalledWith(request);
    expect(request.actor).toEqual(sampleSessionActor);
  });

  it('rejects unauthenticated requests when AUTH_MODE is unset in development', async () => {
    delete process.env.AUTH_MODE;
    process.env.NODE_ENV = 'development';

    const sessionResolver: SessionResolver = {
      resolveFromRequest: vi.fn().mockResolvedValue(null),
    };
    const guard = new GlobalAuthGuard(makeReflector(false), sessionResolver);
    const request: RequestWithActor = { headers: {} };

    await expect(guard.canActivate(makeContext(request))).rejects.toThrow(
      new UnauthorizedException('Silakan masuk terlebih dahulu.'),
    );
    expect(request.actor).toBeUndefined();
  });

  it('prefers real session actor when AUTH_MODE=disabled and no x-dev-* override header is sent', async () => {
    process.env.AUTH_MODE = 'disabled';
    process.env.NODE_ENV = 'development';

    const sessionResolver: SessionResolver = {
      resolveFromRequest: vi.fn().mockResolvedValue(sampleSessionActor),
    };
    const guard = new GlobalAuthGuard(makeReflector(false), sessionResolver);
    const request: RequestWithActor = {
      headers: { cookie: 'sakura.session_token=valid-token' },
    };

    const allowed = await guard.canActivate(makeContext(request));
    expect(allowed).toBe(true);
    expect(sessionResolver.resolveFromRequest).toHaveBeenCalledWith(request);
    expect(request.actor).toEqual(sampleSessionActor);
  });

  it('falls back to DevContextGuard when AUTH_MODE=disabled and no session cookie resolves', async () => {
    process.env.AUTH_MODE = 'disabled';
    process.env.NODE_ENV = 'development';

    const sessionResolver: SessionResolver = {
      resolveFromRequest: vi.fn().mockResolvedValue(null),
    };
    const guard = new GlobalAuthGuard(makeReflector(false), sessionResolver);
    const request: RequestWithActor = { headers: {} };

    const allowed = await guard.canActivate(makeContext(request));
    expect(allowed).toBe(true);
    expect(request.actor).toEqual({
      userId: null,
      role: 'SUPER_ADMIN',
      branchId: null,
      impersonatedByUserId: null,
      impersonation: null,
      sessionId: null,
    });
  });

  it('uses DevContextGuard when AUTH_MODE=disabled and x-dev-role override header is explicitly sent', async () => {
    process.env.AUTH_MODE = 'disabled';
    process.env.NODE_ENV = 'development';

    const sessionResolver: SessionResolver = {
      resolveFromRequest: vi.fn().mockResolvedValue(sampleSessionActor),
    };
    const guard = new GlobalAuthGuard(makeReflector(false), sessionResolver);
    const branchId = '11111111-1111-4111-8111-111111111111';
    const request: RequestWithActor = {
      headers: {
        cookie: 'sakura.session_token=valid-token',
        'x-dev-role': 'BRANCH_ADMIN',
        'x-dev-branch-id': branchId,
      },
    };

    const allowed = await guard.canActivate(makeContext(request));
    expect(allowed).toBe(true);
    expect(sessionResolver.resolveFromRequest).not.toHaveBeenCalled();
    expect(request.actor).toEqual({
      userId: null,
      role: 'BRANCH_ADMIN',
      branchId,
      impersonatedByUserId: null,
      impersonation: null,
      sessionId: null,
    });
  });

  it('DevContextGuard fails closed when AUTH_MODE is unset, enforced, or NODE_ENV=production', () => {
    const devGuard = new DevContextGuard();

    delete process.env.AUTH_MODE;
    process.env.NODE_ENV = 'development';
    expect(() => devGuard.canActivate(makeContext({ headers: {} }))).toThrow(
      UnauthorizedException,
    );

    process.env.AUTH_MODE = 'enforced';
    process.env.NODE_ENV = 'development';
    expect(() => devGuard.canActivate(makeContext({ headers: {} }))).toThrow(
      UnauthorizedException,
    );

    process.env.AUTH_MODE = 'disabled';
    process.env.NODE_ENV = 'production';
    expect(() => devGuard.canActivate(makeContext({ headers: {} }))).toThrow(
      UnauthorizedException,
    );
  });
});
