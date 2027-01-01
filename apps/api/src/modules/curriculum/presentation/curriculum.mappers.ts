import type {
  BookDetailDto,
  BookDto,
  BookTopicDto,
  CurriculumGradeDto,
  CurriculumGradeWithStatsDto,
} from '@sakura/shared';
import type {
  BookDetailEntity,
  BookEntity,
  BookTopicEntity,
  CurriculumGradeEntity,
} from '../domain/curriculum.repositories';

export function mapCurriculumGradeToDto(entity: CurriculumGradeEntity): CurriculumGradeDto {
  return {
    id: entity.id,
    code: entity.code,
    name: entity.name,
    schoolLevel: entity.schoolLevel,
    gradeOrder: entity.gradeOrder,
    coverColorName: entity.coverColorName,
    coverColorHex: entity.coverColorHex,
    targetBooksPerYear: entity.targetBooksPerYear,
    hasOfficialCertificate: entity.hasOfficialCertificate,
    minCouponsForCert: entity.minCouponsForCert,
    minRegularBooksForCert: entity.minRegularBooksForCert,
    minStarBooksForCert: entity.minStarBooksForCert,
    createdAt: entity.createdAt.toISOString(),
    ...(entity.booksCount !== undefined ? { booksCount: entity.booksCount } : {}),
    ...(entity.activeBooksCount !== undefined ? { activeBooksCount: entity.activeBooksCount } : {}),
    ...(entity.starBooksCount !== undefined ? { starBooksCount: entity.starBooksCount } : {}),
  };
}

export function mapCurriculumGradeWithStatsToDto(
  entity: CurriculumGradeEntity,
): CurriculumGradeWithStatsDto {
  return {
    ...mapCurriculumGradeToDto(entity),
    booksCount: entity.booksCount ?? 0,
    activeBooksCount: entity.activeBooksCount ?? 0,
    starBooksCount: entity.starBooksCount ?? 0,
  };
}

export function mapBookTopicToDto(entity: BookTopicEntity): BookTopicDto {
  return {
    id: entity.id,
    bookId: entity.bookId,
    topicNumber: entity.topicNumber,
    title: entity.title,
    startPage: entity.startPage,
    endPage: entity.endPage,
    topicKind: entity.topicKind,
    isEhbSection: entity.isEhbSection,
    notes: entity.notes,
    createdAt: entity.createdAt.toISOString(),
  };
}

export function mapBookToDto(entity: BookEntity): BookDto {
  return {
    id: entity.id,
    curriculumGradeId: entity.curriculumGradeId,
    curriculumGradeCode: entity.curriculumGradeCode,
    curriculumGradeName: entity.curriculumGradeName,
    schoolLevel: entity.schoolLevel,
    curriculumGradeOrder: entity.curriculumGradeOrder,
    curriculumGradeColorHex: entity.curriculumGradeColorHex,
    bookLanguage: entity.bookLanguage,
    bookCode: entity.bookCode,
    subjectPrefix: entity.subjectPrefix,
    serialNumber: entity.serialNumber,
    title: entity.title,
    category: entity.category,
    isStarBook: entity.isStarBook,
    hasEhbTest: entity.hasEhbTest,
    totalPages: entity.totalPages,
    sequenceOrder: entity.sequenceOrder,
    notes: entity.notes,
    isActive: entity.isActive,
    topicsCount: entity.topicsCount,
    ehbTopicsCount: entity.ehbTopicsCount,
    createdAt: entity.createdAt.toISOString(),
    updatedAt: entity.updatedAt.toISOString(),
  };
}

export function mapBookToDetailDto(entity: BookDetailEntity): BookDetailDto {
  return {
    ...mapBookToDto(entity),
    topics: entity.topics.map(mapBookTopicToDto),
  };
}
