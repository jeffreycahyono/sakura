import { describe, expect, it } from 'vitest';
import type { CurriculumGradeDto } from '@sakura/shared';
import {
  formatGradeCertificateRule,
  formatPageRange,
  getBookCategoryLabel,
  getBookLanguageShortLabel,
  getBookTopicKindLabel,
  groupGradesByLevel,
} from './view-models';

describe('curriculum view-models', () => {
  it('formats page ranges cleanly', () => {
    expect(formatPageRange(1, 27)).toBe('Hal. 1–27');
    expect(formatPageRange(28, 28)).toBe('Hal. 28');
    expect(formatPageRange(37, null)).toBe('Hal. 37–akhir');
  });

  it('formats category, language, topic kind labels and certificate rules', () => {
    expect(getBookCategoryLabel('STAR_BOOK')).toBe('Buku Bintang');
    expect(getBookCategoryLabel('FUN_BOOK')).toBe('Fun Book');
    expect(getBookLanguageShortLabel('BILINGUAL')).toBe('Bilingual');
    expect(getBookTopicKindLabel('EHB')).toBe('EHB');
    expect(getBookTopicKindLabel('REVIEW')).toBe('Review');

    const sdGrade: CurriculumGradeDto = {
      id: '11111111-1111-4111-8111-111111111111',
      code: 'SD_G1',
      name: 'Grade 1',
      schoolLevel: 'SD',
      gradeOrder: 1,
      coverColorName: 'Hijau',
      coverColorHex: '#22C55E',
      targetBooksPerYear: 15,
      hasOfficialCertificate: true,
      minCouponsForCert: 8,
      minRegularBooksForCert: 10,
      minStarBooksForCert: 1,
      createdAt: '2026-01-01T00:00:00Z',
    };
    expect(formatGradeCertificateRule(sdGrade)).toBe('≥ 8 kupon · 10 reguler · 1 bintang');
    expect(formatGradeCertificateRule({ ...sdGrade, hasOfficialCertificate: false })).toBe(
      'Tanpa sertifikat resmi',
    );
  });

  it('groups grades by level in gradeOrder', () => {
    const base = {
      coverColorName: null,
      coverColorHex: null,
      targetBooksPerYear: 15,
      hasOfficialCertificate: false,
      minCouponsForCert: 0,
      minRegularBooksForCert: 0,
      minStarBooksForCert: 0,
      createdAt: '2026-01-01T00:00:00Z',
    };
    const grouped = groupGradesByLevel([
      { ...base, id: '3', code: 'SD_G2', name: 'G2', schoolLevel: 'SD', gradeOrder: 2 },
      { ...base, id: '1', code: 'TK', name: 'TK', schoolLevel: 'TK', gradeOrder: 0 },
      { ...base, id: '2', code: 'SD_G1', name: 'G1', schoolLevel: 'SD', gradeOrder: 1 },
    ]);
    expect(grouped.map((g) => g.level)).toEqual(['TK', 'SD']);
    expect(grouped[1]?.grades.map((g) => g.code)).toEqual(['SD_G1', 'SD_G2']);
  });
});
