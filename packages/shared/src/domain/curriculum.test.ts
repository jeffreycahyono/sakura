import { describe, expect, it } from 'vitest';
import {
  autoFixBookCode,
  autoFixBookTitle,
  deriveTopicEndPages,
  detectEhbTopicHeading,
  evaluateStarBookEligibility,
  getAllowedBookCategoriesForLevel,
  mapSheetBookCategory,
  mapSheetTopicKind,
  normalizeBookCode,
  normalizeCurriculumLanguage,
  parseBookCodeParts,
  parseMasterCatalogTsvs,
  resolveTopicsForPageRange,
  validateBookRules,
  validateBookTopicsList,
} from './curriculum.js';

describe('curriculum domain — book codes, languages & auto-fixes', () => {
  it('normalizes book codes including & and Excel date serials', () => {
    expect(normalizeBookCode('  whn - 01 ')).toBe('WHN-01');
    expect(normalizeBookCode('s&d-01')).toBe('S&D-01');
    expect(normalizeBookCode('46357.0')).toBe('DEC-01');
    expect(normalizeBookCode('46358.0')).toBe('DEC-02');
    expect(normalizeBookCode('1-Dec')).toBe('DEC-01');
    expect(normalizeBookCode('2-Des')).toBe('DEC-02');
  });

  it('produces explanatory auto-fix notes for corrupted codes & typos', () => {
    const codeFix = autoFixBookCode('46357.0');
    expect(codeFix.value).toBe('DEC-01');
    expect(codeFix.fix?.reason).toContain('Plain Text');

    const titleFix = autoFixBookTitle('SPEDD-01');
    expect(titleFix.value).toBe('SPEED-01');
    expect(titleFix.fixes).toHaveLength(1);

    const matsFix = autoFixBookTitle('MULTIPLE MATS-02');
    expect(matsFix.value).toBe('MULTIPLE MATHS-02');
    expect(matsFix.fixes).toHaveLength(1);
  });

  it('normalizes Inggris/English/Indonesia/Bilingual consistently', () => {
    expect(normalizeCurriculumLanguage('Indonesia').value).toBe('ID');
    expect(normalizeCurriculumLanguage('English').value).toBe('EN');
    const inggris = normalizeCurriculumLanguage('Inggris');
    expect(inggris.value).toBe('EN');
    expect(inggris.fix?.reason).toContain('Inggris');
    expect(normalizeCurriculumLanguage('Bilingual').value).toBe('BILINGUAL');
  });

  it('maps MASTER BUKU categories including Serius Book typo', () => {
    expect(mapSheetBookCategory('Reguler', 'SD').value).toBe('REGULAR');
    expect(mapSheetBookCategory('Bintang', 'SD').value).toBe('STAR_BOOK');
    expect(mapSheetBookCategory('Fun Book', 'TK').value).toBe('FUN_BOOK');
    const serius = mapSheetBookCategory('Serius Book', 'TK');
    expect(serius.value).toBe('SERIOUS_BOOK');
    expect(serius.fix?.reason).toContain('Serius Book');
    expect(mapSheetBookCategory('Basic', 'SMP').value).toBe('BASIC');
    expect(mapSheetBookCategory('Standard', 'SMP').value).toBe('STANDARD');
    expect(mapSheetBookCategory('Review', 'SMP').value).toBe('REVIEW');
  });

  it('maps MASTER MATERI topic kinds accurately', () => {
    expect(mapSheetTopicKind('Materi')).toBe('MATERI');
    expect(mapSheetTopicKind('EHB')).toBe('EHB');
    expect(mapSheetTopicKind('Review')).toBe('REVIEW');
    expect(mapSheetTopicKind('Tes')).toBe('TES');
  });

  it('parses subjectPrefix and numeric serialNumber including & codes', () => {
    expect(parseBookCodeParts('WHN-01')).toEqual({ subjectPrefix: 'WHN', serialNumber: 1 });
    expect(parseBookCodeParts('S&D-03')).toEqual({ subjectPrefix: 'S&D', serialNumber: 3 });
    expect(parseBookCodeParts('OS-A')).toEqual({ subjectPrefix: 'OS', serialNumber: null });
    expect(parseBookCodeParts('SR')).toEqual({ subjectPrefix: 'SR', serialNumber: null });
  });

  it('restricts book categories by school level and enforces RB-CUR-02 / RB-EVA-04', () => {
    expect(getAllowedBookCategoriesForLevel('TK')).toEqual(['FUN_BOOK', 'SERIOUS_BOOK']);
    expect(getAllowedBookCategoriesForLevel('SD')).toEqual(['REGULAR', 'STAR_BOOK', 'REVIEW']);
    expect(getAllowedBookCategoriesForLevel('SMP')).toEqual(['BASIC', 'STANDARD', 'REVIEW']);

    expect(
      validateBookRules({
        schoolLevel: 'TK',
        category: 'FUN_BOOK',
        isStarBook: false,
        hasEhbTest: true,
        totalPages: 40,
        sequenceOrder: 1,
      }).ok,
    ).toBe(false);

    expect(
      evaluateStarBookEligibility({ schoolLevel: 'SD', completedRegularBooksCount: 9 }).eligible,
    ).toBe(false);
    expect(
      evaluateStarBookEligibility({ schoolLevel: 'SD', completedRegularBooksCount: 10 }).eligible,
    ).toBe(true);
  });
});

