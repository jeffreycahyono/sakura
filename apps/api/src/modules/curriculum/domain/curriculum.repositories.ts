import type {
  BookCategory,
  BookLanguage,
  BookTopicKind,
  ListBooksQuery,
  SchoolLevel,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';

export const CURRICULUM_GRADE_REPOSITORY = Symbol('CURRICULUM_GRADE_REPOSITORY');
export const BOOK_REPOSITORY = Symbol('BOOK_REPOSITORY');
export const BOOK_TOPIC_REPOSITORY = Symbol('BOOK_TOPIC_REPOSITORY');
export const CURRICULUM_GOOGLE_SHEETS_CLIENT = Symbol('CURRICULUM_GOOGLE_SHEETS_CLIENT');

export interface CurriculumGradeEntity {
  id: string;
  code: string;
  name: string;
  schoolLevel: SchoolLevel;
  gradeOrder: number;
  coverColorName: string | null;
  coverColorHex: string | null;
  targetBooksPerYear: number | null;
  hasOfficialCertificate: boolean;
  minCouponsForCert: number;
  minRegularBooksForCert: number;
  minStarBooksForCert: number;
  createdAt: Date;
  booksCount?: number;
  activeBooksCount?: number;
  starBooksCount?: number;
}

export interface UpdateCurriculumGradeRepoInput {
  name?: string;
  coverColorName?: string | null;
  coverColorHex?: string | null;
  targetBooksPerYear?: number | null;
  hasOfficialCertificate?: boolean;
  minCouponsForCert?: number;
  minRegularBooksForCert?: number;
  minStarBooksForCert?: number;
}

export interface BookTopicEntity {
  id: string;
  bookId: string;
  topicNumber: number;
  title: string;
  startPage: number;
  endPage: number | null;
  topicKind: BookTopicKind;
  isEhbSection: boolean;
  notes: string | null;
  createdAt: Date;
}

export interface BookEntity {
  id: string;
  curriculumGradeId: string;
  curriculumGradeCode: string;
  curriculumGradeName: string;
  schoolLevel: SchoolLevel;
  curriculumGradeOrder: number;
  curriculumGradeColorHex: string | null;
  bookLanguage: BookLanguage;
  bookCode: string;
  subjectPrefix: string;
  serialNumber: number | null;
  title: string;
  category: BookCategory;
  isStarBook: boolean;
  hasEhbTest: boolean;
  totalPages: number | null;
  sequenceOrder: number;
  notes: string | null;
  isActive: boolean;
  topicsCount: number;
  ehbTopicsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface BookDetailEntity extends BookEntity {
  topics: BookTopicEntity[];
}

export interface CreateBookTopicRepoInput {
  topicNumber: number;
  title: string;
  startPage: number;
  endPage: number | null;
  topicKind: BookTopicKind;
  isEhbSection: boolean;
  notes: string | null;
}

export interface UpdateBookTopicRepoInput {
  topicNumber?: number;
  title?: string;
  startPage?: number;
  endPage?: number | null;
  topicKind?: BookTopicKind;
  isEhbSection?: boolean;
  notes?: string | null;
}

export interface CreateBookRepoInput {
  curriculumGradeId: string;
  bookLanguage: BookLanguage;
  bookCode: string;
  subjectPrefix: string;
  serialNumber: number | null;
  title: string;
  category: BookCategory;
  isStarBook: boolean;
  hasEhbTest: boolean;
  totalPages: number | null;
  sequenceOrder: number;
  notes: string | null;
  isActive: boolean;
  topics?: CreateBookTopicRepoInput[];
}

export interface UpdateBookRepoInput {
  curriculumGradeId?: string;
  bookLanguage?: BookLanguage;
  bookCode?: string;
  subjectPrefix?: string;
  serialNumber?: number | null;
  title?: string;
  category?: BookCategory;
  isStarBook?: boolean;
  hasEhbTest?: boolean;
  totalPages?: number | null;
  sequenceOrder?: number;
  notes?: string | null;
  isActive?: boolean;
}

export interface BookNaturalKey {
  curriculumGradeId: string;
  bookLanguage: BookLanguage;
  bookCode: string;
}

export interface UpsertBookFromCatalogInput {
  curriculumGradeId: string;
  bookLanguage: BookLanguage;
  bookCode: string;
  subjectPrefix: string;
  serialNumber: number | null;
  title: string;
  category: BookCategory;
  isStarBook: boolean;
  hasEhbTest: boolean;
  totalPages: number | null;
  sequenceOrder: number;
  notes: string | null;
  topics: CreateBookTopicRepoInput[];
}

export interface PaginatedBooksRepoResult {
  data: BookEntity[];
  total: number;
}

export interface CurriculumGradeRepository {
  findAll(actor: ActorContext): Promise<CurriculumGradeEntity[]>;
  findAllWithStats(actor: ActorContext): Promise<CurriculumGradeEntity[]>;
  findById(actor: ActorContext, id: string): Promise<CurriculumGradeEntity | null>;
  findByIdWithStats(actor: ActorContext, id: string): Promise<CurriculumGradeEntity | null>;
  findByCode(actor: ActorContext, code: string): Promise<CurriculumGradeEntity | null>;
  update(
    actor: ActorContext,
    id: string,
    input: UpdateCurriculumGradeRepoInput,
  ): Promise<CurriculumGradeEntity | null>;
}

export interface BookRepository {
  findMany(actor: ActorContext, query: ListBooksQuery): Promise<PaginatedBooksRepoResult>;
  findById(actor: ActorContext, id: string): Promise<BookDetailEntity | null>;
  findByNaturalKey(actor: ActorContext, key: BookNaturalKey): Promise<BookEntity | null>;
  findByCodes(actor: ActorContext, codes: string[]): Promise<BookEntity[]>;
  create(actor: ActorContext, input: CreateBookRepoInput): Promise<BookDetailEntity>;
  update(
    actor: ActorContext,
    id: string,
    input: UpdateBookRepoInput,
  ): Promise<BookDetailEntity | null>;
  countStudentReferences(actor: ActorContext, id: string): Promise<number>;
  delete(actor: ActorContext, id: string): Promise<boolean>;
  upsertBatchFromCatalog(
    actor: ActorContext,
    items: UpsertBookFromCatalogInput[],
    options: { replaceExistingTopics: boolean },
  ): Promise<{ booksCreated: number; booksUpdated: number; topicsWritten: number }>;
}

export interface BookTopicRepository {
  findByBookId(actor: ActorContext, bookId: string): Promise<BookTopicEntity[]>;
  findById(
    actor: ActorContext,
    bookId: string,
    topicId: string,
  ): Promise<BookTopicEntity | null>;
  create(
    actor: ActorContext,
    bookId: string,
    input: CreateBookTopicRepoInput,
  ): Promise<BookTopicEntity>;
  update(
    actor: ActorContext,
    bookId: string,
    topicId: string,
    input: UpdateBookTopicRepoInput,
  ): Promise<BookTopicEntity | null>;
  delete(actor: ActorContext, bookId: string, topicId: string): Promise<boolean>;
  replaceAllForBook(
    actor: ActorContext,
    bookId: string,
    topics: CreateBookTopicRepoInput[],
  ): Promise<BookTopicEntity[]>;
}
