import {
  FORMAL_SCHOOL_GRADES,
  parseFormalSchoolGradeOrder,
  type BookLanguage,
  type ClassType,
  type CurriculumGradeDto,
  type FormalSchoolGrade,
  type ParentRelationship,
  type SchoolLevel,
  type StudentGender,
  type StudentStatus,
} from '@sakura/shared';

export function getParentRelationshipLabel(relationship: ParentRelationship): string {
  switch (relationship) {
    case 'MOTHER':
      return 'Ibu';
    case 'FATHER':
      return 'Ayah';
    case 'GUARDIAN':
      return 'Wali';
    case 'OTHER':
      return 'Lainnya';
  }
}

export function getStudentStatusLabel(status: StudentStatus): string {
  switch (status) {
    case 'ACTIVE':
      return 'Aktif';
    case 'ON_LEAVE':
      return 'Cuti';
    case 'INACTIVE':
      return 'Tidak Aktif';
    case 'GRADUATED':
      return 'Lulus';
  }
}

export function getStudentStatusBadgeVariant(
  status: StudentStatus,
): 'success' | 'warning' | 'neutral' | 'primary' {
  switch (status) {
    case 'ACTIVE':
      return 'success';
    case 'ON_LEAVE':
      return 'warning';
    case 'GRADUATED':
      return 'primary';
    case 'INACTIVE':
      return 'neutral';
  }
}

export function getBookLanguageLabel(lang: BookLanguage): string {
  switch (lang) {
    case 'ID':
      return 'Bahasa Indonesia';
    case 'EN':
      return 'English';
    case 'BILINGUAL':
      return 'Bilingual (TK)';
  }
}

export function getBookLanguageShortLabel(lang: BookLanguage): string {
  switch (lang) {
    case 'ID':
      return 'ID';
    case 'EN':
      return 'EN';
    case 'BILINGUAL':
      return 'Bilingual';
  }
}

export function getClassTypeLabel(classType: ClassType): string {
  switch (classType) {
    case 'REGULAR':
      return 'Reguler';
    case 'HAPPY_HOUR':
      return 'Happy Hour (17:00–18:00)';
  }
}

export function getGenderLabel(gender: StudentGender | null | undefined): string {
  if (gender === 'L') return 'Laki-laki';
  if (gender === 'P') return 'Perempuan';
  return '—';
}

export function getFormalGradesForLevel(level: SchoolLevel): readonly FormalSchoolGrade[] {
  if (level === 'TK') return ['TK'];
  if (level === 'SD') {
    return FORMAL_SCHOOL_GRADES.filter((g) => {
      const order = parseFormalSchoolGradeOrder(g)?.order ?? -1;
      return order >= 1 && order <= 6;
    });
  }
  return FORMAL_SCHOOL_GRADES.filter((g) => {
    const order = parseFormalSchoolGradeOrder(g)?.order ?? -1;
    return order >= 7 && order <= 9;
  });
}

export function getAllowedBookLanguagesForLevel(level: SchoolLevel): readonly BookLanguage[] {
  if (level === 'TK') return ['BILINGUAL', 'ID', 'EN'];
  return ['ID', 'EN'];
}

export function getEligibleInitialSakamotoGrades(
  grades: readonly CurriculumGradeDto[],
  formalSchoolGrade: string,
): CurriculumGradeDto[] {
  const formalOrder = parseFormalSchoolGradeOrder(formalSchoolGrade)?.order ?? 0;
  return grades.filter((g) => g.gradeOrder >= formalOrder);
}

export function formatIsoDateDisplay(isoDate: string | null | undefined): string {
  if (!isoDate) return '—';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) return isoDate;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatUptSummary(student: {
  isUptExempt: boolean;
  uptTestedAt: string | null;
}): string {
  if (student.isUptExempt) return 'Bebas UPT';
  if (student.uptTestedAt) return `Tes UPT: ${formatIsoDateDisplay(student.uptTestedAt)}`;
  return 'Belum tercatat';
}

export function computeAgeYears(
  birthDate: string | null | undefined,
  now: Date = new Date(),
): number | null {
  if (!birthDate) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(birthDate);
  if (!match) return null;
  const by = Number(match[1]);
  const bm = Number(match[2]);
  const bd = Number(match[3]);

  const todayParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(now)
    .split('-');
  const ty = Number(todayParts[0]);
  const tm = Number(todayParts[1]);
  const td = Number(todayParts[2]);

  let age = ty - by;
  if (tm < bm || (tm === bm && td < bd)) {
    age -= 1;
  }
  return age >= 0 ? age : null;
}

export function getGradePillStyle(colorHex: string | null | undefined): {
  backgroundColor: string;
  color: string;
  borderColor: string;
} {
  const hex = colorHex && /^#[0-9A-Fa-f]{6}$/.test(colorHex) ? colorHex : '#64748B';
  return {
    backgroundColor: `${hex}1A`,
    color: hex,
    borderColor: `${hex}4D`,
  };
}

export function buildTeacherQuickLink(
  teacherId: string,
  teacherSearchName?: string | null,
): string {
  const params = new URLSearchParams();
  params.set('role', 'TEACHER');
  const trimmedName = teacherSearchName?.trim();
  if (trimmedName) {
    params.set('search', trimmedName);
  }
  params.set('edit', teacherId);
  return `/users?${params.toString()}`;
}
