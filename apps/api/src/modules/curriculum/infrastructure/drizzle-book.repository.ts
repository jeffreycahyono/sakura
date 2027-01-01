import { Inject, Injectable } from '@nestjs/common';
import {
  books,
  bookTopics,
  curriculumGrades,
  students,
  withRlsContext,
  type DbClient,
  type SakuraTx,
} from '@sakura/db';
import type { ListBooksQuery } from '@sakura/shared';
import { and, asc, eq, ilike, inArray, or, sql, type SQL } from 'drizzle-orm';
import type { ActorContext } from '../../../common/auth/actor-context';
import { DB_CLIENT } from '../../../common/database/database.module';
import { BookCodeAlreadyExistsError } from '../domain/curriculum.policies';
import type {
  BookDetailEntity,
  BookEntity,
  BookNaturalKey,
  BookRepository,
  BookTopicEntity,
  CreateBookRepoInput,
  PaginatedBooksRepoResult,
  UpdateBookRepoInput,
  UpsertBookFromCatalogInput,
} from '../domain/curriculum.repositories';

function isPgUniqueViolation(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const candidate = err as { code?: string; cause?: unknown };
  if (candidate.code === '23505') return true;
  if (candidate.cause && typeof candidate.cause === 'object') {
    return (candidate.cause as { code?: string }).code === '23505';
  }
  return false;
}

const bookSelectFields = {
  id: books.id,
  curriculumGradeId: books.curriculumGradeId,
  curriculumGradeCode: curriculumGrades.code,
  curriculumGradeName: curriculumGrades.name,
  schoolLevel: curriculumGrades.schoolLevel,
  curriculumGradeOrder: curriculumGrades.gradeOrder,
  curriculumGradeColorHex: curriculumGrades.coverColorHex,
  bookLanguage: books.bookLanguage,
  bookCode: books.bookCode,
  subjectPrefix: books.subjectPrefix,
  serialNumber: books.serialNumber,
  title: books.title,
  category: books.category,
  isStarBook: books.isStarBook,
  hasEhbTest: books.hasEhbTest,
  totalPages: books.totalPages,
  sequenceOrder: books.sequenceOrder,
  notes: books.notes,
  isActive: books.isActive,
  topicsCount: sql<number>`(
    SELECT COUNT(*)::int FROM book_topics bt WHERE bt.book_id = ${books.id}
  )`,
  ehbTopicsCount: sql<number>`(
    SELECT COUNT(*)::int FROM book_topics bt
    WHERE bt.book_id = ${books.id} AND bt.is_ehb_section = TRUE
  )`,
  createdAt: books.createdAt,
  updatedAt: books.updatedAt,
};

function mapBookRow(row: BookEntity): BookEntity {
  return {
    ...row,
    curriculumGradeOrder: Number(row.curriculumGradeOrder),
    serialNumber: row.serialNumber === null ? null : Number(row.serialNumber),
    totalPages: row.totalPages === null ? null : Number(row.totalPages),
    sequenceOrder: Number(row.sequenceOrder),
    topicsCount: Number(row.topicsCount),
    ehbTopicsCount: Number(row.ehbTopicsCount),
  };
}

function mapTopicRow(row: BookTopicEntity): BookTopicEntity {
  return {
    ...row,
    topicNumber: Number(row.topicNumber),
    startPage: Number(row.startPage),
    endPage: row.endPage === null ? null : Number(row.endPage),
  };
}

async function loadBookDetailInTx(tx: SakuraTx, id: string): Promise<BookDetailEntity | null> {
  const [book] = await tx
    .select(bookSelectFields)
    .from(books)
    .innerJoin(curriculumGrades, eq(books.curriculumGradeId, curriculumGrades.id))
    .where(eq(books.id, id))
    .limit(1);

  if (!book) return null;

  const topics = await tx
    .select()
    .from(bookTopics)
    .where(eq(bookTopics.bookId, id))
    .orderBy(asc(bookTopics.topicNumber));

  return {
    ...mapBookRow(book),
    topics: topics.map(mapTopicRow),
  };
}

@Injectable()
export class DrizzleBookRepository implements BookRepository {
  constructor(@Inject(DB_CLIENT) private readonly dbClient: DbClient) {}

  async findMany(
    actor: ActorContext,
    query: ListBooksQuery,
  ): Promise<PaginatedBooksRepoResult> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const conditions: SQL[] = [];

