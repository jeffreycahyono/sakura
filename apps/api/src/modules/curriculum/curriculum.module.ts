import { Module } from '@nestjs/common';
import { GoogleSheetsAdapter } from '../students/infrastructure/google-sheets.adapter';
import { BookTopicsService } from './application/book-topics.service';
import { BooksService } from './application/books.service';
import { CurriculumGradesService } from './application/curriculum-grades.service';
import { CurriculumImportService } from './application/curriculum-import.service';
import {
  BOOK_REPOSITORY,
  BOOK_TOPIC_REPOSITORY,
  CURRICULUM_GOOGLE_SHEETS_CLIENT,
  CURRICULUM_GRADE_REPOSITORY,
} from './domain/curriculum.repositories';
import { DrizzleBookRepository } from './infrastructure/drizzle-book.repository';
import { DrizzleBookTopicRepository } from './infrastructure/drizzle-book-topic.repository';
import { DrizzleCurriculumGradeRepository } from './infrastructure/drizzle-curriculum-grade.repository';
import { BookTopicsController } from './presentation/book-topics.controller';
import { BooksController } from './presentation/books.controller';
import { CurriculumGradesController } from './presentation/curriculum-grades.controller';

@Module({
  controllers: [CurriculumGradesController, BooksController, BookTopicsController],
  providers: [
    CurriculumGradesService,
    BooksService,
    BookTopicsService,
    CurriculumImportService,
    { provide: CURRICULUM_GRADE_REPOSITORY, useClass: DrizzleCurriculumGradeRepository },
    { provide: BOOK_REPOSITORY, useClass: DrizzleBookRepository },
    { provide: BOOK_TOPIC_REPOSITORY, useClass: DrizzleBookTopicRepository },
    { provide: CURRICULUM_GOOGLE_SHEETS_CLIENT, useFactory: () => new GoogleSheetsAdapter() },
  ],
  exports: [
    CurriculumGradesService,
    BooksService,
    BookTopicsService,
    CURRICULUM_GRADE_REPOSITORY,
    BOOK_REPOSITORY,
    BOOK_TOPIC_REPOSITORY,
  ],
})
export class CurriculumModule {}
