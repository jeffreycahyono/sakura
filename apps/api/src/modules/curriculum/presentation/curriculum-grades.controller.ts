import { Body, Controller, Get, Inject, Param, Patch } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  updateCurriculumGradeSchema,
  uuidParamSchema,
  type CurriculumGradeWithStatsDto,
  type UpdateCurriculumGradeInput,
} from '@sakura/shared';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { Roles } from '../../../common/auth/roles.decorator';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { CurriculumGradesService } from '../application/curriculum-grades.service';

@ApiTags('Curriculum Grades')
@Controller('api/v1/curriculum/grades')
export class CurriculumGradesController {
  constructor(
    @Inject(CurriculumGradesService)
    private readonly gradesService: CurriculumGradesService,
  ) {}

  @Get()
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER', 'PARENT')
  @ApiOperation({ summary: 'Daftar 10 tingkat kurikulum resmi Sakamoto Pusat beserta jumlah buku' })
  async list(@Actor() actor: ActorContext): Promise<CurriculumGradeWithStatsDto[]> {
    return this.gradesService.list(actor);
  }

  @Get(':id')
  @Roles('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER')
  @ApiOperation({ summary: 'Detail tingkat kurikulum beserta statistik buku' })
  async getById(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
  ): Promise<CurriculumGradeWithStatsDto> {
    return this.gradesService.getById(actor, params.id);
  }

  @Patch(':id')
  @Roles('SUPER_ADMIN', 'OWNER')
  @ApiOperation({ summary: 'Perbarui konfigurasi tampilan & ambang sertifikat tingkat kurikulum' })
  async update(
    @Actor() actor: ActorContext,
    @Param(new ZodValidationPipe(uuidParamSchema)) params: { id: string },
    @Body(new ZodValidationPipe(updateCurriculumGradeSchema)) body: UpdateCurriculumGradeInput,
  ): Promise<CurriculumGradeWithStatsDto> {
    return this.gradesService.update(actor, params.id, body);
  }
}
