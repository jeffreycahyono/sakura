import {
  DEFAULT_STAR_BOOK_MIN_REGULAR_BOOKS,
  type BookCategory,
  type BookLanguage,
  type BookTopicKind,
  type SchoolLevel,
} from '../enums.js';

export type CurriculumValidationResult =
  | { ok: true }
  | { ok: false; code: string; message: string };

export interface BookCodeParts {
  subjectPrefix: string;
  serialNumber: number | null;
}

export interface BookRuleInput {
  schoolLevel: SchoolLevel;
  category: BookCategory;
  isStarBook: boolean;
  hasEhbTest: boolean;
  totalPages: number | null;
  sequenceOrder: number;
}

export interface TopicRangeInput {
  id?: string;
  topicNumber: number;
  title: string;
  startPage: number;
  endPage?: number | null;
  topicKind?: BookTopicKind;
  isEhbSection?: boolean;
  notes?: string | null;
}

export interface TopicValidationInput {
  topicNumber: number;
  startPage: number;
  endPage?: number | null;
}

export type TopicListValidationResult =
  | { ok: true; warnings: string[] }
  | { ok: false; code: string; message: string };

export interface ResolvedBookTopic {
  id?: string;
  topicNumber: number;
  title: string;
  startPage: number;
  endPage: number | null;
  topicKind: BookTopicKind;
  isEhbSection: boolean;
  notes: string | null;
}

export interface PageRangeLookupResult {
  matchedTopics: ResolvedBookTopic[];
  includesEhbSection: boolean;
  effectivePageStart: number;
  effectivePageEnd: number;
}

export interface StarBookEligibilityResult {
  applicable: boolean;
  eligible: boolean;
  requiredRegularBooks: number;
  completedRegularBooks: number;
  remainingRegularBooks: number;
}

export interface CatalogAutoFixNote {
  sheet: 'MASTER_BUKU' | 'MASTER_MATERI';
  rowNumber: number;
  bookCode: string;
  field: 'bookCode' | 'title' | 'category' | 'bookLanguage';
  originalValue: string;
  fixedValue: string;
  reason: string;
}

export interface ParsedCatalogTopic {
  topicNumber: number;
  title: string;
  startPage: number;
  endPage: number | null;
  topicKind: BookTopicKind;
  isEhbSection: boolean;
  notes: string | null;
}

export interface ParsedCatalogBook {
  curriculumGradeCode: string;
  schoolLevel: SchoolLevel;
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
  topics: ParsedCatalogTopic[];
}

export interface ParsedCatalogError {
  sheet: 'MASTER_BUKU' | 'MASTER_MATERI';
  rowNumber: number;
  bookCode: string | null;
  message: string;
}

export interface ParseMasterCatalogResult {
  books: ParsedCatalogBook[];
  autoFixes: CatalogAutoFixNote[];
  errors: ParsedCatalogError[];
  orphanTopicsCount: number;
}

const BOOK_CATEGORIES_BY_LEVEL: Record<SchoolLevel, readonly BookCategory[]> = {
  TK: ['FUN_BOOK', 'SERIOUS_BOOK'],
  SD: ['REGULAR', 'STAR_BOOK', 'REVIEW'],
  SMP: ['BASIC', 'STANDARD', 'REVIEW'],
};

