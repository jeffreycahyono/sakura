import { Controller, Get, Inject } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { CurriculumGradeDto } from '@sakura/shared';
import { Actor, type ActorContext } from '../../../common/auth/actor-context';
import { Roles } from '../../../common/auth/roles.decorator';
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
  @ApiOperation({ summary: 'Daftar 10 tingkat kurikulum resmi Sakamoto Pusat' })
  async list(@Actor() actor: ActorContext): Promise<CurriculumGradeDto[]> {
    return this.gradesService.list(actor);
  }
}
