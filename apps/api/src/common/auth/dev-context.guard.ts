import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { isGlobalRole, USER_ROLES, type UserRole } from '@sakura/shared';
import type { ActorContext, RequestWithActor } from './actor-context';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function readHeader(
  headers: Record<string, string | string[] | undefined>,
  name: string,
): string | undefined {
  const value = headers[name.toLowerCase()];
  if (Array.isArray(value)) return value[0];
  return value;
}

function isUserRole(value: string): value is UserRole {
  return (USER_ROLES as readonly string[]).includes(value);
}

/**
 * Auth-deferred guard used strictly while NODE_ENV !== 'production' AND AUTH_MODE === 'disabled'.
 * Production and AUTH_MODE='enforced' always fail closed.
 */
@Injectable()
export class DevContextGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const authMode = (process.env.AUTH_MODE ?? 'enforced').trim().toLowerCase();
    if (process.env.NODE_ENV === 'production' || authMode !== 'disabled') {
      throw new UnauthorizedException('Autentikasi diwajibkan.');
    }

    const request = context.switchToHttp().getRequest<RequestWithActor>();
    const rawRole = readHeader(request.headers, 'x-dev-role');
    const rawBranchId = readHeader(request.headers, 'x-dev-branch-id');
    const rawUserId = readHeader(request.headers, 'x-dev-user-id');

    const role: UserRole =
      rawRole && isUserRole(rawRole.toUpperCase())
        ? (rawRole.toUpperCase() as UserRole)
        : 'SUPER_ADMIN';

    const branchId = rawBranchId && UUID_REGEX.test(rawBranchId) ? rawBranchId : null;
    const userId = rawUserId && UUID_REGEX.test(rawUserId) ? rawUserId : null;

    const actor: ActorContext = {
      userId,
      role,
      branchId: isGlobalRole(role) ? null : branchId,
      impersonatedByUserId: null,
      impersonation: null,
      sessionId: null,
    };

    request.actor = actor;
    return true;
  }
}