      if (query.curriculumGradeId) {
        conditions.push(eq(books.curriculumGradeId, query.curriculumGradeId));
      }
      if (query.schoolLevel) {
        conditions.push(eq(curriculumGrades.schoolLevel, query.schoolLevel));
      }
      if (query.bookLanguage) {
        conditions.push(eq(books.bookLanguage, query.bookLanguage));
      }
      if (query.category) {
        conditions.push(eq(books.category, query.category));
      }
      if (query.subjectPrefix) {
        conditions.push(eq(books.subjectPrefix, query.subjectPrefix.toUpperCase()));
      }
      if (query.isStarBook !== undefined) {
        conditions.push(eq(books.isStarBook, query.isStarBook));
      }
      if (query.hasEhbTest !== undefined) {
        conditions.push(eq(books.hasEhbTest, query.hasEhbTest));
      }
      if (query.isActive !== undefined) {
        conditions.push(eq(books.isActive, query.isActive));
      }
      if (query.search && query.search.trim().length > 0) {
        const pattern = `%${query.search.trim()}%`;
        conditions.push(
          or(
            ilike(books.bookCode, pattern),
            ilike(books.title, pattern),
            ilike(books.subjectPrefix, pattern),
          )!,
        );
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
      const offset = (query.page - 1) * query.pageSize;

      const [countRow] = await tx
        .select({ total: sql<number>`COUNT(*)::int` })
        .from(books)
        .innerJoin(curriculumGrades, eq(books.curriculumGradeId, curriculumGrades.id))
        .where(whereClause);

      const rows = await tx
        .select(bookSelectFields)
        .from(books)
        .innerJoin(curriculumGrades, eq(books.curriculumGradeId, curriculumGrades.id))
        .where(whereClause)
        .orderBy(
          asc(curriculumGrades.gradeOrder),
          asc(books.bookLanguage),
          asc(books.sequenceOrder),
          asc(books.bookCode),
        )
        .limit(query.pageSize)
        .offset(offset);

      return {
        data: rows.map(mapBookRow),
        total: Number(countRow?.total ?? 0),
      };
    });
  }

  async findById(actor: ActorContext, id: string): Promise<BookDetailEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => loadBookDetailInTx(tx, id));
  }

  async findByNaturalKey(actor: ActorContext, key: BookNaturalKey): Promise<BookEntity | null> {
    const normalized = key.bookCode.trim().toUpperCase();
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select(bookSelectFields)
        .from(books)
        .innerJoin(curriculumGrades, eq(books.curriculumGradeId, curriculumGrades.id))
        .where(
          and(
            eq(books.curriculumGradeId, key.curriculumGradeId),
            eq(books.bookLanguage, key.bookLanguage),
            sql`UPPER(${books.bookCode}) = ${normalized}`,
          ),
        )
        .limit(1);
      return row ? mapBookRow(row) : null;
    });
  }

  async findByCodes(actor: ActorContext, codes: string[]): Promise<BookEntity[]> {
    if (codes.length === 0) return [];
    const normalized = Array.from(new Set(codes.map((c) => c.trim().toUpperCase())));
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const rows = await tx
        .select(bookSelectFields)
        .from(books)
        .innerJoin(curriculumGrades, eq(books.curriculumGradeId, curriculumGrades.id))
        .where(inArray(books.bookCode, normalized));
      return rows.map(mapBookRow);
    });
  }

  async create(actor: ActorContext, input: CreateBookRepoInput): Promise<BookDetailEntity> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      let insertedId: string;
      try {
        const [inserted] = await tx
          .insert(books)
          .values({
            curriculumGradeId: input.curriculumGradeId,
            bookLanguage: input.bookLanguage,
            bookCode: input.bookCode,
            subjectPrefix: input.subjectPrefix,
            serialNumber: input.serialNumber,
            title: input.title,
            category: input.category,
            isStarBook: input.isStarBook,
            hasEhbTest: input.hasEhbTest,
            totalPages: input.totalPages,
            sequenceOrder: input.sequenceOrder,
            notes: input.notes,
            isActive: input.isActive,
          })
          .returning({ id: books.id });
        insertedId = inserted!.id;
      } catch (err) {
        if (isPgUniqueViolation(err)) {
          throw new BookCodeAlreadyExistsError(input.bookCode, input.bookLanguage);
        }
        throw err;
      }

      if (input.topics && input.topics.length > 0) {
        await tx.insert(bookTopics).values(
          input.topics.map((t) => ({
            bookId: insertedId,
            topicNumber: t.topicNumber,
            title: t.title,
            startPage: t.startPage,
            endPage: t.endPage,
            topicKind: t.topicKind,
            isEhbSection: t.isEhbSection,
            notes: t.notes,
          })),
        );
      }

      const detail = await loadBookDetailInTx(tx, insertedId);
      return detail!;
    });
  }

  async update(
    actor: ActorContext,
    id: string,
    input: UpdateBookRepoInput,
  ): Promise<BookDetailEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const patch: Partial<typeof books.$inferInsert> = {};
      if (input.curriculumGradeId !== undefined) patch.curriculumGradeId = input.curriculumGradeId;
      if (input.bookLanguage !== undefined) patch.bookLanguage = input.bookLanguage;
      if (input.bookCode !== undefined) patch.bookCode = input.bookCode;
      if (input.subjectPrefix !== undefined) patch.subjectPrefix = input.subjectPrefix;
      if (input.serialNumber !== undefined) patch.serialNumber = input.serialNumber;
      if (input.title !== undefined) patch.title = input.title;
      if (input.category !== undefined) patch.category = input.category;
      if (input.isStarBook !== undefined) patch.isStarBook = input.isStarBook;
      if (input.hasEhbTest !== undefined) patch.hasEhbTest = input.hasEhbTest;
      if (input.totalPages !== undefined) patch.totalPages = input.totalPages;
      if (input.sequenceOrder !== undefined) patch.sequenceOrder = input.sequenceOrder;
      if (input.notes !== undefined) patch.notes = input.notes;
      if (input.isActive !== undefined) patch.isActive = input.isActive;

      if (Object.keys(patch).length > 0) {
        try {
          const [updated] = await tx
            .update(books)
            .set(patch)
            .where(eq(books.id, id))
            .returning({ id: books.id });
          if (!updated) return null;
        } catch (err) {
          if (isPgUniqueViolation(err)) {
            throw new BookCodeAlreadyExistsError(input.bookCode ?? '', input.bookLanguage);
          }
          throw err;
        }
      }

      return loadBookDetailInTx(tx, id);
    });
  }

  async countStudentReferences(actor: ActorContext, id: string): Promise<number> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select({ count: sql<number>`COUNT(*)::int` })
        .from(students)
        .where(eq(students.startingBookId, id));
      return Number(row?.count ?? 0);
    });
  }

  async delete(actor: ActorContext, id: string): Promise<boolean> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [deleted] = await tx
        .delete(books)
        .where(eq(books.id, id))
        .returning({ id: books.id });
      return Boolean(deleted);
    });
  }

  async upsertBatchFromCatalog(
    actor: ActorContext,
    items: UpsertBookFromCatalogInput[],
    options: { replaceExistingTopics: boolean },
  ): Promise<{ booksCreated: number; booksUpdated: number; topicsWritten: number }> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      let booksCreated = 0;
      let booksUpdated = 0;
      let topicsWritten = 0;

      for (const item of items) {
        const [existing] = await tx
          .select({ id: books.id })
          .from(books)
          .where(
            and(
              eq(books.curriculumGradeId, item.curriculumGradeId),
              eq(books.bookLanguage, item.bookLanguage),
              sql`UPPER(${books.bookCode}) = ${item.bookCode}`,
            ),
          )
          .limit(1);

        let bookId: string;
        if (existing) {
          bookId = existing.id;
          await tx
            .update(books)
            .set({
              subjectPrefix: item.subjectPrefix,
              serialNumber: item.serialNumber,
              title: item.title,
              category: item.category,
              isStarBook: item.isStarBook,
              hasEhbTest: item.hasEhbTest,
              totalPages: item.totalPages,
              sequenceOrder: item.sequenceOrder,
              notes: item.notes,
              isActive: true,
            })
            .where(eq(books.id, bookId));
          booksUpdated += 1;
        } else {
          const [inserted] = await tx
            .insert(books)
            .values({
              curriculumGradeId: item.curriculumGradeId,
              bookLanguage: item.bookLanguage,
              bookCode: item.bookCode,
              subjectPrefix: item.subjectPrefix,
              serialNumber: item.serialNumber,
              title: item.title,
              category: item.category,
              isStarBook: item.isStarBook,
              hasEhbTest: item.hasEhbTest,
              totalPages: item.totalPages,
              sequenceOrder: item.sequenceOrder,
              notes: item.notes,
              isActive: true,
            })
            .returning({ id: books.id });
          bookId = inserted!.id;
          booksCreated += 1;
        }

        if (item.topics.length > 0 || (existing && options.replaceExistingTopics)) {
          if (existing && options.replaceExistingTopics) {
            await tx.delete(bookTopics).where(eq(bookTopics.bookId, bookId));
          }
          if (item.topics.length > 0) {
            await tx
              .insert(bookTopics)
              .values(
                item.topics.map((t) => ({
                  bookId,
                  topicNumber: t.topicNumber,
                  title: t.title,
                  startPage: t.startPage,
                  endPage: t.endPage,
                  topicKind: t.topicKind,
                  isEhbSection: t.isEhbSection,
                  notes: t.notes,
                })),
              )
              .onConflictDoNothing({ target: [bookTopics.bookId, bookTopics.topicNumber] });
            topicsWritten += item.topics.length;
          }
        }
      }

      return { booksCreated, booksUpdated, topicsWritten };
    });
  }
}