const GRADE_LABEL_TO_CODE: Record<string, { code: string; schoolLevel: SchoolLevel }> = {
  tk: { code: 'TK', schoolLevel: 'TK' },
  'tingkat 1': { code: 'SD_G1', schoolLevel: 'SD' },
  'grade 1': { code: 'SD_G1', schoolLevel: 'SD' },
  'kelas 1': { code: 'SD_G1', schoolLevel: 'SD' },
  sd_g1: { code: 'SD_G1', schoolLevel: 'SD' },
  'tingkat 2': { code: 'SD_G2', schoolLevel: 'SD' },
  'grade 2': { code: 'SD_G2', schoolLevel: 'SD' },
  'kelas 2': { code: 'SD_G2', schoolLevel: 'SD' },
  sd_g2: { code: 'SD_G2', schoolLevel: 'SD' },
  'tingkat 3': { code: 'SD_G3', schoolLevel: 'SD' },
  'grade 3': { code: 'SD_G3', schoolLevel: 'SD' },
  'kelas 3': { code: 'SD_G3', schoolLevel: 'SD' },
  sd_g3: { code: 'SD_G3', schoolLevel: 'SD' },
  'tingkat 4': { code: 'SD_G4', schoolLevel: 'SD' },
  'grade 4': { code: 'SD_G4', schoolLevel: 'SD' },
  'kelas 4': { code: 'SD_G4', schoolLevel: 'SD' },
  sd_g4: { code: 'SD_G4', schoolLevel: 'SD' },
  'tingkat 5': { code: 'SD_G5', schoolLevel: 'SD' },
  'grade 5': { code: 'SD_G5', schoolLevel: 'SD' },
  'kelas 5': { code: 'SD_G5', schoolLevel: 'SD' },
  sd_g5: { code: 'SD_G5', schoolLevel: 'SD' },
  'tingkat 6': { code: 'SD_G6', schoolLevel: 'SD' },
  'grade 6': { code: 'SD_G6', schoolLevel: 'SD' },
  'kelas 6': { code: 'SD_G6', schoolLevel: 'SD' },
  sd_g6: { code: 'SD_G6', schoolLevel: 'SD' },
  'smp - grade 7': { code: 'SMP_G7', schoolLevel: 'SMP' },
  'smp grade 7': { code: 'SMP_G7', schoolLevel: 'SMP' },
  'grade 7': { code: 'SMP_G7', schoolLevel: 'SMP' },
  'kelas 7': { code: 'SMP_G7', schoolLevel: 'SMP' },
  smp_g7: { code: 'SMP_G7', schoolLevel: 'SMP' },
  'smp - grade 8': { code: 'SMP_G8', schoolLevel: 'SMP' },
  'smp grade 8': { code: 'SMP_G8', schoolLevel: 'SMP' },
  'grade 8': { code: 'SMP_G8', schoolLevel: 'SMP' },
  'kelas 8': { code: 'SMP_G8', schoolLevel: 'SMP' },
  smp_g8: { code: 'SMP_G8', schoolLevel: 'SMP' },
  'smp - grade 9': { code: 'SMP_G9', schoolLevel: 'SMP' },
  'smp grade 9': { code: 'SMP_G9', schoolLevel: 'SMP' },
  'grade 9': { code: 'SMP_G9', schoolLevel: 'SMP' },
  'kelas 9': { code: 'SMP_G9', schoolLevel: 'SMP' },
  smp_g9: { code: 'SMP_G9', schoolLevel: 'SMP' },
};

const EXCEL_DATE_BOOK_CODE_FIXES: Record<string, { fixed: string; reason: string }> = {
  '46357': {
    fixed: 'DEC-01',
    reason: 'Kode buku dikonversi otomatis oleh Excel/Sheets menjadi serial tanggal 46357 (1 Des 2026). Disarankan memformat kolom Kode Buku sebagai Plain Text.',
  },
  '46358': {
    fixed: 'DEC-02',
    reason: 'Kode buku dikonversi otomatis oleh Excel/Sheets menjadi serial tanggal 46358 (2 Des 2026). Disarankan memformat kolom Kode Buku sebagai Plain Text.',
  },
  '1-DEC': {
    fixed: 'DEC-01',
    reason: 'Kode buku diformat tanggal "1-Dec" oleh Sheets/Excel; dipulihkan otomatis menjadi DEC-01.',
  },
  '2-DEC': {
    fixed: 'DEC-02',
    reason: 'Kode buku diformat tanggal "2-Dec" oleh Sheets/Excel; dipulihkan otomatis menjadi DEC-02.',
  },
  '1-DES': {
    fixed: 'DEC-01',
    reason: 'Kode buku diformat tanggal "1-Des" oleh Sheets/Excel; dipulihkan otomatis menjadi DEC-01.',
  },
  '2-DES': {
    fixed: 'DEC-02',
    reason: 'Kode buku diformat tanggal "2-Des" oleh Sheets/Excel; dipulihkan otomatis menjadi DEC-02.',
  },
  'DEC-1': {
    fixed: 'DEC-01',
    reason: 'Normalisasi format kode buku menjadi 2 digit (DEC-01).',
  },
  'DEC-2': {
    fixed: 'DEC-02',
    reason: 'Normalisasi format kode buku menjadi 2 digit (DEC-02).',
  },
};

