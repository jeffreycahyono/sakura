import { describe, expect, it } from 'vitest';
import {
  bulkDeleteBooksSchema,
  bulkReplaceBookTopicsSchema,
  createBookSchema,
  createBookTopicSchema,
  importCurriculumCatalogSchema,
  lookupBookTopicsQuerySchema,
  syncCurriculumGoogleSheetSchema,
  updateCurriculumGradeSchema,
} from './curriculum.js';

describe('curriculum Zod schemas (Option B revision)', () => {
  const validUuid = '11111111-1111-4111-8111-111111111111';

  it('allows & codes and Excel date fixes on createBookSchema', () => {
    const sdBook = createBookSchema.parse({
      curriculumGradeId: validUuid,
      schoolLevel: 'SD',
      bookLanguage: 'EN',
      bookCode: 's&d-01',
      title: 'Sum & Difference',
      category: 'REGULAR',
      hasEhbTest: true,
      totalPages: 36,
      sequenceOrder: 1,
    });
    expect(sdBook.bookCode).toBe('S&D-01');
    expect(sdBook.subjectPrefix).toBe('S&D');
    expect(sdBook.serialNumber).toBe(1);

    const decBook = createBookSchema.parse({
      curriculumGradeId: validUuid,
      schoolLevel: 'SD',
      bookLanguage: 'EN',
      bookCode: '46357.0',
      title: 'DECIMALS-01',
      category: 'REGULAR',
      hasEhbTest: true,
      totalPages: 36,
      sequenceOrder: 12,
    });
    expect(decBook.bookCode).toBe('DEC-01');
  });

  it('rejects TK book with hasEhbTest=true and Star Book outside SD', () => {
    expect(
      createBookSchema.safeParse({
        curriculumGradeId: validUuid,
        schoolLevel: 'TK',
        bookLanguage: 'BILINGUAL',
        bookCode: 'FB-1',
        title: 'Fun Book 1',
        category: 'FUN_BOOK',
        hasEhbTest: true,
        sequenceOrder: 1,
      }).success,
    ).toBe(false);

    expect(
      createBookSchema.safeParse({
        curriculumGradeId: validUuid,
        schoolLevel: 'SMP',
        bookLanguage: 'ID',
        bookCode: 'STR-01',
        title: 'Star 1',
        category: 'STAR_BOOK',
        isStarBook: true,
        hasEhbTest: true,
        sequenceOrder: 1,
      }).success,
    ).toBe(false);
  });

  it('validates Option B topic schema and topicKind -> isEhbSection default', () => {
    const ehb = createBookTopicSchema.parse({
      topicNumber: 2,
      title: 'Achievement Test',
      startPage: 36,
      endPage: 36,
      topicKind: 'EHB',
    });
    expect(ehb.isEhbSection).toBe(true);

    const badRange = createBookTopicSchema.safeParse({
      topicNumber: 1,
      title: 'Bad',
      startPage: 10,
      endPage: 5,
    });
    expect(badRange.success).toBe(false);

    expect(lookupBookTopicsQuerySchema.parse({ pageStart: '12' })).toEqual({
      pageStart: 12,
      pageEnd: 12,
    });
  });

  it('validates grade hex color, bulk topics uniqueness, dual-TSV import & Google Sheet sync', () => {
    expect(updateCurriculumGradeSchema.safeParse({ coverColorHex: '#22C55E' }).success).toBe(true);
    expect(updateCurriculumGradeSchema.safeParse({ coverColorHex: 'green' }).success).toBe(false);

    expect(
      bulkReplaceBookTopicsSchema.safeParse({
        topics: [
          { topicNumber: 1, title: 'A', startPage: 1, endPage: 5 },
          { topicNumber: 1, title: 'B', startPage: 6, endPage: 10 },
        ],
      }).success,
    ).toBe(false);

    expect(importCurriculumCatalogSchema.safeParse({ booksTsv: '   ' }).success).toBe(false);
    expect(
      syncCurriculumGoogleSheetSchema.parse({
        spreadsheetUrlOrId: '1fjflOIGDkk2XWIzLAI8bgoNsRfncFigOmTp8yvWunmc',
      }).booksSheetName,
    ).toBe('MASTER BUKU');

    expect(bulkDeleteBooksSchema.safeParse({ ids: [] }).success).toBe(false);
    expect(bulkDeleteBooksSchema.safeParse({ ids: [validUuid] }).success).toBe(true);
  });
});
