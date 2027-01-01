import { Inject, Injectable } from '@nestjs/common';
import {
  normalizeBookCode,
  parseBookCodeParts,
  type BookDetailDto,
  type BulkDeleteBooksInput,
  type BulkDeleteBooksResponse,
  type CreateBookInput,
  type ListBooksQuery,
  type PaginatedBooksResponse,
  type UpdateBookInput,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import {
  assertValidBookForGrade,
  assertValidBookTopics,
  BookCodeAlreadyExistsError,
  BookInUseError,
  BookNotFoundError,
  CurriculumGradeNotFoundError,
} from '../domain/curriculum.policies';
import {
  BOOK_REPOSITORY,
  CURRICULUM_GRADE_REPOSITORY,
  type BookRepository,
  type CurriculumGradeRepository,
} from '../domain/curriculum.repositories';
import { mapBookToDetailDto, mapBookToDto } from '../presentation/curriculum.mappers';

@Injectable()
export class BooksService {
  constructor(
    @Inject(BOOK_REPOSITORY) private readonly bookRepo: BookRepository,
    @Inject(CURRICULUM_GRADE_REPOSITORY)
    private readonly gradeRepo: CurriculumGradeRepository,
  ) {}

  async list(actor: ActorContext, query: ListBooksQuery): Promise<PaginatedBooksResponse> {
    const { data, total } = await this.bookRepo.findMany(actor, query);
    return {
      data: data.map(mapBookToDto),
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / query.pageSize),
      },
    };
  }

  async getById(actor: ActorContext, id: string): Promise<BookDetailDto> {
    const book = await this.bookRepo.findById(actor, id);
    if (!book) {
      throw new BookNotFoundError(id);
    }
    return mapBookToDetailDto(book);
  }

  async create(actor: ActorContext, input: CreateBookInput): Promise<BookDetailDto> {
    const grade = await this.gradeRepo.findById(actor, input.curriculumGradeId);
    if (!grade) {
      throw new CurriculumGradeNotFoundError(input.curriculumGradeId);
    }

    assertValidBookForGrade({
      schoolLevel: grade.schoolLevel,
      category: input.category,
      isStarBook: input.isStarBook,
      hasEhbTest: input.hasEhbTest,
      totalPages: input.totalPages,
      sequenceOrder: input.sequenceOrder,
    });

    const normalizedCode = normalizeBookCode(input.bookCode);
    const existing = await this.bookRepo.findByNaturalKey(actor, {
      curriculumGradeId: grade.id,
      bookLanguage: input.bookLanguage,
      bookCode: normalizedCode,
    });
    if (existing) {
      throw new BookCodeAlreadyExistsError(normalizedCode, input.bookLanguage);
    }

    if (input.topics && input.topics.length > 0) {
      assertValidBookTopics(input.topics, input.totalPages);
    }

    const derived = parseBookCodeParts(normalizedCode);
    const created = await this.bookRepo.create(actor, {
      curriculumGradeId: grade.id,
      bookLanguage: input.bookLanguage,
      bookCode: normalizedCode,
      subjectPrefix: (input.subjectPrefix || derived.subjectPrefix).toUpperCase(),
      serialNumber: input.serialNumber !== undefined ? input.serialNumber : derived.serialNumber,
      title: input.title,
      category: input.category,
      isStarBook: input.isStarBook,
      hasEhbTest: input.hasEhbTest,
      totalPages: input.totalPages,
      sequenceOrder: input.sequenceOrder,
      notes: input.notes,
      isActive: input.isActive,
      topics: input.topics?.map((t) => ({
        topicNumber: t.topicNumber,
        title: t.title,
        startPage: t.startPage,
        endPage: t.endPage,
        topicKind: t.topicKind,
        isEhbSection: t.isEhbSection,
        notes: t.notes,
      })),
    });

    return mapBookToDetailDto(created);
  }

  async update(actor: ActorContext, id: string, input: UpdateBookInput): Promise<BookDetailDto> {
    const existing = await this.bookRepo.findById(actor, id);
    if (!existing) {
      throw new BookNotFoundError(id);
    }

    const targetGradeId = input.curriculumGradeId ?? existing.curriculumGradeId;
    const grade = await this.gradeRepo.findById(actor, targetGradeId);
    if (!grade) {
      throw new CurriculumGradeNotFoundError(targetGradeId);
    }

    const nextLanguage = input.bookLanguage ?? existing.bookLanguage;
    const nextCategory = input.category ?? existing.category;
    const nextIsStarBook =
      input.isStarBook !== undefined
        ? input.isStarBook
        : input.category !== undefined
          ? nextCategory === 'STAR_BOOK'
          : existing.isStarBook;
    const nextHasEhbTest = input.hasEhbTest ?? existing.hasEhbTest;
    const nextTotalPages = input.totalPages !== undefined ? input.totalPages : existing.totalPages;
    const nextSequenceOrder = input.sequenceOrder ?? existing.sequenceOrder;

    assertValidBookForGrade({
      schoolLevel: grade.schoolLevel,
      category: nextCategory,
      isStarBook: nextIsStarBook,
      hasEhbTest: nextHasEhbTest,
      totalPages: nextTotalPages,
      sequenceOrder: nextSequenceOrder,
    });

    const nextCode =
      input.bookCode !== undefined ? normalizeBookCode(input.bookCode) : existing.bookCode;
    let nextPrefix = input.subjectPrefix !== undefined ? input.subjectPrefix : existing.subjectPrefix;
    let nextSerial = input.serialNumber !== undefined ? input.serialNumber : existing.serialNumber;

    if (
      nextCode !== existing.bookCode ||
      nextLanguage !== existing.bookLanguage ||
      grade.id !== existing.curriculumGradeId
    ) {
      const dup = await this.bookRepo.findByNaturalKey(actor, {
        curriculumGradeId: grade.id,
        bookLanguage: nextLanguage,
        bookCode: nextCode,
      });
      if (dup && dup.id !== existing.id) {
        throw new BookCodeAlreadyExistsError(nextCode, nextLanguage);
      }
      if (input.bookCode !== undefined) {
        const derived = parseBookCodeParts(nextCode);
        if (input.subjectPrefix === undefined) nextPrefix = derived.subjectPrefix;
        if (input.serialNumber === undefined) nextSerial = derived.serialNumber;
      }
    }

    const updated = await this.bookRepo.update(actor, id, {
      ...(input.curriculumGradeId !== undefined ? { curriculumGradeId: grade.id } : {}),
      ...(input.bookLanguage !== undefined ? { bookLanguage: nextLanguage } : {}),
      ...(input.bookCode !== undefined ? { bookCode: nextCode } : {}),
      subjectPrefix: (nextPrefix ?? parseBookCodeParts(nextCode).subjectPrefix).toUpperCase(),
      serialNumber: nextSerial,
      ...(input.title !== undefined ? { title: input.title } : {}),
      category: nextCategory,
      isStarBook: nextIsStarBook,
      hasEhbTest: nextHasEhbTest,
      totalPages: nextTotalPages,
      sequenceOrder: nextSequenceOrder,
      ...(input.notes !== undefined ? { notes: input.notes } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    });

    if (!updated) {
      throw new BookNotFoundError(id);
    }

    return mapBookToDetailDto(updated);
  }

  async delete(actor: ActorContext, id: string): Promise<void> {
    const existing = await this.bookRepo.findById(actor, id);
    if (!existing) {
      throw new BookNotFoundError(id);
    }

    const refCount = await this.bookRepo.countStudentReferences(actor, id);
    if (refCount > 0) {
      throw new BookInUseError(existing.bookCode, refCount);
    }

    const deleted = await this.bookRepo.delete(actor, id);
    if (!deleted) {
      throw new BookNotFoundError(id);
    }
  }

  async bulkDelete(
    actor: ActorContext,
    input: BulkDeleteBooksInput,
  ): Promise<BulkDeleteBooksResponse> {
    const uniqueIds = Array.from(new Set(input.ids));
    const deletedIds: string[] = [];
    const blockedBooks: BulkDeleteBooksResponse['blockedBooks'] = [];
    const notFoundIds: string[] = [];

    for (const id of uniqueIds) {
      const existing = await this.bookRepo.findById(actor, id);
      if (!existing) {
        notFoundIds.push(id);
        continue;
      }

      const refCount = await this.bookRepo.countStudentReferences(actor, id);
      if (refCount > 0) {
        blockedBooks.push({
          id: existing.id,
          bookCode: existing.bookCode,
          bookLanguage: existing.bookLanguage,
          title: existing.title,
          refCount,
        });
        continue;
      }

      const deleted = await this.bookRepo.delete(actor, id);
      if (deleted) {
        deletedIds.push(id);
      } else {
        notFoundIds.push(id);
      }
    }

    return {
      deletedCount: deletedIds.length,
      deletedIds,
      blockedBooks,
      notFoundIds,
    };
  }
}