const BOOK_TITLE_TYPO_FIXES: Array<{ pattern: RegExp; replacement: string; reason: string }> = [
  {
    pattern: /\bSPEDD\b/gi,
    replacement: 'SPEED',
    reason: 'Perbaikan typo judul buku dari "SPEDD" menjadi "SPEED".',
  },
  {
    pattern: /\bMULTIPLE MATS\b/gi,
    replacement: 'MULTIPLE MATHS',
    reason: 'Perbaikan typo judul buku dari "MULTIPLE MATS" menjadi "MULTIPLE MATHS".',
  },
];

export function normalizeBookCode(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/\.0+$/, '')
    .replace(/\s*-\s*/g, '-')
    .replace(/\s+/g, ' ')
    .toUpperCase();
  const dateFix = EXCEL_DATE_BOOK_CODE_FIXES[cleaned];
  if (dateFix) {
    return dateFix.fixed;
  }
  return cleaned;
}

export function autoFixBookCode(raw: string): {
  value: string;
  fix: { originalValue: string; fixedValue: string; reason: string } | null;
} {
  const trimmed = raw.trim();
  const stripped = trimmed.replace(/\.0+$/, '').replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ').toUpperCase();
  const dateFix = EXCEL_DATE_BOOK_CODE_FIXES[stripped];
  if (dateFix) {
    return {
      value: dateFix.fixed,
      fix: { originalValue: trimmed, fixedValue: dateFix.fixed, reason: dateFix.reason },
    };
  }
  return { value: stripped, fix: null };
}

export function autoFixBookTitle(raw: string): {
  value: string;
  fixes: Array<{ originalValue: string; fixedValue: string; reason: string }>;
} {
  let current = raw.trim().replace(/\s+/g, ' ');
  const fixes: Array<{ originalValue: string; fixedValue: string; reason: string }> = [];
  for (const rule of BOOK_TITLE_TYPO_FIXES) {
    if (rule.pattern.test(current)) {
      const before = current;
      current = current.replace(rule.pattern, rule.replacement);
      fixes.push({ originalValue: before, fixedValue: current, reason: rule.reason });
    }
    rule.pattern.lastIndex = 0;
  }
  return { value: current, fixes };
}

export function normalizeCurriculumLanguage(raw: string): {
  value: BookLanguage | null;
  fix: { originalValue: string; fixedValue: string; reason: string } | null;
} {
  const trimmed = raw.trim();
  const key = trimmed.toLowerCase();
  if (key === 'indonesia' || key === 'id' || key === 'bahasa indonesia') {
    return { value: 'ID', fix: null };
  }
  if (key === 'english' || key === 'en') {
    return { value: 'EN', fix: null };
  }
  if (key === 'inggris') {
    return {
      value: 'EN',
      fix: {
        originalValue: trimmed,
        fixedValue: 'EN',
        reason: 'Normalisasi label bahasa tidak konsisten ("Inggris" → "EN") agar selaras dengan tab MASTER MATERI.',
      },
    };
  }
  if (key === 'bilingual') {
    return { value: 'BILINGUAL', fix: null };
  }
  return { value: null, fix: null };
}

export function mapSheetBookCategory(
  rawJenis: string,
  schoolLevel: SchoolLevel,
): {
  value: BookCategory | null;
  fix: { originalValue: string; fixedValue: string; reason: string } | null;
} {
  const trimmed = rawJenis.trim();
  const key = trimmed.toLowerCase();
  if (key === 'reguler' || key === 'regular') return { value: 'REGULAR', fix: null };
  if (key === 'bintang' || key === 'star' || key === 'star book' || key === 'star_book') {
    return { value: 'STAR_BOOK', fix: null };
  }
  if (key === 'fun book' || key === 'fun_book') return { value: 'FUN_BOOK', fix: null };
  if (key === 'serious book' || key === 'serious_book') {
    return { value: 'SERIOUS_BOOK', fix: null };
  }
  if (key === 'serius book') {
    return {
      value: 'SERIOUS_BOOK',
      fix: {
        originalValue: trimmed,
        fixedValue: 'SERIOUS_BOOK',
        reason: 'Perbaikan typo kategori buku ("Serius Book" → "SERIOUS_BOOK").',
      },
    };
  }
  if (key === 'basic') return { value: 'BASIC', fix: null };
  if (key === 'standard') return { value: 'STANDARD', fix: null };
  if (key === 'review') return { value: 'REVIEW', fix: null };
  if (!key) {
    return { value: getDefaultBookCategoryForLevel(schoolLevel), fix: null };
  }
  return { value: null, fix: null };
}

