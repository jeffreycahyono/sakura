import {
  type CallHandler,
  type ExecutionContext,
  Inject,
  Injectable,
  type NestInterceptor,
} from '@nestjs/common';
import type { FastifyReply } from 'fastify';
import { Observable, tap } from 'rxjs';
import { AUDIT_LOGGER, type SecurityAuditLogger } from './audit-logger.token';
import type { RequestWithActor } from './actor-context';

const MUTATING_METHODS = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);

@Injectable()
export class ImpersonationAuditInterceptor implements NestInterceptor {
  constructor(@Inject(AUDIT_LOGGER) private readonly auditLogger: SecurityAuditLogger) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<RequestWithActor>();
    const response = http.getResponse<FastifyReply>();
    const method = (request.method ?? 'GET').toUpperCase();
    const path = (request.url ?? '').split('?')[0] ?? '';

    const shouldAudit =
      MUTATING_METHODS.has(method) &&
      !path.startsWith('/api/v1/auth/impersonation/') &&
      !path.startsWith('/api/v1/auth/logout') &&
      Boolean(request.actor?.impersonation);

    if (!shouldAudit) {
      return next.handle();
    }

    return next.handle().pipe(
      tap({
        next: () => {
          const actor = request.actor;
          const imp = actor?.impersonation;
          if (!actor || !imp) return;

          void this.auditLogger
            .log({
              eventType: 'IMPERSONATED_MUTATION',
              realUserId: imp.realUserId,
              effectiveUserId: actor.userId,
              impersonationAuditLogId: imp.auditLogId,
              branchId: actor.branchId,
              resourceType: method,
              resourceId: path,
              metadata: {
                method,
                path,
                statusCode: response.statusCode,
              },
              ipAddress: request.ip ?? null,
              requestId: typeof request.id === 'string' ? request.id : null,
            })
            .catch(() => undefined);
        },
      }),
    );
  }
}
