import {
  type CanActivate,
  type ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SESSION_RESOLVER, type SessionResolver } from './session-resolver.token';
import type { RequestWithActor } from './actor-context';
import { DevContextGuard } from './dev-context.guard';
import { IS_PUBLIC_KEY } from './public.decorator';

const DEV_OVERRIDE_HEADERS = ['x-dev-role', 'x-dev-branch-id', 'x-dev-user-id'] as const;

function hasDevOverrideHeader(headers: RequestWithActor['headers']): boolean {
  return DEV_OVERRIDE_HEADERS.some((header) => {
    const value = headers[header];
    if (Array.isArray(value)) return value.length > 0;
    return typeof value === 'string' && value.trim().length > 0;
  });
}

@Injectable()
export class GlobalAuthGuard implements CanActivate {
  private readonly devGuard = new DevContextGuard();

  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(SESSION_RESOLVER) private readonly sessionResolver: SessionResolver,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<RequestWithActor>();
    const authMode = (process.env.AUTH_MODE ?? 'enforced').trim().toLowerCase();

    if (process.env.NODE_ENV !== 'production' && authMode === 'disabled') {
      if (!hasDevOverrideHeader(request.headers)) {
        const sessionActor = await this.sessionResolver.resolveFromRequest(request);
        if (sessionActor) {
          request.actor = sessionActor;
          return true;
        }
      }
      return this.devGuard.canActivate(context);
    }

    const actor = await this.sessionResolver.resolveFromRequest(request);
    if (!actor) {
      throw new UnauthorizedException('Silakan masuk terlebih dahulu.');
    }

    request.actor = actor;
    return true;
  }
}
