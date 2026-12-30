import { Inject, Injectable } from '@nestjs/common';
import type {
  ListImpersonationAuditQuery,
  ListSecurityAuditQuery,
  PaginatedImpersonationAuditResponse,
  PaginatedSecurityAuditResponse,
} from '@sakura/shared';
import type {
  LogSecurityEventInput,
  SecurityAuditLogger,
} from '../../../common/auth/audit-logger.token';
import { AUDIT_REPOSITORY, type AuditRepository } from '../domain/auth.repositories';

@Injectable()
export class AuditService implements SecurityAuditLogger {
  constructor(@Inject(AUDIT_REPOSITORY) private readonly auditRepo: AuditRepository) {}

  async log(input: LogSecurityEventInput): Promise<void> {
    await this.auditRepo.logSecurityEvent(input);
  }

  async listImpersonationLogs(
    query: ListImpersonationAuditQuery,
  ): Promise<PaginatedImpersonationAuditResponse> {
    const { data, total } = await this.auditRepo.listImpersonationLogs(query);
    return {
      data,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / query.pageSize),
      },
    };
  }

  async listSecurityLogs(
    query: ListSecurityAuditQuery,
  ): Promise<PaginatedSecurityAuditResponse> {
    const { data, total } = await this.auditRepo.listSecurityLogs(query);
    return {
      data,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / query.pageSize),
      },
    };
  }
}