export function mapSheetTopicKind(rawJenis: string): BookTopicKind {
  const key = rawJenis.trim().toLowerCase();
  if (key === 'ehb') return 'EHB';
  if (key === 'review') return 'REVIEW';
  if (key === 'tes' || key === 'test') return 'TES';
  return 'MATERI';
}

export function parseBookCodeParts(rawCode: string): BookCodeParts {
  const code = normalizeBookCode(rawCode);
  const hyphenIndex = code.indexOf('-');
  if (hyphenIndex === -1) {
    return { subjectPrefix: code.slice(0, 15), serialNumber: null };
  }
  const prefix = code.slice(0, hyphenIndex).trim().slice(0, 15);
  const suffix = code.slice(hyphenIndex + 1).trim();
  const serialNumber = /^\d+$/.test(suffix) ? Number.parseInt(suffix, 10) : null;
  return { subjectPrefix: prefix || code.slice(0, 15), serialNumber };
}

export function getAllowedBookCategoriesForLevel(
  schoolLevel: SchoolLevel,
): readonly BookCategory[] {
  return BOOK_CATEGORIES_BY_LEVEL[schoolLevel];
}

export function getDefaultBookCategoryForLevel(schoolLevel: SchoolLevel): BookCategory {
  if (schoolLevel === 'TK') return 'SERIOUS_BOOK';
  if (schoolLevel === 'SMP') return 'BASIC';
  return 'REGULAR';
}

export function validateBookRules(input: BookRuleInput): CurriculumValidationResult {
  const allowed = getAllowedBookCategoriesForLevel(input.schoolLevel);
  if (!allowed.includes(input.category)) {
    return {
      ok: false,
      code: 'INVALID_BOOK_CATEGORY_FOR_LEVEL',
      message: `Kategori buku ${input.category} tidak valid untuk jenjang ${input.schoolLevel}.`,
    };
  }

  if (input.category === 'STAR_BOOK' && input.schoolLevel !== 'SD') {
    return {
      ok: false,
      code: 'STAR_BOOK_SD_ONLY',
      message: 'Buku Bintang (STAR_BOOK) hanya tersedia untuk jenjang SD (RB-CUR-02).',
    };
  }

  if (input.isStarBook !== (input.category === 'STAR_BOOK')) {
    return {
      ok: false,
      code: 'STAR_BOOK_FLAG_MISMATCH',
      message: 'Penanda Buku Bintang harus konsisten dengan kategori STAR_BOOK.',
    };
  }

  if (input.schoolLevel === 'TK' && input.hasEhbTest) {
    return {
      ok: false,
      code: 'TK_BOOK_NO_EHB',
      message: 'Buku jenjang TK tidak memiliki tes tertulis EHB berskor angka (RB-EVA-04).',
    };
  }

  if (input.totalPages !== null && (!Number.isInteger(input.totalPages) || input.totalPages <= 0)) {
    return {
      ok: false,
      code: 'INVALID_TOTAL_PAGES',
      message: 'Total halaman buku harus berupa bilangan bulat positif.',
    };
  }

  if (!Number.isInteger(input.sequenceOrder) || input.sequenceOrder < 1) {
    return {
      ok: false,
      code: 'INVALID_SEQUENCE_ORDER',
      message: 'Urutan buku minimal 1.',
    };
  }

  return { ok: true };
}

export function detectEhbTopicHeading(title: string): boolean {
  const normalized = title.trim();
  if (!normalized) return false;
  if (/evaluasi\s+hasil\s+belajar/i.test(normalized)) return true;
  if (/achievement\s+test/i.test(normalized)) return true;
  if (/^tes(\s+\d+)?$/i.test(normalized)) return true;
  if (/^test(\s+\d+)?$/i.test(normalized)) return true;
  return false;
}

export function deriveTopicEndPages<
  T extends { topicNumber: number; startPage: number; endPage?: number | null },
>(topics: readonly T[], totalPages?: number | null): Array<T & { endPage: number | null }> {
  const sorted = [...topics].sort((a, b) => a.topicNumber - b.topicNumber);
  return sorted.map((topic, index) => {
    const next = sorted[index + 1];
    let endPage: number | null = null;
    if (next) {
      endPage = Math.max(topic.startPage, next.startPage - 1);
    } else if (totalPages != null && totalPages >= topic.startPage) {
      endPage = totalPages;
    }
    return { ...topic, endPage };
  });
}

