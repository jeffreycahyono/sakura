import type { SecurityAuditEventType } from '@sakura/shared';

export const AUDIT_LOGGER = Symbol('AUDIT_LOGGER');

export interface LogSecurityEventInput {
  eventType: SecurityAuditEventType;
  realUserId: string | null;
  effectiveUserId: string | null;
  impersonationAuditLogId?: string | null;
  branchId?: string | null;
  resourceType?: string | null;
  resourceId?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
  requestId?: string | null;
}

export interface SecurityAuditLogger {
  log(input: LogSecurityEventInput): Promise<void>;
}
