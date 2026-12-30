import { Controller, Get, Inject, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  listImpersonationAuditQuerySchema,
  listSecurityAuditQuerySchema,
  type ListImpersonationAuditQuery,
  type ListSecurityAuditQuery,
  type PaginatedImpersonationAuditResponse,
  type PaginatedSecurityAuditResponse,
} from '@sakura/shared';
import { DisallowImpersonation } from '../../../common/auth/disallow-impersonation.decorator';
import { Roles } from '../../../common/auth/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { AuditService } from '../application/audit.service';

@ApiTags('Audit (SUPER_ADMIN Only)')
@Controller('api/v1/audit')
@Roles('SUPER_ADMIN')
@DisallowImpersonation()
export class AuditController {
  constructor(@Inject(AuditService) private readonly auditService: AuditService) {}

  @Get('impersonation')
  @ApiOperation({ summary: 'Riwayat sesi Mode Login Sebagai (khusus SUPER_ADMIN)' })
  async listImpersonationLogs(
    @Query(new ZodValidationPipe(listImpersonationAuditQuerySchema))
    query: ListImpersonationAuditQuery,
  ): Promise<PaginatedImpersonationAuditResponse> {
    return this.auditService.listImpersonationLogs(query);
  }

  @Get('security')
  @ApiOperation({ summary: 'Log keamanan & mutasi saat impersonation (khusus SUPER_ADMIN)' })
  async listSecurityLogs(
    @Query(new ZodValidationPipe(listSecurityAuditQuerySchema))
    query: ListSecurityAuditQuery,
  ): Promise<PaginatedSecurityAuditResponse> {
    return this.auditService.listSecurityLogs(query);
  }
}
