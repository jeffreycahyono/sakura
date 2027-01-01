import {
  validateBookRules,
  validateBookTopicsList,
  type BookCategory,
  type BookLanguage,
  type SchoolLevel,
  type TopicValidationInput,
} from '@sakura/shared';
import {
  ConflictDomainError,
  NotFoundDomainError,
  ValidationDomainError,
} from '../../../common/errors/domain.error';

export class CurriculumGradeNotFoundError extends NotFoundDomainError {
  constructor(gradeId: string) {
    super('CURRICULUM_GRADE_NOT_FOUND', `Tingkat kurikulum '${gradeId}' tidak ditemukan.`);
  }
}

export class BookNotFoundError extends NotFoundDomainError {
  constructor(bookId: string) {
    super('BOOK_NOT_FOUND', `Buku kurikulum dengan ID '${bookId}' tidak ditemukan.`);
  }
}

export class BookInactiveError extends ValidationDomainError {
  constructor(bookCode: string) {
    super(
      'BOOK_INACTIVE',
      `Buku '${bookCode}' sedang nonaktif dan tidak dapat dipilih sebagai buku mulai.`,
    );
  }
}

export class BookCodeAlreadyExistsError extends ConflictDomainError {
  constructor(bookCode: string, bookLanguage?: BookLanguage) {
    super(
      'BOOK_CODE_EXISTS',
      bookLanguage
        ? `Buku '${bookCode}' (${bookLanguage}) sudah terdaftar pada tingkat tersebut.`
        : `Kode buku '${bookCode}' sudah terdaftar pada tingkat dan bahasa tersebut.`,
    );
  }
}

export class BookInUseError extends ConflictDomainError {
  constructor(bookCode: string, refCount: number) {
    super(
      'BOOK_IN_USE',
      `Buku '${bookCode}' tidak dapat dihapus karena masih digunakan oleh ${refCount} data siswa. Nonaktifkan buku (isActive = false) sebagai gantinya.`,
    );
  }
}

export class BookTopicNotFoundError extends NotFoundDomainError {
  constructor(topicId: string) {
    super('BOOK_TOPIC_NOT_FOUND', `Submateri dengan ID '${topicId}' tidak ditemukan.`);
  }
}

export class TopicNumberConflictError extends ConflictDomainError {
  constructor(topicNumber: number) {
    super(
      'TOPIC_NUMBER_EXISTS',
      `Nomor urut submateri ${topicNumber} sudah digunakan pada buku ini.`,
    );
  }
}

export class CurriculumDomainRuleError extends ValidationDomainError {
  constructor(code: string, message: string) {
    super(code, message);
  }
}

export function assertValidBookForGrade(input: {
  schoolLevel: SchoolLevel;
  category: BookCategory;
  isStarBook: boolean;
  hasEhbTest: boolean;
  totalPages: number | null;
  sequenceOrder: number;
}): void {
  const result = validateBookRules(input);
  if (!result.ok) {
    throw new CurriculumDomainRuleError(result.code, result.message);
  }
}

export function assertValidBookTopics(
  topics: readonly TopicValidationInput[],
  totalPages?: number | null,
): string[] {
  const result = validateBookTopicsList(topics, totalPages);
  if (!result.ok) {
    throw new CurriculumDomainRuleError(result.code, result.message);
  }
  return result.warnings;
}
