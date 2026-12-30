import { type CanActivate, type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { UserRole } from '@sakura/shared';
import { ForbiddenDomainError } from '../errors/domain.error';
import type { RequestWithActor } from './actor-context';
import { DISALLOW_IMPERSONATION_KEY } from './disallow-impersonation.decorator';
import { IS_PUBLIC_KEY } from './public.decorator';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(@Inject(Reflector) private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<RequestWithActor>();
    const actor = request.actor;

    const disallowImpersonation = this.reflector.getAllAndOverride<boolean>(
      DISALLOW_IMPERSONATION_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (disallowImpersonation && actor?.impersonation) {
      throw new ForbiddenDomainError(
        'IMPERSONATION_ACTION_FORBIDDEN',
        'Aksi ini tidak diperbolehkan saat sedang dalam Mode Login Sebagai.',
      );
    }

    const requiredRoles = this.reflector.getAllAndOverride<UserRole[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    if (!actor || !requiredRoles.includes(actor.role)) {
      throw new ForbiddenDomainError(
        'INSUFFICIENT_ROLE',
        'Peran Anda tidak memiliki akses ke fitur ini.',
      );
    }

    return true;
  }
}
