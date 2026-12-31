import { Inject, Injectable } from '@nestjs/common';
import { curriculumGrades, withRlsContext, type DbClient } from '@sakura/db';
import { asc, eq } from 'drizzle-orm';
import type { ActorContext } from '../../../common/auth/actor-context';
import { DB_CLIENT } from '../../../common/database/database.module';
import type {
  CurriculumGradeEntity,
  CurriculumGradeRepository,
} from '../domain/students.repositories';

@Injectable()
export class DrizzleCurriculumGradeRepository implements CurriculumGradeRepository {
  constructor(@Inject(DB_CLIENT) private readonly dbClient: DbClient) {}

  async findAll(actor: ActorContext): Promise<CurriculumGradeEntity[]> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      return tx
        .select()
        .from(curriculumGrades)
        .orderBy(asc(curriculumGrades.gradeOrder));
    });
  }

  async findById(actor: ActorContext, id: string): Promise<CurriculumGradeEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select()
        .from(curriculumGrades)
        .where(eq(curriculumGrades.id, id))
        .limit(1);
      return row ?? null;
    });
  }
}