describe('curriculum domain — Option B topics & page-range lookup', () => {
  it('detects EHB headings in ID and EN', () => {
    expect(detectEhbTopicHeading('Evaluasi Hasil Belajar')).toBe(true);
    expect(detectEhbTopicHeading('Achievement Test')).toBe(true);
    expect(detectEhbTopicHeading('Test 3')).toBe(true);
    expect(detectEhbTopicHeading('Tes')).toBe(true);
    expect(detectEhbTopicHeading('Word Problems')).toBe(false);
  });

  it('derives end pages immutably', () => {
    const input = [
      { topicNumber: 2, title: 'Mencari Perbedaan', startPage: 28, endPage: null },
      { topicNumber: 1, title: 'Bilangan 0 - 10', startPage: 1, endPage: null },
    ];
    const derived = deriveTopicEndPages(input, 36);
    expect(derived.map((t) => [t.topicNumber, t.startPage, t.endPage])).toEqual([
      [1, 1, 27],
      [2, 28, 36],
    ]);
  });

  it('validates topic uniqueness and page bounds', () => {
    expect(
      validateBookTopicsList([
        { topicNumber: 1, startPage: 1, endPage: 10 },
        { topicNumber: 2, startPage: 11, endPage: 20 },
      ]),
    ).toEqual({ ok: true, warnings: [] });

    expect(
      validateBookTopicsList([
        { topicNumber: 1, startPage: 1, endPage: 10 },
        { topicNumber: 1, startPage: 11, endPage: 20 },
      ]).ok,
    ).toBe(false);
  });

  it('resolves Option B single-title topics by page range', () => {
    const lookup = resolveTopicsForPageRange(
      [
        {
          id: 't1',
          topicNumber: 1,
          title: 'Numbers 0 - 10',
          startPage: 1,
          endPage: 36,
          topicKind: 'MATERI',
          isEhbSection: false,
          notes: null,
        },
        {
          id: 't2',
          topicNumber: 2,
          title: 'Achievement Test',
          startPage: 37,
          endPage: 37,
          topicKind: 'EHB',
          isEhbSection: true,
          notes: 'Final',
        },
      ],
      { pageStart: 35, pageEnd: 37 },
    );

    expect(lookup.matchedTopics.map((t) => t.title)).toEqual([
      'Numbers 0 - 10',
      'Achievement Test',
    ]);
    expect(lookup.includesEhbSection).toBe(true);
  });
});

describe('curriculum domain — parseMasterCatalogTsvs', () => {
  it('joins MASTER BUKU and MASTER MATERI with auto-fix notes across grades & languages', () => {
    const booksTsv = [
      'MASTER BUKU',
      'Tingkat\tBahasa\tUrutan\tKode Buku\tNama / Kepanjangan Buku\tJenis Buku\tTotal Halaman\tKeterangan',
      'Grade 4\tInggris\t12\t46357.0\tDECIMALS-01\tReguler\t36\t',
      'Grade 5\tIndonesia\t4\tSPD-01\tSPEDD-01\tReguler\t36\t',
      'TK\tBilingual\t6\tDC-1\tDOT CONNECTION - 1\tSerius Book\t36\t',
    ].join('\n');

    const topicsTsv = [
      'MASTER MATERI',
      'Tingkat\tBahasa\tKode Buku\tUrutan Materi\tJudul Materi\tMulai\tSelesai\tJenis\tCatatan',
      'Grade 4\tEnglish\t46357.0\t1\tIntroduction to Decimals\t1\t35\tMateri\t',
      'Grade 4\tEnglish\t46357.0\t2\tAchievement Test\t36\t36\tEHB\tAkhir buku',
      'Grade 5\tIndonesia\tSPD-01\t1\tKecepatan\t1\t36\tMateri\t',
      'TK\tBilingual\tDC-1\t1\tMenghubungkan Titik\t1\t36\tMateri\t',
    ].join('\n');

    const res = parseMasterCatalogTsvs({ booksTsv, topicsTsv, applyAutoFixes: true });
    expect(res.errors).toEqual([]);
    expect(res.orphanTopicsCount).toBe(0);
    expect(res.books).toHaveLength(3);
    expect(res.books[0]).toMatchObject({
      curriculumGradeCode: 'SD_G4',
      bookLanguage: 'EN',
      bookCode: 'DEC-01',
      title: 'DECIMALS-01',
    });
    expect(res.books[0]?.topics).toHaveLength(2);
    expect(res.books[1]?.title).toBe('SPEED-01');
    expect(res.books[2]?.category).toBe('SERIOUS_BOOK');
    expect(res.autoFixes.length).toBeGreaterThanOrEqual(4);
  });

  it('reports orphan topics when MASTER MATERI references unknown book', () => {
    const booksTsv = [
      'Tingkat\tBahasa\tUrutan\tKode Buku\tNama\tJenis\tTotal Halaman',
      'Grade 1\tIndonesia\t1\tWHN-01\tWhole Numbers\tReguler\t37',
    ].join('\n');
    const topicsTsv = [
      'Tingkat\tBahasa\tKode Buku\tUrutan Materi\tJudul Materi\tMulai\tSelesai\tJenis',
      'Grade 1\tEnglish\tWHN-01\t1\tNumbers\t1\t37\tMateri',
    ].join('\n');

    const res = parseMasterCatalogTsvs({ booksTsv, topicsTsv });
    expect(res.orphanTopicsCount).toBe(1);
    expect(res.errors).toHaveLength(1);
  });
});
