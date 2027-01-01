import type {
  BookCategory,
  BookDto,
  BookLanguage,
  BookTopicKind,
  CurriculumGradeDto,
  SchoolLevel,
} from '@sakura/shared';

export function getBookCategoryLabel(category: BookCategory): string {
  switch (category) {
    case 'REGULAR':
      return 'Reguler';
    case 'STAR_BOOK':
      return 'Buku Bintang';
    case 'FUN_BOOK':
      return 'Fun Book';
    case 'SERIOUS_BOOK':
      return 'Serious Book';
    case 'BASIC':
      return 'Basic';
    case 'STANDARD':
      return 'Standard';
    case 'REVIEW':
      return 'Review';
  }
}

export function getBookCategoryBadgeVariant(
  category: BookCategory,
): 'primary' | 'success' | 'warning' | 'neutral' | 'outline' {
  switch (category) {
    case 'STAR_BOOK':
      return 'warning';
    case 'REGULAR':
      return 'primary';
    case 'FUN_BOOK':
      return 'success';
    case 'SERIOUS_BOOK':
      return 'neutral';
    case 'BASIC':
      return 'primary';
    case 'STANDARD':
      return 'success';
    case 'REVIEW':
      return 'outline';
  }
}

export function getBookLanguageShortLabel(language: BookLanguage): string {
  switch (language) {
    case 'ID':
      return 'ID';
    case 'EN':
      return 'EN';
    case 'BILINGUAL':
      return 'Bilingual';
  }
}

export function getBookTopicKindLabel(kind: BookTopicKind): string {
  switch (kind) {
    case 'MATERI':
      return 'Materi';
    case 'EHB':
      return 'EHB';
    case 'REVIEW':
      return 'Review';
    case 'TES':
      return 'Tes';
  }
}

export function getBookTopicKindBadgeVariant(
  kind: BookTopicKind,
): 'warning' | 'primary' | 'neutral' | 'outline' {
  switch (kind) {
    case 'EHB':
    case 'TES':
      return 'warning';
    case 'REVIEW':
      return 'outline';
    case 'MATERI':
      return 'neutral';
  }
}

export function formatPageRange(startPage: number, endPage: number | null): string {
  if (endPage === null) return `Hal. ${startPage}–akhir`;
  if (endPage === startPage) return `Hal. ${startPage}`;
  return `Hal. ${startPage}–${endPage}`;
}

export function formatGradeCertificateRule(grade: CurriculumGradeDto): string {
  if (!grade.hasOfficialCertificate) {
    return 'Tanpa sertifikat resmi';
  }
  return `≥ ${grade.minCouponsForCert} kupon · ${grade.minRegularBooksForCert} reguler · ${grade.minStarBooksForCert} bintang`;
}

export function groupGradesByLevel(
  grades: readonly CurriculumGradeDto[],
): Array<{ level: SchoolLevel; label: string; grades: CurriculumGradeDto[] }> {
  const levels: Array<{ level: SchoolLevel; label: string }> = [
    { level: 'TK', label: 'TK (Pra-SD)' },
    { level: 'SD', label: 'SD (Grade 1–6)' },
    { level: 'SMP', label: 'SMP (Grade 7–9)' },
  ];

  return levels
    .map(({ level, label }) => ({
      level,
      label,
      grades: grades
        .filter((g) => g.schoolLevel === level)
        .sort((a, b) => a.gradeOrder - b.gradeOrder),
    }))
    .filter((group) => group.grades.length > 0);
}

export function formatBookDisplayLabel(book: Pick<BookDto, 'bookCode' | 'title'>): string {
  return `${book.bookCode} — ${book.title}`;
}

export function getBookActionSummary(book: BookDto): string {
  const parts: string[] = [];
  if (book.topicsCount > 0) {
    parts.push(`${book.topicsCount} submateri`);
  } else {
    parts.push('Belum ada daftar isi');
  }
  if (book.hasEhbTest) {
    parts.push('Ada EHB');
  } else {
    parts.push('Tanpa EHB');
  }
  return parts.join(' · ');
}
