import { Inject, Injectable } from '@nestjs/common';
import type { CurriculumGradeDto } from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import {
  CURRICULUM_GRADE_REPOSITORY,
  type CurriculumGradeRepository,
} from '../domain/students.repositories';
import { mapCurriculumGradeToDto } from '../presentation/students.mappers';

@Injectable()
export class CurriculumGradesService {
  constructor(
    @Inject(CURRICULUM_GRADE_REPOSITORY)
    private readonly gradeRepo: CurriculumGradeRepository,
  ) {}

  async list(actor: ActorContext): Promise<CurriculumGradeDto[]> {
    const grades = await this.gradeRepo.findAll(actor);
    return grades.map(mapCurriculumGradeToDto);
  }
}
