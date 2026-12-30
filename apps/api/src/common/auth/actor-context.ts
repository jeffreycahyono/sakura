import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { UserRole } from '@sakura/shared';

export interface ImpersonationActorMeta {
  auditLogId: string;
  realUserId: string;
  realRole: UserRole;
  realBranchId: string | null;
  realFullName: string;
  startedAt: string;
  expiresAt: string;
  reason: string | null;
}

export interface ActorContext {
  userId: string | null;
  role: UserRole;
  branchId: string | null;
  impersonatedByUserId?: string | null;
  impersonation?: ImpersonationActorMeta | null;
  sessionId?: string | null;
}

export interface RequestWithActor {
  actor?: ActorContext;
  headers: Record<string, string | string[] | undefined>;
  id?: string;
  method?: string;
  url?: string;
  ip?: string;
}

export const Actor = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): ActorContext => {
    const request = ctx.switchToHttp().getRequest<RequestWithActor>();
    if (!request.actor) {
      return {
        userId: null,
        role: 'SUPER_ADMIN',
        branchId: null,
        impersonatedByUserId: null,
        impersonation: null,
        sessionId: null,
      };
    }
    return request.actor;
  },
);
