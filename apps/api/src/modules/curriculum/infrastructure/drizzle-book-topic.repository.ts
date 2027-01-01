import { Inject, Injectable } from '@nestjs/common';
import { bookTopics, withRlsContext, type DbClient } from '@sakura/db';
import { and, asc, eq } from 'drizzle-orm';
import type { ActorContext } from '../../../common/auth/actor-context';
import { DB_CLIENT } from '../../../common/database/database.module';
import { TopicNumberConflictError } from '../domain/curriculum.policies';
import type {
  BookTopicEntity,
  BookTopicRepository,
  CreateBookTopicRepoInput,
  UpdateBookTopicRepoInput,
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

function mapTopicRow(row: BookTopicEntity): BookTopicEntity {
  return {
    ...row,
    topicNumber: Number(row.topicNumber),
    startPage: Number(row.startPage),
    endPage: row.endPage === null ? null : Number(row.endPage),
  };
}

@Injectable()
export class DrizzleBookTopicRepository implements BookTopicRepository {
  constructor(@Inject(DB_CLIENT) private readonly dbClient: DbClient) {}

  async findByBookId(actor: ActorContext, bookId: string): Promise<BookTopicEntity[]> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const rows = await tx
        .select()
        .from(bookTopics)
        .where(eq(bookTopics.bookId, bookId))
        .orderBy(asc(bookTopics.topicNumber));
      return rows.map(mapTopicRow);
    });
  }

  async findById(
    actor: ActorContext,
    bookId: string,
    topicId: string,
  ): Promise<BookTopicEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [row] = await tx
        .select()
        .from(bookTopics)
        .where(and(eq(bookTopics.id, topicId), eq(bookTopics.bookId, bookId)))
        .limit(1);
      return row ? mapTopicRow(row) : null;
    });
  }

  async create(
    actor: ActorContext,
    bookId: string,
    input: CreateBookTopicRepoInput,
  ): Promise<BookTopicEntity> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      try {
        const [inserted] = await tx
          .insert(bookTopics)
          .values({
            bookId,
            topicNumber: input.topicNumber,
            title: input.title,
            startPage: input.startPage,
            endPage: input.endPage,
            topicKind: input.topicKind,
            isEhbSection: input.isEhbSection,
            notes: input.notes,
          })
          .returning();
        return mapTopicRow(inserted!);
      } catch (err) {
        if (isPgUniqueViolation(err)) {
          throw new TopicNumberConflictError(input.topicNumber);
        }
        throw err;
      }
    });
  }

  async update(
    actor: ActorContext,
    bookId: string,
    topicId: string,
    input: UpdateBookTopicRepoInput,
  ): Promise<BookTopicEntity | null> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const patch: Partial<typeof bookTopics.$inferInsert> = {};
      if (input.topicNumber !== undefined) patch.topicNumber = input.topicNumber;
      if (input.title !== undefined) patch.title = input.title;
      if (input.startPage !== undefined) patch.startPage = input.startPage;
      if (input.endPage !== undefined) patch.endPage = input.endPage;
      if (input.topicKind !== undefined) patch.topicKind = input.topicKind;
      if (input.isEhbSection !== undefined) patch.isEhbSection = input.isEhbSection;
      if (input.notes !== undefined) patch.notes = input.notes;

      if (Object.keys(patch).length === 0) {
        const [existing] = await tx
          .select()
          .from(bookTopics)
          .where(and(eq(bookTopics.id, topicId), eq(bookTopics.bookId, bookId)))
          .limit(1);
        return existing ? mapTopicRow(existing) : null;
      }

      try {
        const [updated] = await tx
          .update(bookTopics)
          .set(patch)
          .where(and(eq(bookTopics.id, topicId), eq(bookTopics.bookId, bookId)))
          .returning();
        return updated ? mapTopicRow(updated) : null;
      } catch (err) {
        if (isPgUniqueViolation(err)) {
          throw new TopicNumberConflictError(input.topicNumber ?? 0);
        }
        throw err;
      }
    });
  }

  async delete(actor: ActorContext, bookId: string, topicId: string): Promise<boolean> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      const [deleted] = await tx
        .delete(bookTopics)
        .where(and(eq(bookTopics.id, topicId), eq(bookTopics.bookId, bookId)))
        .returning({ id: bookTopics.id });
      return Boolean(deleted);
    });
  }

  async replaceAllForBook(
    actor: ActorContext,
    bookId: string,
    topics: CreateBookTopicRepoInput[],
  ): Promise<BookTopicEntity[]> {
    return withRlsContext(this.dbClient.db, actor, async (tx) => {
      await tx.delete(bookTopics).where(eq(bookTopics.bookId, bookId));
      if (topics.length === 0) {
        return [];
      }
      const inserted = await tx
        .insert(bookTopics)
        .values(
          topics.map((t) => ({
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
        .returning();
      return inserted.map(mapTopicRow).sort((a, b) => a.topicNumber - b.topicNumber);
    });
  }
}