export function validateBookTopicsList(
  topics: readonly TopicValidationInput[],
  totalPages?: number | null,
): TopicListValidationResult {
  const seenNumbers = new Set<number>();

  for (const topic of topics) {
    if (!Number.isInteger(topic.topicNumber) || topic.topicNumber < 1) {
      return {
        ok: false,
        code: 'INVALID_TOPIC_NUMBER',
        message: 'Nomor urut submateri harus berupa bilangan bulat minimal 1.',
      };
    }
    if (seenNumbers.has(topic.topicNumber)) {
      return {
        ok: false,
        code: 'DUPLICATE_TOPIC_NUMBER',
        message: `Nomor submateri ${topic.topicNumber} terduplikasi.`,
      };
    }
    seenNumbers.add(topic.topicNumber);

    if (!Number.isInteger(topic.startPage) || topic.startPage < 1) {
      return {
        ok: false,
        code: 'INVALID_TOPIC_START_PAGE',
        message: `Halaman awal submateri #${topic.topicNumber} minimal 1.`,
      };
    }

    if (topic.endPage !== undefined && topic.endPage !== null) {
      if (!Number.isInteger(topic.endPage) || topic.endPage < topic.startPage) {
        return {
          ok: false,
          code: 'INVALID_TOPIC_END_PAGE',
          message: `Halaman akhir submateri #${topic.topicNumber} tidak boleh kurang dari halaman awal (${topic.startPage}).`,
        };
      }
      if (totalPages != null && topic.endPage > totalPages) {
        return {
          ok: false,
          code: 'TOPIC_EXCEEDS_TOTAL_PAGES',
          message: `Halaman akhir submateri #${topic.topicNumber} (${topic.endPage}) melebihi total halaman buku (${totalPages}).`,
        };
      }
    } else if (totalPages != null && topic.startPage > totalPages) {
      return {
        ok: false,
        code: 'TOPIC_EXCEEDS_TOTAL_PAGES',
        message: `Halaman awal submateri #${topic.topicNumber} (${topic.startPage}) melebihi total halaman buku (${totalPages}).`,
      };
    }
  }

  const warnings: string[] = [];
  const sorted = [...topics].sort((a, b) => a.topicNumber - b.topicNumber);
  for (let i = 0; i < sorted.length - 1; i += 1) {
    const curr = sorted[i]!;
    const next = sorted[i + 1]!;
    if (curr.endPage != null && curr.endPage >= next.startPage) {
      warnings.push(
        `Submateri #${curr.topicNumber} (s.d. hal. ${curr.endPage}) tumpang tindih dengan submateri #${next.topicNumber} (mulai hal. ${next.startPage}).`,
      );
    }
  }

  return { ok: true, warnings };
}

export function resolveTopicsForPageRange(
  topics: readonly TopicRangeInput[],
  query: { pageStart: number; pageEnd?: number | null },
): PageRangeLookupResult {
  const effectivePageStart = query.pageStart;
  const effectivePageEnd = query.pageEnd ?? query.pageStart;

  const sorted = [...topics].sort((a, b) => a.topicNumber - b.topicNumber);
  const matchedTopics: ResolvedBookTopic[] = [];
  let includesEhbSection = false;

  for (let i = 0; i < sorted.length; i += 1) {
    const topic = sorted[i]!;
    const next = sorted[i + 1];
    const effectiveEnd =
      topic.endPage != null
        ? topic.endPage
        : next
          ? Math.max(topic.startPage, next.startPage - 1)
          : Number.POSITIVE_INFINITY;

    if (topic.startPage <= effectivePageEnd && effectiveEnd >= effectivePageStart) {
      const topicKind: BookTopicKind = topic.topicKind ?? (topic.isEhbSection ? 'EHB' : 'MATERI');
      const isEhbSection = Boolean(topic.isEhbSection || topicKind === 'EHB' || topicKind === 'TES');
      if (isEhbSection) {
        includesEhbSection = true;
      }

      matchedTopics.push({
        ...(topic.id !== undefined ? { id: topic.id } : {}),
        topicNumber: topic.topicNumber,
        title: topic.title,
        startPage: topic.startPage,
        endPage: topic.endPage ?? null,
        topicKind,
        isEhbSection,
        notes: topic.notes ?? null,
      });
    }
  }

  return {
    matchedTopics,
    includesEhbSection,
    effectivePageStart,
    effectivePageEnd,
  };
}

