import { Inject, Injectable, Optional } from '@nestjs/common';
import {
  parseMasterCatalogRows,
  parseMasterCatalogTsvs,
  type ImportCurriculumCatalogCommitResponse,
  type ImportCurriculumCatalogInput,
  type ImportCurriculumCatalogPreviewResponse,
  type ParseMasterCatalogResult,
  type SyncCurriculumGoogleSheetInput,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import type { GoogleSheetsClient } from '../../students/domain/student-sync.ports';
import { CurriculumDomainRuleError } from '../domain/curriculum.policies';
import {
  BOOK_REPOSITORY,
  CURRICULUM_GOOGLE_SHEETS_CLIENT,
  CURRICULUM_GRADE_REPOSITORY,
  type BookRepository,
  type CurriculumGradeRepository,
  type UpsertBookFromCatalogInput,
} from '../domain/curriculum.repositories';

@Injectable()
export class CurriculumImportService {
  constructor(
    @Inject(BOOK_REPOSITORY) private readonly bookRepo: BookRepository,
    @Inject(CURRICULUM_GRADE_REPOSITORY)
    private readonly gradeRepo: CurriculumGradeRepository,
    @Optional()
    @Inject(CURRICULUM_GOOGLE_SHEETS_CLIENT)
    private readonly googleSheetsClient?: GoogleSheetsClient,
  ) {}

  private async fetchGoogleSheetCatalog(
    input: SyncCurriculumGoogleSheetInput,
  ): Promise<{ sourceLabel: string; parsed: ParseMasterCatalogResult }> {
    if (!this.googleSheetsClient) {
      throw new CurriculumDomainRuleError(
        'GOOGLE_SHEETS_UNAVAILABLE',
        'Adapter Google Sheets belum dikonfigurasi pada server.',
      );
    }

    const [booksTable, topicsTable] = await Promise.all([
      this.googleSheetsClient.fetchSheetTable(input.spreadsheetUrlOrId, {
        sheetName: input.booksSheetName,
        headerRowIndex: 3,
      }),
      this.googleSheetsClient.fetchSheetTable(input.spreadsheetUrlOrId, {
        sheetName: input.topicsSheetName,
        headerRowIndex: 3,
      }),
    ]);

    const parsed = parseMasterCatalogRows({
      booksRows: [booksTable.headers, ...booksTable.rows],
      topicsRows: [topicsTable.headers, ...topicsTable.rows],
      applyAutoFixes: input.applyAutoFixes,
    });

    return {
      sourceLabel: `Google Sheet: ${booksTable.title} (${input.booksSheetName} + ${input.topicsSheetName})`,
      parsed,
    };
  }

  private async buildPreview(
    actor: ActorContext,
    sourceLabel: string,
    parsed: ParseMasterCatalogResult,
  ): Promise<ImportCurriculumCatalogPreviewResponse> {
    const existingBooks = await this.bookRepo.findByCodes(
      actor,
      parsed.books.map((b) => b.bookCode),
    );
    const existingByKey = new Map(
      existingBooks.map((b) => [
        `${b.curriculumGradeCode}|${b.bookLanguage}|${b.bookCode.toUpperCase()}`,
        b,
      ]),
    );

    const grades = await this.gradeRepo.findAll(actor);
    const gradeByCode = new Map(grades.map((g) => [g.code, g]));

    const errors = [...parsed.errors];
    const items: ImportCurriculumCatalogPreviewResponse['items'] = [];
    let createCount = 0;
    let updateCount = 0;
    let totalTopics = 0;

    for (const book of parsed.books) {
      if (!gradeByCode.has(book.curriculumGradeCode)) {
        errors.push({
          sheet: 'MASTER_BUKU',
          rowNumber: 1,
          bookCode: book.bookCode,
          message: `Tingkat kurikulum '${book.curriculumGradeCode}' tidak ditemukan di database.`,
        });
        continue;
      }

      const key = `${book.curriculumGradeCode}|${book.bookLanguage}|${book.bookCode.toUpperCase()}`;
      const existing = existingByKey.get(key);
      const action = existing ? 'UPDATE' : 'CREATE';
      if (action === 'CREATE') createCount += 1;
      else updateCount += 1;

      totalTopics += book.topics.length;
      items.push({
        action,
        bookCode: book.bookCode,
        title: book.title,
        curriculumGradeCode: book.curriculumGradeCode,
        schoolLevel: book.schoolLevel,
        bookLanguage: book.bookLanguage,
        category: book.category,
        isStarBook: book.isStarBook,
        hasEhbTest: book.hasEhbTest,
        sequenceOrder: book.sequenceOrder,
        topicsCount: book.topics.length,
        ehbTopicsCount: book.topics.filter((t) => t.isEhbSection).length,
        existingTopicsCount: existing?.topicsCount ?? 0,
      });
    }

    return {
      sourceLabel,
      totalBooks: items.length,
      createCount,
      updateCount,
      totalTopics,
      orphanTopicsCount: parsed.orphanTopicsCount,
      items,
      autoFixes: parsed.autoFixes,
      errors,
    };
  }

  private async commitParsed(
    actor: ActorContext,
    parsed: ParseMasterCatalogResult,
    replaceExistingTopics: boolean,
  ): Promise<ImportCurriculumCatalogCommitResponse> {
    if (parsed.errors.length > 0) {
      throw new CurriculumDomainRuleError(
        'CATALOG_IMPORT_INVALID',
        `Impor dibatalkan karena ditemukan ${parsed.errors.length} kesalahan. Perbaiki data berdasarkan pratinjau terlebih dahulu.`,
      );
    }

    if (parsed.books.length === 0) {
      throw new CurriculumDomainRuleError(
        'CATALOG_IMPORT_EMPTY',
        'Tidak ada data buku valid untuk diimpor.',
      );
    }

    const grades = await this.gradeRepo.findAll(actor);
    const gradeIdByCode = new Map(grades.map((g) => [g.code, g.id]));

    const batch: UpsertBookFromCatalogInput[] = [];
    for (const book of parsed.books) {
      const curriculumGradeId = gradeIdByCode.get(book.curriculumGradeCode);
      if (!curriculumGradeId) {
        throw new CurriculumDomainRuleError(
          'CURRICULUM_GRADE_MISSING',
          `Tingkat kurikulum '${book.curriculumGradeCode}' untuk buku '${book.bookCode}' tidak ditemukan.`,
        );
      }

      batch.push({
        curriculumGradeId,
        bookLanguage: book.bookLanguage,
        bookCode: book.bookCode,
        subjectPrefix: book.subjectPrefix,
        serialNumber: book.serialNumber,
        title: book.title,
        category: book.category,
        isStarBook: book.isStarBook,
        hasEhbTest: book.hasEhbTest,
        totalPages: book.totalPages,
        sequenceOrder: book.sequenceOrder,
        notes: book.notes,
        topics: book.topics.map((t) => ({
          topicNumber: t.topicNumber,
          title: t.title,
          startPage: t.startPage,
          endPage: t.endPage,
          topicKind: t.topicKind,
          isEhbSection: t.isEhbSection,
          notes: t.notes,
        })),
      });
    }

    const result = await this.bookRepo.upsertBatchFromCatalog(actor, batch, {
      replaceExistingTopics,
    });

    return {
      booksCreated: result.booksCreated,
      booksUpdated: result.booksUpdated,
      topicsWritten: result.topicsWritten,
      autoFixesApplied: parsed.autoFixes.length,
      autoFixes: parsed.autoFixes,
    };
  }

  async previewTsv(
    actor: ActorContext,
    input: ImportCurriculumCatalogInput,
  ): Promise<ImportCurriculumCatalogPreviewResponse> {
    const parsed = parseMasterCatalogTsvs({
      booksTsv: input.booksTsv,
      topicsTsv: input.topicsTsv,
      applyAutoFixes: input.applyAutoFixes,
    });
    return this.buildPreview(actor, 'Upload / Tempel TSV (MASTER BUKU + MASTER MATERI)', parsed);
  }

  async commitTsv(
    actor: ActorContext,
    input: ImportCurriculumCatalogInput,
  ): Promise<ImportCurriculumCatalogCommitResponse> {
    const parsed = parseMasterCatalogTsvs({
      booksTsv: input.booksTsv,
      topicsTsv: input.topicsTsv,
      applyAutoFixes: input.applyAutoFixes,
    });
    return this.commitParsed(actor, parsed, input.replaceExistingTopics);
  }

  async previewGoogleSheet(
    actor: ActorContext,
    input: SyncCurriculumGoogleSheetInput,
  ): Promise<ImportCurriculumCatalogPreviewResponse> {
    const { sourceLabel, parsed } = await this.fetchGoogleSheetCatalog(input);
    return this.buildPreview(actor, sourceLabel, parsed);
  }

  async commitGoogleSheet(
    actor: ActorContext,
    input: SyncCurriculumGoogleSheetInput,
  ): Promise<ImportCurriculumCatalogCommitResponse> {
    const { parsed } = await this.fetchGoogleSheetCatalog(input);
    return this.commitParsed(actor, parsed, input.replaceExistingTopics);
  }
}
