import { Inject, Injectable } from '@nestjs/common';
import { books, curriculumGrades, withRlsContext, type DbClient } from '@sakura/db';
import { asc, eq, sql } from 'drizzle-orm';
import type { ActorContext } from '../../../common/auth/actor-context';
import { DB_CLIENT } from '../../../common/database/database.module';
import type {
  CurriculumGradeEntity,
  CurriculumGradeRepository,
  UpdateCurriculumGradeRepoInput,
} from '../domain/curriculum.repositories';

const gradeWithStatsSelect = {
  id: curriculumGrades.id,
  code: curriculumGrades.code,
  name: curriculumGrades.name,
  schoolLevel: curriculumGrades.schoolLevel,
  gradeOrder: curriculumGrades.gradeOrder,
  coverColorName: curriculumGrades.coverColorName,
  coverColorHex: curriculumGrades.coverColorHex,
  targetBooksPerYear: curriculumGrades.targetBooksPerYear,
  hasOfficialCertificate: curriculumGrades.hasOfficialCertificate,
  minCouponsForCert: curriculumGrades.minCouponsForCert,
  minRegularBooksForCert: curriculumGrades.minRegularBooksForCert,
  minStarBooksForCert: curriculumGrades.minStarBooksForCert,
  createdAt: curriculumGrades.createdAt,
  booksCount: sql<number>`COUNT(${books.id})::int`,
  activeBooksCount: sql<number>`COUNT(${books.id}) FILTER (WHERE ${books.isActive} = TRUE)::int`,
  starBooksCount: sql<number>`COUNT(${books.id}) FILTER (WHERE ${books.isStarBook} = TRUE)::int`,
};

function mapGradeRow(row: CurriculumGradeEntity): CurriculumGradeEntity {
  return {
    ...row,
    gradeOrder: Number(row.gradeOrder),
    targetBooksPerYear: row.targetBooksPerYear === null ? null : Number(row.targetBooksPerYear),
    minCouponsForCert: Number(row.minCouponsForCert),
    minRegularBooksForCert: Number(row.minRegularBooksForCert),
    minStarBooksForCert: Number(row.minStarBooksForCert),
    ...(row.booksCount !== undefined ? { booksCount: Number(row.booksCount) } : {}),
    ...(row.activeBooksCount !== undefined
      ? { activeBooksCount: Number(row.activeBooksCount) }
      : {}),
    ...(row.starBooksCount !== undefined ? { starBooksCount: Number(row.starBooksCount) } : {}),
  };
}

@Injectable()
export class DrizzleCurriculumGradeRepository implements CurriculumGradeRepository {
  constructor(@Inject(DB_CLIENT) private readonly dbClient: DbClient) {}

  async findAll(actor: ActorContext): Promise<CurriculumGradeEntity[]> {
    return this.findAllWithStats(actor);
  }

  async findAllWithStats(actor: ActorContext): Promise<CurriculumGradeEntity[]> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const rows = await tx
        .select(gradeWithStatsSelect)
        .from(curriculumGrades)
        .leftJoin(books, eq(books.curriculumGradeId, curriculumGrades.id))
        .groupBy(curriculumGrades.id)
        .orderBy(asc(curriculumGrades.gradeOrder));
      return rows.map(mapGradeRow);
    });
  }

  async findById(actor: ActorContext, id: string): Promise<CurriculumGradeEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select()
        .from(curriculumGrades)
        .where(eq(curriculumGrades.id, id))
        .limit(1);
      return row ? mapGradeRow(row) : null;
    });
  }

  async findByIdWithStats(actor: ActorContext, id: string): Promise<CurriculumGradeEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select(gradeWithStatsSelect)
        .from(curriculumGrades)
        .leftJoin(books, eq(books.curriculumGradeId, curriculumGrades.id))
        .where(eq(curriculumGrades.id, id))
        .groupBy(curriculumGrades.id)
        .limit(1);
      return row ? mapGradeRow(row) : null;
    });
  }

  async findByCode(actor: ActorContext, code: string): Promise<CurriculumGradeEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select()
        .from(curriculumGrades)
        .where(eq(curriculumGrades.code, code))
        .limit(1);
      return row ? mapGradeRow(row) : null;
    });
  }

  async update(
    actor: ActorContext,
    id: string,
    input: UpdateCurriculumGradeRepoInput,
  ): Promise<CurriculumGradeEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const patch: Partial<typeof curriculumGrades.$inferInsert> = {};
      if (input.name !== undefined) patch.name = input.name;
      if (input.coverColorName !== undefined) patch.coverColorName = input.coverColorName;
      if (input.coverColorHex !== undefined) patch.coverColorHex = input.coverColorHex;
      if (input.targetBooksPerYear !== undefined) {
        patch.targetBooksPerYear = input.targetBooksPerYear;
      }
      if (input.hasOfficialCertificate !== undefined) {
        patch.hasOfficialCertificate = input.hasOfficialCertificate;
      }
      if (input.minCouponsForCert !== undefined) patch.minCouponsForCert = input.minCouponsForCert;
      if (input.minRegularBooksForCert !== undefined) {
        patch.minRegularBooksForCert = input.minRegularBooksForCert;
      }
      if (input.minStarBooksForCert !== undefined) {
        patch.minStarBooksForCert = input.minStarBooksForCert;
      }

      if (Object.keys(patch).length > 0) {
        const [updated] = await tx
          .update(curriculumGrades)
          .set(patch)
          .where(eq(curriculumGrades.id, id))
          .returning({ id: curriculumGrades.id });
        if (!updated) return null;
      }

      const [row] = await tx
        .select(gradeWithStatsSelect)
        .from(curriculumGrades)
        .leftJoin(books, eq(books.curriculumGradeId, curriculumGrades.id))
        .where(eq(curriculumGrades.id, id))
        .groupBy(curriculumGrades.id)
        .limit(1);
      return row ? mapGradeRow(row) : null;
    });
  }
}