export function evaluateStarBookEligibility(input: {
  schoolLevel: SchoolLevel;
  completedRegularBooksCount: number;
  minRegularBooks?: number;
}): StarBookEligibilityResult {
  const completed = Math.max(0, Math.floor(input.completedRegularBooksCount));
  if (input.schoolLevel !== 'SD') {
    return {
      applicable: false,
      eligible: false,
      requiredRegularBooks: 0,
      completedRegularBooks: completed,
      remainingRegularBooks: 0,
    };
  }
  const required = Math.max(
    0,
    Math.floor(input.minRegularBooks ?? DEFAULT_STAR_BOOK_MIN_REGULAR_BOOKS),
  );
  const remaining = Math.max(0, required - completed);
  return {
    applicable: true,
    eligible: completed >= required,
    requiredRegularBooks: required,
    completedRegularBooks: completed,
    remainingRegularBooks: remaining,
  };
}

export function resolveGradeCodeFromLabel(
  label: string,
): { code: string; schoolLevel: SchoolLevel } | null {
  const key = label.trim().replace(/\s+/g, ' ').toLowerCase();
  return GRADE_LABEL_TO_CODE[key] ?? null;
}

function parsePositiveInt(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (!/^\d+(\.0+)?$/.test(trimmed)) return null;
  const num = Number.parseInt(trimmed, 10);
  return Number.isInteger(num) && num > 0 ? num : null;
}

function findHeaderRow(rows: string[][], requiredTokens: string[]): number {
  for (let i = 0; i < Math.min(rows.length, 10); i += 1) {
    const line = (rows[i] ?? []).map((c) => c.trim().toLowerCase()).join('|');
    if (requiredTokens.every((tok) => line.includes(tok))) {
      return i;
    }
  }
  return -1;
}

