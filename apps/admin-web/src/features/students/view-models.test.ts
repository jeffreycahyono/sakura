import { describe, expect, it } from 'vitest';
import type { CurriculumGradeDto } from '@sakura/shared';
import {
  buildTeacherQuickLink,
  computeAgeYears,
  formatUptSummary,
  getAllowedBookLanguagesForLevel,
  getEligibleInitialSakamotoGrades,
  getFormalGradesForLevel,
  getParentRelationshipLabel,
  getStudentStatusLabel,
} from './view-models';

function makeGrade(code: string, order: number, level: 'TK' | 'SD' | 'SMP'): CurriculumGradeDto {
  return {
    id: `00000000-0000-4000-8000-00000000000${order}`,
    code,
    name: code,
    schoolLevel: level,
    gradeOrder: order,
    coverColorName: null,
    coverColorHex: '#22C55E',
    targetBooksPerYear: 15,
    hasOfficialCertificate: level === 'SD',
    minCouponsForCert: 8,
    minRegularBooksForCert: 10,
    minStarBooksForCert: 1,
    createdAt: '2026-01-01T00:00:00.000Z',
  };
}

describe('Domain 2 student view-models', () => {
  it('formats student status labels', () => {
    expect(getStudentStatusLabel('ACTIVE')).toBe('Aktif');
    expect(getStudentStatusLabel('ON_LEAVE')).toBe('Cuti');
    expect(getStudentStatusLabel('INACTIVE')).toBe('Tidak Aktif');
    expect(getStudentStatusLabel('GRADUATED')).toBe('Lulus');
  });

  it('filters formal grades & book languages per school level', () => {
    expect(getFormalGradesForLevel('TK')).toEqual(['TK']);
    expect(getFormalGradesForLevel('SD')).toEqual([
      'Grade 1',
      'Grade 2',
      'Grade 3',
      'Grade 4',
      'Grade 5',
      'Grade 6',
    ]);
    expect(getFormalGradesForLevel('SMP')).toEqual(['Grade 7', 'Grade 8', 'Grade 9']);
    expect(getAllowedBookLanguagesForLevel('TK')).toEqual(['BILINGUAL', 'ID', 'EN']);
    expect(getAllowedBookLanguagesForLevel('SD')).toEqual(['ID', 'EN']);
  });

  it('filters eligible initial Sakamoto grades for RB-REG-04 (no downgrade)', () => {
    const grades = [
      makeGrade('TK', 0, 'TK'),
      makeGrade('SD_G3', 3, 'SD'),
      makeGrade('SD_G4', 4, 'SD'),
      makeGrade('SD_G5', 5, 'SD'),
    ];
    expect(getEligibleInitialSakamotoGrades(grades, 'Grade 4').map((g) => g.code)).toEqual([
      'SD_G4',
      'SD_G5',
    ]);
  });

  it('formats UPT summaries and calculates age in Asia/Jakarta', () => {
    expect(formatUptSummary({ isUptExempt: true, uptTestedAt: null })).toBe('Bebas UPT');
    expect(formatUptSummary({ isUptExempt: false, uptTestedAt: null })).toBe('Belum tercatat');
    expect(formatUptSummary({ isUptExempt: false, uptTestedAt: '2026-10-05' })).toContain('2026');

    expect(computeAgeYears('2017-03-16', new Date('2026-12-30T10:00:00Z'))).toBe(9);
    expect(computeAgeYears('2017-12-31', new Date('2026-12-30T16:59:59Z'))).toBe(8);
    expect(computeAgeYears('2017-12-31', new Date('2026-12-30T17:00:01Z'))).toBe(9);
  });

  it('formats parent relationship labels', () => {
    expect(getParentRelationshipLabel('MOTHER')).toBe('Ibu');
    expect(getParentRelationshipLabel('FATHER')).toBe('Ayah');
    expect(getParentRelationshipLabel('GUARDIAN')).toBe('Wali');
    expect(getParentRelationshipLabel('OTHER')).toBe('Lainnya');
  });

  it('builds teacher quick-access deep links with optional search name', () => {
    expect(buildTeacherQuickLink('teacher-1', '  Marlinne  ')).toBe(
      '/users?role=TEACHER&search=Marlinne&edit=teacher-1',
    );
    expect(buildTeacherQuickLink('teacher-1', null)).toBe('/users?role=TEACHER&edit=teacher-1');
    expect(buildTeacherQuickLink('teacher-1', '   ')).toBe('/users?role=TEACHER&edit=teacher-1');
  });
});
