import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  createBranchSchema,
  listBranchesQuerySchema,
  updateBranchSchema,
  uuidParamSchema,
  type BranchWithCountsDto,
  type CreateBranchInput,
  type ListBranchesQuery,
  type UpdateBranchInput,
} from '@sakura/shared';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { Roles } from '../../../common/auth/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { StorageService } from '../../storage/application/storage.service';
import { BranchesService } from '../application/branches.service';
import type { BranchWithCountsEntity } from '../domain/repositories';
import { mapBranchToDto } from './organization.mappers';

@ApiTags('Branches')
@Controller('api/v1/branches')
export class BranchesController {
  constructor(
    @Inject(BranchesService) private readonly branchesService: BranchesService,
    @Inject(StorageService) private readonly storageService: StorageService,
  ) {}

  private async toDto(branch: BranchWithCountsEntity): Promise<BranchWithCountsDto> {
    const [logoSignedUrl, directorSignatureSignedUrl] = await Promise.all([
      this.storageService.resolveSignedUrlForKey(branch.logoUrl),
      this.storageService.resolveSignedUrlForKey(branch.directorSignatureUrl),
    ]);
    return mapBranchToDto(branch, { logoSignedUrl, directorSignatureSignedUrl });
  }

  @Get()
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER')
  @ApiOperation({ summary: 'Daftar cabang beserta jumlah staf & ruangan aktif' })
  async list(
    @Actor() actor: ActorContext,
    @Query(new ZodValidationPipe(listBranchesQuerySchema)) query: ListBranchesQuery,
  ): Promise<BranchWithCountsDto[]> {
    const branches = await this.branchesService.list(actor, query);
    return Promise.all(branches.map((branch) => this.toDto(branch)));
  }

  @Get(':id')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER')
  @ApiOperation({ summary: 'Detail cabang' })
  async getById(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
  ): Promise<BranchWithCountsDto> {
    const branch = await this.branchesService.getById(actor, params.id);
    return this.toDto(branch);
  }

  @Post()
  @Roles('SUPER_ADMIN', 'OWNER')
  @ApiOperation({ summary: 'Tambah cabang baru' })
  async create(
    @Actor() actor: ActorContext,
    @Body(new ZodValidationPipe(createBranchSchema)) body: CreateBranchInput,
  ): Promise<BranchWithCountsDto> {
    const branch = await this.branchesService.create(actor, body);
    return this.toDto(branch);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'OWNER')
  @ApiOperation({ summary: 'Perbarui profil, rekening, dan kebijakan cabang' })
  async update(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
    @Body(new ZodValidationPipe(updateBranchSchema)) body: UpdateBranchInput,
  ): Promise<BranchWithCountsDto> {
    const branch = await this.branchesService.update(actor, params.id, body);
    return this.toDto(branch);
  }
}
