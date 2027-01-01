import { Inject, Injectable } from '@nestjs/common';
import {
  resolveTopicsForPageRange,
  type BookTopicDto,
  type BulkReplaceBookTopicsInput,
  type CreateBookTopicInput,
  type LookupBookTopicsQuery,
  type LookupBookTopicsResponse,
  type UpdateBookTopicInput,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import {
  assertValidBookTopics,
  BookNotFoundError,
  BookTopicNotFoundError,
  CurriculumDomainRuleError,
} from '../domain/curriculum.policies';
import {
  BOOK_REPOSITORY,
  BOOK_TOPIC_REPOSITORY,
  type BookRepository,
  type BookTopicRepository,
} from '../domain/curriculum.repositories';
import { mapBookTopicToDto } from '../presentation/curriculum.mappers';

@Injectable()
export class BookTopicsService {
  constructor(
    @Inject(BOOK_REPOSITORY) private readonly bookRepo: BookRepository,
    @Inject(BOOK_TOPIC_REPOSITORY) private readonly topicRepo: BookTopicRepository,
  ) {}

  async list(actor: ActorContext, bookId: string): Promise<BookTopicDto[]> {
    const book = await this.bookRepo.findById(actor, bookId);
    if (!book) {
      throw new BookNotFoundError(bookId);
    }
    return book.topics.map(mapBookTopicToDto);
  }

  async lookup(
    actor: ActorContext,
    bookId: string,
    query: LookupBookTopicsQuery,
  ): Promise<LookupBookTopicsResponse> {
    const book = await this.bookRepo.findById(actor, bookId);
    if (!book) {
      throw new BookNotFoundError(bookId);
    }

    const resolved = resolveTopicsForPageRange(book.topics, {
      pageStart: query.pageStart,
      pageEnd: query.pageEnd,
    });

    return {
      bookId: book.id,
      bookCode: book.bookCode,
      bookTitle: book.title,
      bookLanguage: book.bookLanguage,
      effectivePageStart: resolved.effectivePageStart,
      effectivePageEnd: resolved.effectivePageEnd,
      includesEhbSection: resolved.includesEhbSection,
      matchedTopics: resolved.matchedTopics,
    };
  }

  async create(
    actor: ActorContext,
    bookId: string,
    input: CreateBookTopicInput,
  ): Promise<BookTopicDto> {
    const book = await this.bookRepo.findById(actor, bookId);
    if (!book) {
      throw new BookNotFoundError(bookId);
    }

    assertValidBookTopics(
      [
        {
          topicNumber: input.topicNumber,
          startPage: input.startPage,
          endPage: input.endPage,
        },
      ],
      book.totalPages,
    );

    const created = await this.topicRepo.create(actor, bookId, {
      topicNumber: input.topicNumber,
      title: input.title,
      startPage: input.startPage,
      endPage: input.endPage,
      topicKind: input.topicKind,
      isEhbSection: input.isEhbSection,
      notes: input.notes,
    });

    return mapBookTopicToDto(created);
  }

  async update(
    actor: ActorContext,
    bookId: string,
    topicId: string,
    input: UpdateBookTopicInput,
  ): Promise<BookTopicDto> {
    const book = await this.bookRepo.findById(actor, bookId);
    if (!book) {
      throw new BookNotFoundError(bookId);
    }

    const existing = await this.topicRepo.findById(actor, bookId, topicId);
    if (!existing) {
      throw new BookTopicNotFoundError(topicId);
    }

    const nextTopicNumber = input.topicNumber ?? existing.topicNumber;
    const nextStartPage = input.startPage ?? existing.startPage;
    const nextEndPage = input.endPage !== undefined ? input.endPage : existing.endPage;
    const nextTopicKind = input.topicKind ?? existing.topicKind;
    const nextIsEhb =
      input.isEhbSection !== undefined
        ? input.isEhbSection
        : input.topicKind !== undefined
          ? nextTopicKind === 'EHB' || nextTopicKind === 'TES'
          : existing.isEhbSection;

    assertValidBookTopics(
      [{ topicNumber: nextTopicNumber, startPage: nextStartPage, endPage: nextEndPage }],
      book.totalPages,
    );

    const updated = await this.topicRepo.update(actor, bookId, topicId, {
      ...(input.topicNumber !== undefined ? { topicNumber: input.topicNumber } : {}),
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.startPage !== undefined ? { startPage: input.startPage } : {}),
      ...(input.endPage !== undefined ? { endPage: input.endPage } : {}),
      topicKind: nextTopicKind,
      isEhbSection: nextIsEhb,
      ...(input.notes !== undefined ? { notes: input.notes } : {}),
    });

    if (!updated) {
      throw new BookTopicNotFoundError(topicId);
    }

    return mapBookTopicToDto(updated);
  }

  async delete(actor: ActorContext, bookId: string, topicId: string): Promise<void> {
    const book = await this.bookRepo.findById(actor, bookId);
    if (!book) {
      throw new BookNotFoundError(bookId);
    }

    const deleted = await this.topicRepo.delete(actor, bookId, topicId);
    if (!deleted) {
      throw new BookTopicNotFoundError(topicId);
    }
  }

  async replaceAll(
    actor: ActorContext,
    bookId: string,
    input: BulkReplaceBookTopicsInput,
  ): Promise<BookTopicDto[]> {
    const book = await this.bookRepo.findById(actor, bookId);
    if (!book) {
      throw new BookNotFoundError(bookId);
    }

    if (input.topics.length > 0) {
      assertValidBookTopics(input.topics, book.totalPages);
    }

    const saved = await this.topicRepo.replaceAllForBook(
      actor,
      bookId,
      input.topics.map((t) => ({
        topicNumber: t.topicNumber,
        title: t.title,
        startPage: t.startPage,
        endPage: t.endPage,
        topicKind: t.topicKind,
        isEhbSection: t.isEhbSection,
        notes: t.notes,
      })),
    );

    if (!saved) {
      throw new CurriculumDomainRuleError('TOPIC_REPLACE_FAILED', 'Gagal memperbarui daftar isi.');
    }

    return saved.map(mapBookTopicToDto);
  }
}