export function parseMasterCatalogRows(input: {
  booksRows: string[][];
  topicsRows: string[][];
  applyAutoFixes?: boolean;
}): ParseMasterCatalogResult {
  const applyAutoFixes = input.applyAutoFixes !== false;
  const errors: ParsedCatalogError[] = [];
  const autoFixes: CatalogAutoFixNote[] = [];

  const bookHeaderIdx = findHeaderRow(input.booksRows, ['tingkat', 'bahasa', 'kode buku']);
  if (bookHeaderIdx === -1) {
    errors.push({
      sheet: 'MASTER_BUKU',
      rowNumber: 1,
      bookCode: null,
      message:
        'Header MASTER BUKU tidak ditemukan (wajib memiliki kolom Tingkat, Bahasa, Kode Buku).',
    });
    return { books: [], autoFixes, errors, orphanTopicsCount: 0 };
  }

  const bookMap = new Map<string, ParsedCatalogBook>();

  for (let i = bookHeaderIdx + 1; i < input.booksRows.length; i += 1) {
    const rowNumber = i + 1;
    const cols = (input.booksRows[i] ?? []).map((c) => (c ?? '').trim());
    if (cols.every((c) => !c)) continue;

    const rawGrade = cols[0] ?? '';
    const rawLang = cols[1] ?? '';
    const rawOrder = cols[2] ?? '';
    const rawCode = cols[3] ?? '';
    const rawTitle = cols[4] ?? '';
    const rawJenis = cols[5] ?? '';
    const rawPages = cols[6] ?? '';
    const rawNotes = cols[7] || null;

    const gradeInfo = resolveGradeCodeFromLabel(rawGrade);
    if (!gradeInfo) {
      errors.push({
        sheet: 'MASTER_BUKU',
        rowNumber,
        bookCode: rawCode || null,
        message: `Tingkat "${rawGrade}" tidak dikenali.`,
      });
      continue;
    }

    const langResult = normalizeCurriculumLanguage(rawLang);
    if (!langResult.value) {
      errors.push({
        sheet: 'MASTER_BUKU',
        rowNumber,
        bookCode: rawCode || null,
        message: `Bahasa "${rawLang}" tidak dikenali (gunakan Indonesia, English, atau Bilingual).`,
      });
      continue;
    }

    const codeResult = applyAutoFixes
      ? autoFixBookCode(rawCode)
      : { value: rawCode.trim().toUpperCase(), fix: null };
    if (!codeResult.value) {
      errors.push({
        sheet: 'MASTER_BUKU',
        rowNumber,
        bookCode: null,
        message: 'Kode Buku wajib diisi.',
      });
      continue;
    }
    if (codeResult.fix) {
      autoFixes.push({
        sheet: 'MASTER_BUKU',
        rowNumber,
        bookCode: codeResult.value,
        field: 'bookCode',
        ...codeResult.fix,
      });
    }

    if (langResult.fix) {
      autoFixes.push({
        sheet: 'MASTER_BUKU',
        rowNumber,
        bookCode: codeResult.value,
        field: 'bookLanguage',
        ...langResult.fix,
      });
    }

    const titleResult = applyAutoFixes
      ? autoFixBookTitle(rawTitle)
      : { value: rawTitle.trim(), fixes: [] };
    if (!titleResult.value) {
      errors.push({
        sheet: 'MASTER_BUKU',
        rowNumber,
        bookCode: codeResult.value,
        message: 'Nama / Kepanjangan Buku wajib diisi.',
      });
      continue;
    }
    for (const f of titleResult.fixes) {
      autoFixes.push({
        sheet: 'MASTER_BUKU',
        rowNumber,
        bookCode: codeResult.value,
        field: 'title',
        ...f,
      });
    }

    const catResult = mapSheetBookCategory(rawJenis, gradeInfo.schoolLevel);
    if (!catResult.value) {
      errors.push({
        sheet: 'MASTER_BUKU',
        rowNumber,
        bookCode: codeResult.value,
        message: `Jenis Buku "${rawJenis}" tidak dikenali.`,
      });
      continue;
    }
    if (catResult.fix) {
      autoFixes.push({
        sheet: 'MASTER_BUKU',
        rowNumber,
        bookCode: codeResult.value,
        field: 'category',
        ...catResult.fix,
      });
    }

    const sequenceOrder = parsePositiveInt(rawOrder);
    if (!sequenceOrder) {
      errors.push({
        sheet: 'MASTER_BUKU',
        rowNumber,
        bookCode: codeResult.value,
        message: `Urutan "${rawOrder}" harus berupa bilangan bulat positif.`,
      });
      continue;
    }

    const totalPages = rawPages ? parsePositiveInt(rawPages) : null;
    if (rawPages && !totalPages) {
      errors.push({
        sheet: 'MASTER_BUKU',
        rowNumber,
        bookCode: codeResult.value,
        message: `Total Halaman "${rawPages}" harus berupa bilangan bulat positif.`,
      });
      continue;
    }

    const key = `${gradeInfo.code}|${langResult.value}|${codeResult.value}`;
    if (bookMap.has(key)) {
      errors.push({
        sheet: 'MASTER_BUKU',
        rowNumber,
        bookCode: codeResult.value,
        message: `Duplikasi buku (${gradeInfo.code}, ${langResult.value}, ${codeResult.value}) di MASTER BUKU.`,
      });
      continue;
    }

    const parts = parseBookCodeParts(codeResult.value);
    const isStarBook = catResult.value === 'STAR_BOOK';
    const hasEhbTest = gradeInfo.schoolLevel !== 'TK';

    const ruleCheck = validateBookRules({
      schoolLevel: gradeInfo.schoolLevel,
      category: catResult.value,
      isStarBook,
      hasEhbTest,
      totalPages,
      sequenceOrder,
    });
    if (!ruleCheck.ok) {
      errors.push({
        sheet: 'MASTER_BUKU',
        rowNumber,
        bookCode: codeResult.value,
        message: ruleCheck.message,
      });
      continue;
    }

    bookMap.set(key, {
      curriculumGradeCode: gradeInfo.code,
      schoolLevel: gradeInfo.schoolLevel,
      bookLanguage: langResult.value,
      bookCode: codeResult.value,
      subjectPrefix: parts.subjectPrefix,
      serialNumber: parts.serialNumber,
      title: titleResult.value,
      category: catResult.value,
      isStarBook,
      hasEhbTest,
      totalPages,
      sequenceOrder,
      notes: rawNotes,
      topics: [],
    });
  }

  let orphanTopicsCount = 0;
  if (input.topicsRows.length > 0) {
    const topicHeaderIdx = findHeaderRow(input.topicsRows, ['tingkat', 'bahasa', 'kode buku', 'judul']);
    if (topicHeaderIdx === -1) {
      errors.push({
        sheet: 'MASTER_MATERI',
        rowNumber: 1,
        bookCode: null,
        message:
          'Header MASTER MATERI tidak ditemukan (wajib memiliki kolom Tingkat, Bahasa, Kode Buku, Judul Materi).',
      });
    } else {
      for (let i = topicHeaderIdx + 1; i < input.topicsRows.length; i += 1) {
        const rowNumber = i + 1;
        const cols = (input.topicsRows[i] ?? []).map((c) => (c ?? '').trim());
        if (cols.every((c) => !c)) continue;

        const rawGrade = cols[0] ?? '';
        const rawLang = cols[1] ?? '';
        const rawCode = cols[2] ?? '';
        const rawOrder = cols[3] ?? '';
        const rawTitle = cols[4] ?? '';
        const rawStart = cols[5] ?? '';
        const rawEnd = cols[6] ?? '';
        const rawKind = cols[7] ?? '';
        const rawNotes = cols[8] || null;

        const gradeInfo = resolveGradeCodeFromLabel(rawGrade);
        const langResult = normalizeCurriculumLanguage(rawLang);
        const codeResult = applyAutoFixes
          ? autoFixBookCode(rawCode)
          : { value: rawCode.trim().toUpperCase(), fix: null };

        if (!gradeInfo || !langResult.value || !codeResult.value) {
          errors.push({
            sheet: 'MASTER_MATERI',
            rowNumber,
            bookCode: rawCode || null,
            message: `Referensi Tingkat/Bahasa/Kode Buku tidak valid (${rawGrade} / ${rawLang} / ${rawCode}).`,
          });
          continue;
        }

        const key = `${gradeInfo.code}|${langResult.value}|${codeResult.value}`;
        const book = bookMap.get(key);
        if (!book) {
          orphanTopicsCount += 1;
          errors.push({
            sheet: 'MASTER_MATERI',
            rowNumber,
            bookCode: codeResult.value,
            message: `Submateri tidak memiliki buku induk (${gradeInfo.code}, ${langResult.value}, ${codeResult.value}) di MASTER BUKU.`,
          });
          continue;
        }

        const topicNumber = parsePositiveInt(rawOrder);
        const startPage = parsePositiveInt(rawStart);
        const endPage = rawEnd ? parsePositiveInt(rawEnd) : null;

        if (!topicNumber || !startPage || (rawEnd && !endPage)) {
          errors.push({
            sheet: 'MASTER_MATERI',
            rowNumber,
            bookCode: codeResult.value,
            message: `Urutan materi (${rawOrder}) atau rentang halaman (${rawStart}–${rawEnd}) tidak valid.`,
          });
          continue;
        }
        if (endPage !== null && endPage < startPage) {
          errors.push({
            sheet: 'MASTER_MATERI',
            rowNumber,
            bookCode: codeResult.value,
            message: `Halaman akhir (${endPage}) lebih kecil dari halaman awal (${startPage}).`,
          });
          continue;
        }
        if (!rawTitle) {
          errors.push({
            sheet: 'MASTER_MATERI',
            rowNumber,
            bookCode: codeResult.value,
            message: 'Judul Materi tidak boleh kosong.',
          });
          continue;
        }

        const topicKind = mapSheetTopicKind(rawKind);
        const isEhbSection = topicKind === 'EHB' || topicKind === 'TES';

        book.topics.push({
          topicNumber,
          title: rawTitle,
          startPage,
          endPage,
          topicKind,
          isEhbSection,
          notes: rawNotes,
        });
      }
    }
  }

  const books = Array.from(bookMap.values()).map((b) => ({
    ...b,
    topics: [...b.topics].sort((a, c) => a.topicNumber - c.topicNumber),
  }));

  return { books, autoFixes, errors, orphanTopicsCount };
}

function splitTsvLines(tsvText: string): string[][] {
  return tsvText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((line) => line.replace(/\r$/, '').split('\t').map((c) => c.trim()));
}

export function parseMasterCatalogTsvs(input: {
  booksTsv: string;
  topicsTsv: string;
  applyAutoFixes?: boolean;
}): ParseMasterCatalogResult {
  return parseMasterCatalogRows({
    booksRows: splitTsvLines(input.booksTsv),
    topicsRows: input.topicsTsv.trim() ? splitTsvLines(input.topicsTsv) : [],
    applyAutoFixes: input.applyAutoFixes,
  });
}
