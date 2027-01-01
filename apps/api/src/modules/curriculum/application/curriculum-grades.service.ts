import { Inject, Injectable } from '@nestjs/common';
import type {
  CurriculumGradeWithStatsDto,
  UpdateCurriculumGradeInput,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import { CurriculumGradeNotFoundError } from '../domain/curriculum.policies';
import {
  CURRICULUM_GRADE_REPOSITORY,
  type CurriculumGradeRepository,
} from '../domain/curriculum.repositories';
import { mapCurriculumGradeWithStatsToDto } from '../presentation/curriculum.mappers';

@Injectable()
export class CurriculumGradesService {
  constructor(
    @Inject(CURRICULUM_GRADE_REPOSITORY)
    private readonly gradeRepo: CurriculumGradeRepository,
  ) {}

  async list(actor: ActorContext): Promise<CurriculumGradeWithStatsDto[]> {
    const grades = await this.gradeRepo.findAllWithStats(actor);
    return grades.map(mapCurriculumGradeWithStatsToDto);
  }

  async getById(actor: ActorContext, id: string): Promise<CurriculumGradeWithStatsDto> {
    const grade = await this.gradeRepo.findByIdWithStats(actor, id);
    if (!grade) {
      throw new CurriculumGradeNotFoundError(id);
    }
    return mapCurriculumGradeWithStatsToDto(grade);
  }

  async update(
    actor: ActorContext,
    id: string,
    input: UpdateCurriculumGradeInput,
  ): Promise<CurriculumGradeWithStatsDto> {
    const existing = await this.gradeRepo.findById(actor, id);
    if (!existing) {
      throw new CurriculumGradeNotFoundError(id);
    }
    const updated = await this.gradeRepo.update(actor, id, input);
    if (!updated) {
      throw new CurriculumGradeNotFoundError(id);
    }
    return mapCurriculumGradeWithStatsToDto(updated);
  }
}
