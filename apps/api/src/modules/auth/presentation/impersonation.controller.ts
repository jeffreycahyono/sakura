import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  listImpersonationTargetsQuerySchema,
  startImpersonationSchema,
  type AuthMeResponse,
  type ListImpersonationTargetsQuery,
  type PaginatedImpersonationTargetsResponse,
  type StartImpersonationInput,
} from '@sakura/shared';
import type { FastifyRequest } from 'fastify';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { ImpersonationService } from '../application/impersonation.service';

function extractReqMeta(req: FastifyRequest) {
  const ua = req.headers['user-agent'];
  return {
    ipAddress: req.ip ?? null,
    userAgent: Array.isArray(ua) ? (ua[0] ?? null) : (ua ?? null),
    requestId: typeof req.id === 'string' ? req.id : null,
  };
}

/**
 * NOTE: Endpoints here intentionally do NOT use @Roles() against the effective role,
 * because a SUPER_ADMIN / OWNER / BRANCH_ADMIN currently impersonating a TEACHER or
 * PARENT must still be able to switch target or exit back to their real account.
 * Authorization is ALWAYS enforced against the real authenticated actor in ImpersonationService.
 */
@ApiTags('Impersonation (Login As)')
@Controller('api/v1/auth/impersonation')
export class ImpersonationController {
  constructor(
    @Inject(ImpersonationService) private readonly impersonationService: ImpersonationService,
  ) {}

  @Get('targets')
  @ApiOperation({ summary: 'Daftar pengguna yang boleh diakses melalui Mode Login Sebagai' })
  async listTargets(
    @Actor() actor: ActorContext,
    @Query(new ZodValidationPipe(listImpersonationTargetsQuerySchema))
    query: ListImpersonationTargetsQuery,
  ): Promise<PaginatedImpersonationTargetsResponse> {
    return this.impersonationService.listTargets(actor, query);
  }

  @Post('start')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mulai atau alihkan Mode Login Sebagai (full audit logging)' })
  async start(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(startImpersonationSchema)) body: StartImpersonationInput,
    @Req() req: FastifyRequest,
  ): Promise<AuthMeResponse> {
    return this.impersonationService.start(actor, body, extractReqMeta(req));
  }

  @Post('stop')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Keluar dari Mode Login Sebagai & kembali ke akun asli' })
  async stop(@Actor() actor: ActorContext, @Req() req: FastifyRequest): Promise<AuthMeResponse> {
    return this.impersonationService.stop(actor, extractReqMeta(req));
  }
}
