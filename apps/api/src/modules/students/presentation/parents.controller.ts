import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  createParentMemberSchema,
  createParentSchema,
  listParentsQuerySchema,
  parentMemberParamsSchema,
  updateParentMemberSchema,
  updateParentSchema,
  uuidParamSchema,
  type CreateParentInput,
  type CreateParentMemberInput,
  type ListParentsQuery,
  type PaginatedParentsResponse,
  type ParentDetailDto,
  type ParentMemberParams,
  type ParentMeResponse,
  type RemoveParentMemberResponse,
  type UpdateParentInput,
  type UpdateParentMemberInput,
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
  @ApiOperation({ summary: 'Daftar keluarga / orang tua murid (mendukung multi-login wali)' })
  async list(
    @Actor() actor: ActorContext,
    @Query(new ZodValidationPipe(listParentsQuerySchema)) query: ListParentsQuery,
  ): Promise<PaginatedParentsResponse> {
    return this.parentsService.list(actor, query);
  }

  @Get('me')
  @Roles('PARENT')
  @ApiOperation({ summary: 'Profil keluarga, wali pendamping & daftar anak milik wali login' })
  async getMe(@Actor() actor: ActorContext): Promise<ParentMeResponse> {
    return this.parentsService.getMe(actor);
  }

  @Get(':id')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER')
  @ApiOperation({ summary: 'Detail profil keluarga beserta seluruh akun login wali & anak' })
  async getById(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
  ): Promise<ParentDetailDto> {
    return this.parentsService.getById(actor, params.id);
  }

  @Post()
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Daftarkan keluarga baru + 1..5 akun login wali (Eager User Creation)' })
  async create(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(createParentSchema)) body: CreateParentInput,
  ): Promise<ParentDetailDto> {
    return this.parentsService.create(actor, body);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Perbarui informasi tingkat keluarga (label, kontak cadangan, alamat)' })
  async update(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
    @Body(new ZodValidationPipe(updateParentSchema)) body: UpdateParentInput,
  ): Promise<ParentDetailDto> {
    return this.parentsService.update(actor, params.id, body);
  }

  @Post(':id/members')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Tambah akun login orang tua/wali baru (mis. Ayah/Ibu) ke keluarga' })
  async addMember(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
    @Body(new ZodValidationPipe(createParentMemberSchema)) body: CreateParentMemberInput,
  ): Promise<ParentDetailDto> {
    return this.parentsService.addMember(actor, params.id, body);
  }

  @Patch(':id/members/:memberId')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @ApiOperation({ summary: 'Perbarui akun login wali (kontak, hubungan, notifikasi, kontak utama)' })
  async updateMember(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(parentMemberParamsSchema)) params: ParentMemberParams,
    @Body(new ZodValidationPipe(updateParentMemberSchema)) body: UpdateParentMemberInput,
  ): Promise<ParentDetailDto> {
    return this.parentsService.updateMember(actor, params.id, params.memberId, body);
  }

  @Delete(':id/members/:memberId')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Hapus akun wali dari keluarga (otomatis promosikan kontak utama bila diperlukan)',
  })
  async removeMember(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(parentMemberParamsSchema)) params: ParentMemberParams,
  ): Promise<RemoveParentMemberResponse> {
    return this.parentsService.removeMember(actor, params.id, params.memberId);
  }
}
