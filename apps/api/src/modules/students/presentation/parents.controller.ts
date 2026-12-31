import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  createParentSchema,
  listParentsQuerySchema,
  updateParentSchema,
  uuidParamSchema,
  type CreateParentInput,
  type ListParentsQuery,
  type PaginatedParentsResponse,
  type ParentDetailDto,
  type ParentMeResponse,
  type UpdateParentInput,
} from '@sakura/shared';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { Roles } from '../../../common/auth/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { ParentsService } from '../application/parents.service';

@ApiTags('Parents')
@Controller('api/v1/parents')
export class ParentsController {
  constructor(@Inject(ParentsService) private readonly parentsService: ParentsService) {}

  @Get()
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER')
  @ApiOperation({ summary: 'Daftar keluarga / orang tua murid (terisolasi RLS cabang)' })
  async list(
    @Actor() actor: ActorContext,
    @Query(new ZodValidationPipe(listParentsQuerySchema)) query: ListParentsQuery,
  ): Promise<PaginatedParentsResponse> {
    return this.parentsService.list(actor, query);
  }

  @Get('me')
  @Roles('PARENT')
  @ApiOperation({ summary: 'Profil keluarga & daftar anak (Sibling Switcher) milik wali login' })
  async getMe(@Actor() actor: ActorContext): Promise<ParentMeResponse> {
    return this.parentsService.getMe(actor);
  }

  @Get(':id')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER')
  @ApiOperation({ summary: 'Detail profil orang tua beserta daftar anak terdaftar' })
  async getById(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
  ): Promise<ParentDetailDto> {
    return this.parentsService.getById(actor, params.id);
  }

  @Post()
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Daftarkan orang tua baru (Eager User Creation: users + parents)' })
  async create(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(createParentSchema)) body: CreateParentInput,
  ): Promise<ParentDetailDto> {
    return this.parentsService.create(actor, body);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Perbarui profil orang tua & akun kontak (emailVerified otomatis)' })
  async update(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
    @Body(new ZodValidationPipe(updateParentSchema)) body: UpdateParentInput,
  ): Promise<ParentDetailDto> {
    return this.parentsService.update(actor, params.id, body);
  }
}
