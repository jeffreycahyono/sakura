import type {
  BookLanguage,
  ClassType,
  ParentRelationship,
  SchoolLevel,
  StudentGender,
  StudentStatus,
} from '../enums.js';
import { normalizeEmail } from './organization.js';
import {
  formatTodayJakartaIsoDate,
  normalizeNis,
  validateBookLanguageForLevel,
  validateInitialSakamotoGradePlacement,
} from './students.js';

export const SYNC_SOURCE_TYPES = ['GOOGLE_SHEET', 'FILE_UPLOAD', 'PASTE'] as const;
export type SyncSourceType = (typeof SYNC_SOURCE_TYPES)[number];

export const SYNC_CANONICAL_FIELDS = [
  'nis',
  'fullName',
  'nickname',
  'gender',
  'formalSchoolName',
  'grade',
  'sakamotoGrade',
  'bookLanguage',
  'classType',
  'teacher',
  'status',
  'joinedDate',
  'birthDate',
  'parentName',
  'parentEmail',
  'parentPhonePrimary',
  'parentPhoneSecondary',
  'address',
  'notes',
] as const;
export type SyncCanonicalField = (typeof SYNC_CANONICAL_FIELDS)[number];

export const SYNC_ROW_STATUSES = [
  'READY_CREATE',
  'READY_UPDATE',
  'NEEDS_CONFIRMATION',
  'NEEDS_MANUAL_FIX',
  'UNCHANGED',
  'FILTERED_OUT',
] as const;
export type SyncRowStatus = (typeof SYNC_ROW_STATUSES)[number];

export const SYNC_ISSUE_SEVERITIES = ['ERROR', 'WARNING'] as const;
export type SyncIssueSeverity = (typeof SYNC_ISSUE_SEVERITIES)[number];

export const SYNC_AUTO_FIX_SOURCES = ['RULE', 'AI'] as const;
export type SyncAutoFixSource = (typeof SYNC_AUTO_FIX_SOURCES)[number];

export const SYNC_CONFIRMATION_SEVERITIES = ['HIGH', 'MEDIUM'] as const;
export type SyncConfirmationSeverity = (typeof SYNC_CONFIRMATION_SEVERITIES)[number];

export type StudentSyncColumnMapping = Partial<Record<SyncCanonicalField, string | null>>;

export interface SyncFieldAutoFix {
  field: string;
  code: string;
  originalValue: string | null;
  fixedValue: string | null;
  reason: string;
  source: SyncAutoFixSource;
}

export interface SyncRowIssue {
  field: string;
  code: string;
  severity: SyncIssueSeverity;
  message: string;
  fixableHint?: string | null;
}

export interface SyncRowConfirmation {
  code: string;
  field: string;
  message: string;
  severity: SyncConfirmationSeverity;
  currentValue?: string | null;
  proposedValue?: string | null;
}

export interface SyncFieldDiff {
  field: string;
  label: string;
  before: string | null;
  after: string | null;
}

export interface SyncParentMemberDraft {
  fullName: string;
  phoneWhatsapp: string | null;
  email: string | null;
  relationship: ParentRelationship;
  isPrimaryContact: boolean;
  receiveWaNotifications: boolean;
}

export interface SyncStudentDraft {
  nis: string | null;
  fullName: string;
  nickname: string | null;
  gender: StudentGender | null;
  birthDate: string | null;
  formalSchoolName: string | null;
  schoolLevel: SchoolLevel | null;
  formalSchoolGrade: string | null;
  activeSakamotoGradeId: string | null;
  activeSakamotoGradeCode: string | null;
  bookLanguage: BookLanguage | null;
  classType: ClassType;
  status: StudentStatus;
  joinedDate: string | null;
  primaryTeacherId: string | null;
  primaryTeacherLabel: string | null;
  isUptExempt: boolean;
  uptNotes: string | null;
  existingParentId: string | null;
  householdFamilyLabel: string | null;
  phoneSecondary: string | null;
  address: string | null;
  notes: string | null;
  parentMembers: SyncParentMemberDraft[];
}

export interface SyncParentResolution {
  mode:
    | 'CREATE_NEW_HOUSEHOLD'
    | 'LINK_EXISTING_HOUSEHOLD'
    | 'GROUP_WITH_BATCH_ROW'
    | 'KEEP_STUDENT_HOUSEHOLD';
  parentId?: string | null;
  anchorRowNumber?: number | null;
  householdLabel?: string | null;
  siblingNames: string[];
}

export interface SyncPreviewRow {
  rowNumber: number;
  rawCells: Record<string, string>;
  status: SyncRowStatus;
  action: 'CREATE' | 'UPDATE' | 'UNCHANGED' | 'SKIP';
  matchedStudentId: string | null;
  matchMethod: 'NIS' | 'NAME_AND_CONTACT' | null;
  parentResolution: SyncParentResolution;
  draft: SyncStudentDraft;
  autoFixes: SyncFieldAutoFix[];
  errors: SyncRowIssue[];
  warnings: SyncRowIssue[];
  confirmations: SyncRowConfirmation[];
  changes: SyncFieldDiff[];
  aiCleaned: boolean;
}

export interface SyncCurriculumGradeRef {
  id: string;
  code: string;
  name: string;
  schoolLevel: SchoolLevel;
  gradeOrder: number;
}

export interface SyncTeacherRef {
  id: string;
  fullName: string;
  nickname: string | null;
  isActive: boolean;
}

export interface SyncExistingStudentRef {
  id: string;
  parentId: string;
  nis: string | null;
  fullName: string;
  nickname: string | null;
  gender: StudentGender | null;
  birthDate: string | null;
  formalSchoolName: string | null;
  schoolLevel: SchoolLevel;
  formalSchoolGrade: string;
  activeSakamotoGradeId: string;
  activeSakamotoGradeCode: string;
  bookLanguage: BookLanguage;
  classType: ClassType;
  status: StudentStatus;
  joinedDate: string;
  primaryTeacherId: string | null;
  deletedAt: string | null;
}

export interface SyncExistingParentMemberRef {
  id: string;
  userId: string;
  fullName: string;
  phoneWhatsapp: string | null;
  email: string | null;
  relationship: ParentRelationship;
  isPrimaryContact: boolean;
  receiveWaNotifications: boolean;
  lastLoginAt: string | null;
}

export interface SyncExistingParentRef {
  id: string;
  familyLabel: string | null;
  phoneSecondary: string | null;
  address: string | null;
  notes: string | null;
  members: SyncExistingParentMemberRef[];
  studentNames: string[];
}

export interface SyncExternalConflicts {
  nises: Set<string>;
  phones: Map<string, 'STAFF' | 'OTHER_BRANCH_PARENT'>;
  emails: Map<string, 'STAFF' | 'OTHER_BRANCH_PARENT'>;
}

export interface SyncRowOverride {
  nis?: string | null;
  fullName?: string;
  nickname?: string | null;
  gender?: StudentGender | null;
  birthDate?: string | null;
  formalSchoolName?: string | null;
  schoolLevel?: SchoolLevel;
  formalSchoolGrade?: string;
  activeSakamotoGradeId?: string;
  bookLanguage?: BookLanguage;
  classType?: ClassType;
  status?: StudentStatus;
  joinedDate?: string | null;
  primaryTeacherId?: string | null;
  existingParentId?: string | null;
  householdFamilyLabel?: string | null;
  phoneSecondary?: string | null;
  address?: string | null;
  notes?: string | null;
  parentMembers?: SyncParentMemberDraft[];
  keepExistingParentContact?: boolean;
  skipRow?: boolean;
}

export interface SyncAiCleanedRowPatch {
  fullName?: string | null;
  nickname?: string | null;
  gender?: StudentGender | null;
  birthDate?: string | null;
  formalSchoolGrade?: string | null;
  bookLanguage?: BookLanguage | null;
  classType?: ClassType | null;
  status?: StudentStatus | null;
  joinedDate?: string | null;
  primaryTeacherName?: string | null;
  address?: string | null;
  phoneSecondary?: string | null;
  parentMembers?: Array<{
    fullName: string;
    phoneWhatsapp?: string | null;
    email?: string | null;
    relationship?: ParentRelationship;
  }>;
  explanation?: string | null;
}

export interface SyncMissingInSheetStudent {
  id: string;
  nis: string | null;
  fullName: string;
  nickname: string | null;
  formalSchoolGrade: string;
  activeSakamotoGradeCode: string;
  primaryTeacherLabel: string | null;
  status: StudentStatus;
  parentName: string | null;
  parentPhoneWhatsapp: string | null;
}

export interface SyncPreviewSummary {
  totalRows: number;
  readyCreate: number;
  readyUpdate: number;
  needsConfirmation: number;
  needsManualFix: number;
  unchanged: number;
  filteredOut: number;
  autoFixedRows: number;
  totalAutoFixes: number;
  siblingGroupedRows: number;
  aiCleanedRows: number;
  missingInSheetCount: number;
}

export interface StudentSyncPreviewResult {
  rows: SyncPreviewRow[];
  summary: SyncPreviewSummary;
  dirtyRowNumbersForAi: number[];
  missingInSheet: SyncMissingInSheetStudent[];
}

// ---------------------------------------------------------------------------
// 1. Google Sheets URL parser
// ---------------------------------------------------------------------------

const SPREADSHEET_ID_REGEX = /^[a-zA-Z0-9-_]{15,120}$/;

export function parseGoogleSheetUrl(
  input: string,
): { spreadsheetId: string; gid: string | null } | null {
  const trimmed = input.trim();
  if (trimmed.length === 0) return null;

  if (SPREADSHEET_ID_REGEX.test(trimmed)) {
    return { spreadsheetId: trimmed, gid: null };
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  if (url.hostname !== 'docs.google.com') {
    return null;
  }

  const match = /^\/spreadsheets\/d\/([a-zA-Z0-9-_]{15,120})(?:\/|$)/.exec(url.pathname);
  if (!match || !match[1]) {
    return null;
  }

  let gid = url.searchParams.get('gid');
  if (!gid && url.hash) {
    const hashMatch = /gid=(\d+)/.exec(url.hash);
    if (hashMatch?.[1]) {
      gid = hashMatch[1];
    }
  }

  return {
    spreadsheetId: match[1],
    gid: gid && /^\d+$/.test(gid) ? gid : null,
  };
}

// ---------------------------------------------------------------------------
// 2. Delimited table parser (CSV / TSV / Paste, RFC 4180)
// ---------------------------------------------------------------------------

function detectDelimiter(sample: string): '\t' | ',' | ';' {
  const firstLines = sample.split(/\r?\n/).slice(0, 5).join('\n');
  let tabs = 0;
  let commas = 0;
  let semis = 0;
  let inQuotes = false;

  for (let i = 0; i < firstLines.length; i++) {
    const ch = firstLines[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes) {
      if (ch === '\t') tabs++;
      else if (ch === ',') commas++;
      else if (ch === ';') semis++;
    }
  }

  if (tabs >= commas && tabs >= semis && tabs > 0) return '\t';
  if (semis > commas && semis > 0) return ';';
  return ',';
}

function parseCsvRecords(text: string, delimiter: string): string[][] {
  const records: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i] ?? '';
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i++;
      row.push(field.trim());
      records.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field.trim());
      records.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    records.push(row);
  }

  return records;
}

export function columnIndexToLetter(index: number): string {
  let n = Math.max(0, Math.floor(index));
  let result = '';
  do {
    result = String.fromCharCode(65 + (n % 26)) + result;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return result;
}

export function formatHeaderWithColumnLetter(rawHeader: string, colIndex: number): string {
  const letter = columnIndexToLetter(colIndex);
  const trimmed = rawHeader.trim().replace(/\s+\[[A-Z]+\]$/, '');
  return trimmed.length > 0 ? `${trimmed} [${letter}]` : `Kolom [${letter}]`;
}

export function formatHeadersWithColumnLetters(rawHeaders: string[]): string[] {
  return rawHeaders.map((h, idx) => formatHeaderWithColumnLetter(h, idx));
}

function normalizeHeaderKey(header: string): string {
  return header
    .replace(/\s+\[[A-Z]+\]\s*$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function isLikelyDataValue(cell: string): boolean {
  const trimmed = cell.trim();
  if (!trimmed) return false;
  if (/^\+?\d[\d\s\-()]{5,}$/.test(trimmed)) return true; // phone or long number
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return true; // ISO date
  if (/^\d{1,2}[\-\/][A-Za-z0-9]{2,3}[\-\/]\d{2,4}$/.test(trimmed)) return true; // date
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return true; // email
  if (/^\d+([.,]\d+)?$/.test(trimmed)) return true; // pure number
  return false;
}

/**
 * Auto-detects the 1-indexed header row inside a spreadsheet matrix (scanning up to `maxScanRows`).
 * Handles branch Google Sheets where rows 1..6 contain report titles, metadata, or blank spacers.
 */
export function detectHeaderRowIndex(matrix: string[][], maxScanRows = 20): number {
  if (matrix.length === 0) return 1;
  const limit = Math.min(matrix.length, Math.max(1, maxScanRows));

  const allSynonyms = Object.values(HEADER_SYNONYMS).flat();
  const exactSynonymSet = new Set(allSynonyms);

  let bestRowIdx = 0;
  let bestScore = Number.NEGATIVE_INFINITY;

  for (let r = 0; r < limit; r++) {
    const row = matrix[r] ?? [];
    const nonEmpty = row.map((c) => (c ?? '').trim()).filter((c) => c.length > 0);
    if (nonEmpty.length === 0) continue;

    let synonymHits = 0;
    let exactHits = 0;
    let dataLikeCount = 0;
    let textLabelCount = 0;
    const uniqueNorms = new Set<string>();

    for (const cell of nonEmpty) {
      if (isLikelyDataValue(cell)) {
        dataLikeCount++;
        continue;
      }
      const norm = normalizeHeaderKey(cell);
      if (!norm) continue;
      uniqueNorms.add(norm);
      if (cell.length <= 45) textLabelCount++;

      if (exactSynonymSet.has(norm)) {
        exactHits++;
        synonymHits++;
      } else if (allSynonyms.some((syn) => syn.length >= 4 && norm.includes(syn))) {
        synonymHits++;
      }
    }

    // Score formula:
    // - Strongly reward exact header keyword matches (NIS, Nama, Tingkat, Tipe Kelas, Guru, Status, etc.)
    // - Reward rows with multiple distinct short text labels
    // - Penalize single-cell title banners and rows full of numbers/dates/emails/phones
    let score =
      exactHits * 8 +
      (synonymHits - exactHits) * 4 +
      uniqueNorms.size * 1.5 +
      textLabelCount * 0.5 -
      dataLikeCount * 4;

    if (nonEmpty.length <= 2) {
      score -= 10;
    }

    if (score > bestScore) {
      bestScore = score;
      bestRowIdx = r;
    }
  }

  return bestRowIdx + 1;
}

export function parseDelimitedTable(
  rawText: string,
  headerRowIndex?: number,
): {
  headers: string[];
  rows: string[][];
  delimiter: '\t' | ',' | ';';
  detectedHeaderRowIndex: number;
} {
  const stripped = rawText.replace(/^\uFEFF/, '');
  const delimiter = detectDelimiter(stripped);
  const allRecords = parseCsvRecords(stripped, delimiter);

  const detectedHeaderRowIndex =
    headerRowIndex && headerRowIndex >= 1
      ? Math.min(headerRowIndex, Math.max(1, allRecords.length))
      : detectHeaderRowIndex(allRecords);

  const safeHeaderIdx = Math.max(0, detectedHeaderRowIndex - 1);
  const rawHeaders = allRecords[safeHeaderIdx] ?? [];
  const dataRecords = allRecords
    .slice(safeHeaderIdx + 1)
    .filter((r) => r.some((cell) => cell.trim().length > 0));

  const maxCols = Math.max(
    rawHeaders.length,
    ...dataRecords.map((r) => r.length),
  );
  const paddedHeaders = Array.from({ length: maxCols }, (_, idx) => rawHeaders[idx] ?? '');
  const headers = formatHeadersWithColumnLetters(paddedHeaders);
  const rows = dataRecords.map((r) => headers.map((_, idx) => (r[idx] ?? '').trim()));

  return { headers, rows, delimiter, detectedHeaderRowIndex };
}

// ---------------------------------------------------------------------------
// 3. Column Mapping Heuristic (ID + EN synonyms)
// ---------------------------------------------------------------------------

const HEADER_SYNONYMS: Record<SyncCanonicalField, readonly string[]> = {
  nis: ['nis', 'student id', 'no induk', 'nomor induk', 'id siswa', 'kode siswa'],
  fullName: ['nama lengkap', 'nama siswa', 'student name', 'full name', 'nama anak', 'nama'],
  nickname: ['nama pendek', 'nama panggilan', 'panggilan', 'nickname', 'short name'],
  gender: ['l p', 'lp', 'jenis kelamin', 'kelamin', 'gender', 'sex'],
  formalSchoolName: ['asal sekolah', 'nama sekolah', 'sekolah formal', 'sekolah', 'school', 'school name'],
  sakamotoGrade: ['tingkat sakamoto', 'sakamoto grade', 'level sakamoto', 'tingkat buku'],
  grade: ['tingkat', 'kelas', 'grade', 'level', 'jenjang'],
  bookLanguage: ['versi buku', 'bahasa buku', 'bahasa', 'book language', 'language', 'lang'],
  classType: ['tipe kelas', 'jenis kelas', 'class type', 'program', 'kategori kelas'],
  teacher: ['guru', 'nama guru', 'guru utama', 'primary teacher', 'teacher name', 'teacher'],
  status: ['status', 'status siswa', 'student status', 'keanggotaan'],
  joinedDate: ['bulan masuk', 'tanggal masuk', 'tgl masuk', 'join date', 'joined date', 'enrolled'],
  birthDate: ['tanggal lahir', 'tgl lahir', 'birth date', 'birthdate', 'dob', 'date of birth'],
  parentEmail: ['email orang tua', 'email ortu', 'email wali', 'parent email', 'email'],
  parentPhoneSecondary: [
    'no tlp orang tua 2',
    'no telp orang tua 2',
    'no hp ortu 2',
    'no wa ortu 2',
    'parent phone 2',
    'secondary phone',
    'telepon 2',
    'hp 2',
    'wa 2',
  ],
  parentPhonePrimary: [
    'no tlp orang tua',
    'no telp orang tua',
    'no tlp ortu',
    'no telp ortu',
    'no wa orang tua',
    'no wa ortu',
    'no hp ortu',
    'parent wa',
    'parent phone',
    'whatsapp',
    'no wa',
    'no hp',
    'phone',
    'telepon',
  ],
  parentName: [
    'nama orang tua',
    'nama ortu',
    'nama wali',
    'orang tua',
    'parent name',
    'guardian name',
    'guardian',
    'wali',
  ],
  address: ['alamat', 'domisili', 'address'],
  notes: ['catatan', 'keterangan', 'notes', 'note'],
};

const MAPPING_PRIORITY_ORDER: readonly SyncCanonicalField[] = [
  'parentPhoneSecondary',
  'parentPhonePrimary',
  'parentEmail',
  'parentName',
  'sakamotoGrade',
  'formalSchoolName',
  'nis',
  'nickname',
  'fullName',
  'gender',
  'grade',
  'bookLanguage',
  'classType',
  'teacher',
  'status',
  'joinedDate',
  'birthDate',
  'address',
  'notes',
];

export function inferColumnMappingHeuristic(headers: string[]): StudentSyncColumnMapping {
  const mapping: StudentSyncColumnMapping = {};
  const usedHeaders = new Set<string>();
  const normalizedPairs = headers.map((raw) => ({ raw, norm: normalizeHeaderKey(raw) }));

  // Pass 1: exact match
  for (const field of MAPPING_PRIORITY_ORDER) {
    const synonyms = HEADER_SYNONYMS[field];
    const hit = normalizedPairs.find(
      (p) => !usedHeaders.has(p.raw) && synonyms.includes(p.norm),
    );
    if (hit) {
      mapping[field] = hit.raw;
      usedHeaders.add(hit.raw);
    }
  }

  // Pass 2: prefix / substring match for remaining fields
  for (const field of MAPPING_PRIORITY_ORDER) {
    if (mapping[field]) continue;
    const synonyms = HEADER_SYNONYMS[field];
    const hit = normalizedPairs.find(
      (p) =>
        !usedHeaders.has(p.raw) &&
        synonyms.some((syn) => syn.length >= 4 && (p.norm.includes(syn) || syn.includes(p.norm))),
    );
    if (hit) {
      mapping[field] = hit.raw;
      usedHeaders.add(hit.raw);
    }
  }

  return mapping;
}

// ---------------------------------------------------------------------------
// 4. Pure field normalizers & auto-fix helpers
// ---------------------------------------------------------------------------

const PLACEHOLDER_VALUES = new Set(['-', '--', '---', '0', 'n/a', '#n/a', 'na', 'null', 'none', 'nil']);
const EMAIL_LIKE_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const E164_REGEX = /^\+[1-9]\d{7,15}$/;

export function cleanOptionalPlaceholder(
  raw: string | null | undefined,
  field: string,
): { value: string | null; autoFixes: SyncFieldAutoFix[] } {
  if (raw == null) return { value: null, autoFixes: [] };
  const trimmed = raw.trim();
  if (trimmed.length === 0) return { value: null, autoFixes: [] };
  if (PLACEHOLDER_VALUES.has(trimmed.toLowerCase())) {
    return {
      value: null,
      autoFixes: [
        {
          field,
          code: 'EMPTY_PLACEHOLDER_CLEARED',
          originalValue: trimmed,
          fixedValue: null,
          reason: `Nilai penanda kosong "${trimmed}" dibersihkan menjadi kosong.`,
          source: 'RULE',
        },
      ],
    };
  }
  return { value: trimmed, autoFixes: [] };
}

function detectRelationshipHint(label: string): ParentRelationship | null {
  const lower = label.toLowerCase();
  if (/(papi|papa|ayah|bapak|dad|father|daddy)/.test(lower)) return 'FATHER';
  if (/(mami|mama|ibu|bunda|mom|mother|mommy)/.test(lower)) return 'MOTHER';
  if (/(wali|guardian|tante|om|nenek|kakek|grandma|grandpa)/.test(lower)) return 'GUARDIAN';
  return null;
}

export function normalizeSyncPhone(
  raw: string | null | undefined,
  field: string,
): {
  value: string | null;
  relationshipHint: ParentRelationship | null;
  autoFixes: SyncFieldAutoFix[];
  errors: SyncRowIssue[];
} {
  const cleaned = cleanOptionalPlaceholder(raw, field);
  if (cleaned.value === null) {
    return { value: null, relationshipHint: null, autoFixes: cleaned.autoFixes, errors: [] };
  }

  const original = cleaned.value;
  let working = original;
  const autoFixes: SyncFieldAutoFix[] = [];
  let relationshipHint: ParentRelationship | null = null;

  // Strip leading spreadsheet formula/text markers like `=+62...` or `'0812...`
  if (/^[=']+/.test(working)) {
    working = working.replace(/^[=']+/, '').trim();
    autoFixes.push({
      field,
      code: 'PHONE_FORMULA_STRIPPED',
      originalValue: original,
      fixedValue: working,
      reason: 'Awalan formula/petik Google Sheets pada nomor telepon dihapus otomatis.',
      source: 'RULE',
    });
  }

  // Extract trailing role notes e.g. `087822000078 (papi)` or `087822000078 - ayah`
  const parenMatch = /\(([^)]+)\)/.exec(working);
  if (parenMatch?.[1]) {
    const hint = detectRelationshipHint(parenMatch[1]);
    if (hint) {
      relationshipHint = hint;
    }
    working = working.replace(/\([^)]*\)/g, '').trim();
    autoFixes.push({
      field,
      code: 'SECONDARY_PHONE_ROLE_PARSED',
      originalValue: original,
      fixedValue: working,
      reason: hint
        ? `Label peran "${parenMatch[1].trim()}" dikenali sebagai ${hint === 'FATHER' ? 'Ayah' : hint === 'MOTHER' ? 'Ibu' : 'Wali'}.`
        : `Catatan "${parenMatch[1].trim()}" dipisahkan dari nomor telepon.`,
      source: 'RULE',
    });
  } else {
    const alphaParts = working.match(/[a-zA-Z]{2,}/g);
    if (alphaParts) {
      const hint = detectRelationshipHint(alphaParts.join(' '));
      if (hint) {
        relationshipHint = hint;
        working = working.replace(/[a-zA-Z]+/g, '').trim();
        autoFixes.push({
          field,
          code: 'SECONDARY_PHONE_ROLE_PARSED',
          originalValue: original,
          fixedValue: working,
          reason: `Label peran "${alphaParts.join(' ')}" dipisahkan dari nomor telepon.`,
          source: 'RULE',
        });
      }
    }
  }

  const hasPlus = working.startsWith('+');
  const digits = working.replace(/\D/g, '');
  let normalized: string | null = null;
  if (digits.length > 0) {
    if (hasPlus) normalized = `+${digits}`;
    else if (digits.startsWith('0')) normalized = `+62${digits.slice(1)}`;
    else if (digits.startsWith('62')) normalized = `+${digits}`;
    else if (digits.length >= 8 && digits.startsWith('8')) normalized = `+62${digits}`;
    else normalized = `+${digits}`;
  }

  if (!normalized || !E164_REGEX.test(normalized)) {
    return {
      value: null,
      relationshipHint,
      autoFixes,
      errors: [
        {
          field,
          code: 'INVALID_PHONE_FORMAT',
          severity: 'ERROR',
          message: `Nomor telepon "${original}" tidak valid. Gunakan format 08xx atau +628xx (9–15 digit).`,
          fixableHint: 'Perbaiki nomor WhatsApp di form edit baris ini.',
        },
      ],
    };
  }

  if (normalized !== original && !autoFixes.some((f) => f.code === 'PHONE_FORMULA_STRIPPED')) {
    autoFixes.push({
      field,
      code: 'PHONE_NORMALIZED_E164',
      originalValue: original,
      fixedValue: normalized,
      reason: 'Format nomor WhatsApp diseragamkan ke standar E.164 (+62...).',
      source: 'RULE',
    });
  } else if (
    autoFixes.some((f) => f.code === 'PHONE_FORMULA_STRIPPED') &&
    normalized !== working
  ) {
    autoFixes.push({
      field,
      code: 'PHONE_NORMALIZED_E164',
      originalValue: working,
      fixedValue: normalized,
      reason: 'Format nomor WhatsApp diseragamkan ke standar E.164 (+62...).',
      source: 'RULE',
    });
  }

  return { value: normalized, relationshipHint, autoFixes, errors: [] };
}

function titleCaseName(value: string): string {
  return value
    .split(/\s+/)
    .filter((w) => w.length > 0)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function inferNameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? 'Wali';
  const cleaned = local
    .replace(/[._-]+/g, ' ')
    .replace(/\d+/g, '')
    .trim();
  if (cleaned.length < 2) return 'Wali Murid';
  return titleCaseName(cleaned);
}

export function normalizeSyncParentContacts(input: {
  parentNameRaw: string | null | undefined;
  parentEmailRaw: string | null | undefined;
  primaryPhoneRaw: string | null | undefined;
  secondaryPhoneRaw: string | null | undefined;
  studentNickname: string | null | undefined;
}): {
  members: SyncParentMemberDraft[];
  phoneSecondary: string | null;
  autoFixes: SyncFieldAutoFix[];
  warnings: SyncRowIssue[];
  errors: SyncRowIssue[];
} {
  const autoFixes: SyncFieldAutoFix[] = [];
  const warnings: SyncRowIssue[] = [];
  const errors: SyncRowIssue[] = [];

  const nameClean = cleanOptionalPlaceholder(input.parentNameRaw, 'parentName');
  const emailClean = cleanOptionalPlaceholder(input.parentEmailRaw, 'parentEmail');
  autoFixes.push(...nameClean.autoFixes, ...emailClean.autoFixes);

  let rawName = nameClean.value;
  let primaryEmail: string | null = normalizeEmail(emailClean.value);

  if (primaryEmail && !EMAIL_LIKE_REGEX.test(primaryEmail)) {
    errors.push({
      field: 'parentEmail',
      code: 'INVALID_PARENT_EMAIL',
      severity: 'ERROR',
      message: `Format email orang tua "${emailClean.value}" tidak valid.`,
      fixableHint: 'Perbaiki alamat email atau kosongkan.',
    });
    primaryEmail = null;
  }

  // Edge case: email typed into "Nama Orang Tua" column (e.g. novita.esther@gmail.com)
  if (rawName && EMAIL_LIKE_REGEX.test(rawName)) {
    const extracted = normalizeEmail(rawName);
    const inferred = extracted ? inferNameFromEmail(extracted) : 'Wali Murid';
    autoFixes.push({
      field: 'parentName',
      code: 'EMAIL_EXTRACTED_FROM_PARENT_NAME',
      originalValue: rawName,
      fixedValue: `${inferred} (${extracted})`,
      reason: 'Email ditemukan di kolom Nama Orang Tua dan dipindahkan otomatis ke field email.',
      source: 'RULE',
    });
    warnings.push({
      field: 'parentName',
      code: 'PARENT_NAME_INFERRED_FROM_EMAIL',
      severity: 'WARNING',
      message: `Nama wali "${inferred}" ditebak dari email "${extracted}". Mohon verifikasi nama lengkap wali.`,
    });
    if (!primaryEmail) {
      primaryEmail = extracted;
    }
    rawName = inferred;
  }

  const primaryPhoneRes = normalizeSyncPhone(input.primaryPhoneRaw, 'parentPhonePrimary');
  const secondaryPhoneRes = normalizeSyncPhone(input.secondaryPhoneRaw, 'parentPhoneSecondary');
  autoFixes.push(...primaryPhoneRes.autoFixes, ...secondaryPhoneRes.autoFixes);
  errors.push(...primaryPhoneRes.errors);

  // Secondary phone invalid non-placeholder becomes warning rather than blocking valid primary contact
  for (const err of secondaryPhoneRes.errors) {
    warnings.push({
      ...err,
      severity: 'WARNING',
      message: `Nomor telepon kedua tidak valid dan diabaikan: ${err.message}`,
    });
  }

  const primaryPhone = primaryPhoneRes.value;
  const secondaryPhone = secondaryPhoneRes.value;

  const members: SyncParentMemberDraft[] = [];
  let remainingPhoneSecondary: string | null = null;

  // Edge case: dual parent names separated by `/` or `&` (e.g. `Suryanti / Kalimin`)
  const splitNames =
    rawName && /[\/&]/.test(rawName)
      ? rawName
          .split(/[\/&]/)
          .map((s) => s.trim())
          .filter((s) => s.length >= 2)
      : null;

  if (splitNames && splitNames.length >= 2 && primaryPhone && secondaryPhone && secondaryPhone !== primaryPhone) {
    const firstName = splitNames[0]!;
    const secondName = splitNames[1]!;
    members.push({
      fullName: firstName,
      phoneWhatsapp: primaryPhone,
      email: primaryEmail,
      relationship: detectRelationshipHint(firstName) ?? 'GUARDIAN',
      isPrimaryContact: true,
      receiveWaNotifications: true,
    });
    members.push({
      fullName: secondName,
      phoneWhatsapp: secondaryPhone,
      email: null,
      relationship: secondaryPhoneRes.relationshipHint ?? detectRelationshipHint(secondName) ?? 'GUARDIAN',
      isPrimaryContact: false,
      receiveWaNotifications: true,
    });
    autoFixes.push({
      field: 'parentName',
      code: 'DUAL_PARENT_SPLIT',
      originalValue: rawName,
      fixedValue: `${firstName} & ${secondName}`,
      reason: 'Dua nama wali dipisahkan menjadi 2 akun wali terpisah dalam satu keluarga.',
      source: 'RULE',
    });
  } else {
    if (primaryPhone || rawName || primaryEmail) {
      members.push({
        fullName: rawName ?? '',
        phoneWhatsapp: primaryPhone,
        email: primaryEmail,
        relationship: primaryPhoneRes.relationshipHint ?? (rawName ? detectRelationshipHint(rawName) : null) ?? 'GUARDIAN',
        isPrimaryContact: true,
        receiveWaNotifications: true,
      });
    }

    if (secondaryPhone && secondaryPhone !== primaryPhone) {
      if (secondaryPhoneRes.relationshipHint) {
        const labelPrefix =
          secondaryPhoneRes.relationshipHint === 'FATHER'
            ? 'Ayah'
            : secondaryPhoneRes.relationshipHint === 'MOTHER'
              ? 'Ibu'
              : 'Wali';
        const childLabel = input.studentNickname?.trim() || 'Siswa';
        const inferredSecondName = `${labelPrefix} ${childLabel}`;
        members.push({
          fullName: inferredSecondName,
          phoneWhatsapp: secondaryPhone,
          email: null,
          relationship: secondaryPhoneRes.relationshipHint,
          isPrimaryContact: false,
          receiveWaNotifications: true,
        });
        warnings.push({
          field: 'parentPhoneSecondary',
          code: 'SECONDARY_MEMBER_NAME_INFERRED',
          severity: 'WARNING',
          message: `Akun wali kedua dibuat dengan nama sementara "${inferredSecondName}". Anda dapat mengubahnya kapan saja.`,
        });
      } else {
        remainingPhoneSecondary = secondaryPhone;
      }
    }
  }

  return {
    members,
    phoneSecondary: remainingPhoneSecondary,
    autoFixes,
    warnings,
    errors,
  };
}

export function normalizeSyncGrade(raw: string | null | undefined): {
  value: { schoolLevel: SchoolLevel; formalSchoolGrade: string; gradeCode: string } | null;
  autoFixes: SyncFieldAutoFix[];
  errors: SyncRowIssue[];
} {
  const cleaned = cleanOptionalPlaceholder(raw, 'grade');
  if (cleaned.value === null) {
    return {
      value: null,
      autoFixes: cleaned.autoFixes,
      errors: [
        {
          field: 'grade',
          code: 'INVALID_OR_MISSING_GRADE',
          severity: 'ERROR',
          message: 'Tingkat / kelas siswa wajib diisi (TK, Grade 1–9).',
          fixableHint: 'Pilih jenjang dan kelas formal pada form edit baris.',
        },
      ],
    };
  }

  const original = cleaned.value;
  const norm = original.toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
  const autoFixes: SyncFieldAutoFix[] = [];

  if (/^(TK|TK A|TK B|TKA|TKB|KINDER|KINDERGARTEN|PAUD)$/.test(norm)) {
    const val = { schoolLevel: 'TK' as const, formalSchoolGrade: 'TK', gradeCode: 'TK' };
    if (original !== 'TK') {
      autoFixes.push({
        field: 'grade',
        code: 'GRADE_NORMALIZED',
        originalValue: original,
        fixedValue: 'TK',
        reason: 'Format tingkat diseragamkan ke "TK".',
        source: 'RULE',
      });
    }
    return { value: val, autoFixes, errors: [] };
  }

  let gradeNum: number | null = null;
  const gradeMatch = /^(?:GRADE|G|SD|KELAS|KLS|P|PRIMARY)\s*([1-9])$/.exec(norm);
  if (gradeMatch?.[1]) {
    gradeNum = Number(gradeMatch[1]);
  } else {
    const smpMatch = /^SMP\s*([1-37-9])$/.exec(norm);
    if (smpMatch?.[1]) {
      const n = Number(smpMatch[1]);
      gradeNum = n <= 3 ? n + 6 : n;
    } else if (/^[1-9]$/.test(norm)) {
      gradeNum = Number(norm);
    }
  }

  if (gradeNum !== null && gradeNum >= 1 && gradeNum <= 9) {
    const schoolLevel: SchoolLevel = gradeNum <= 6 ? 'SD' : 'SMP';
    const formalSchoolGrade = `Grade ${gradeNum}`;
    const gradeCode = `${schoolLevel}_G${gradeNum}`;
    if (original !== formalSchoolGrade) {
      autoFixes.push({
        field: 'grade',
        code: 'GRADE_NORMALIZED',
        originalValue: original,
        fixedValue: formalSchoolGrade,
        reason: `Format kelas "${original}" diseragamkan ke "${formalSchoolGrade}" (${schoolLevel}).`,
        source: 'RULE',
      });
    }
    return { value: { schoolLevel, formalSchoolGrade, gradeCode }, autoFixes, errors: [] };
  }

  return {
    value: null,
    autoFixes,
    errors: [
      {
        field: 'grade',
        code: 'INVALID_OR_MISSING_GRADE',
        severity: 'ERROR',
        message: `Format tingkat "${original}" tidak dikenali. Gunakan TK atau Grade 1–9.`,
        fixableHint: 'Pilih jenjang & kelas yang sesuai pada form edit baris.',
      },
    ],
  };
}

export function normalizeSyncBookLanguage(
  raw: string | null | undefined,
  schoolLevel: SchoolLevel | null,
): {
  value: BookLanguage | null;
  autoFixes: SyncFieldAutoFix[];
  errors: SyncRowIssue[];
} {
  const cleaned = cleanOptionalPlaceholder(raw, 'bookLanguage');
  const autoFixes: SyncFieldAutoFix[] = [...cleaned.autoFixes];
  if (cleaned.value === null) {
    const fallback: BookLanguage = schoolLevel === 'TK' ? 'BILINGUAL' : 'ID';
    return { value: fallback, autoFixes, errors: [] };
  }

  const original = cleaned.value;
  const norm = original.toLowerCase().replace(/[^a-z]+/g, ' ').trim();
  let lang: BookLanguage | null = null;

  if (/(bilingual|dwibahasa|id en|bi)/.test(norm)) {
    lang = 'BILINGUAL';
  } else if (/(inggris|english|\ben\b|\beng\b)/.test(norm)) {
    lang = 'EN';
  } else if (/(indonesia|\bid\b|\bind\b|\bb indo\b|\bbind\b)/.test(norm)) {
    lang = 'ID';
  }

  if (!lang) {
    return {
      value: null,
      autoFixes,
      errors: [
        {
          field: 'bookLanguage',
          code: 'INVALID_BOOK_LANGUAGE',
          severity: 'ERROR',
          message: `Versi bahasa buku "${original}" tidak dikenali. Pilih ID, EN, atau BILINGUAL (khusus TK).`,
          fixableHint: 'Pilih versi bahasa buku pada form edit baris.',
        },
      ],
    };
  }

  if (schoolLevel) {
    const levelCheck = validateBookLanguageForLevel(schoolLevel, lang);
    if (!levelCheck.ok) {
      return {
        value: lang,
        autoFixes,
        errors: [
          {
            field: 'bookLanguage',
            code: levelCheck.code,
            severity: 'ERROR',
            message: levelCheck.message,
            fixableHint: 'Ubah bahasa buku ke ID atau EN untuk siswa SD/SMP.',
          },
        ],
      };
    }
  }

  if (original.toUpperCase() !== lang) {
    autoFixes.push({
      field: 'bookLanguage',
      code: 'BOOK_LANGUAGE_NORMALIZED',
      originalValue: original,
      fixedValue: lang,
      reason: `Versi bahasa buku "${original}" diseragamkan ke "${lang}".`,
      source: 'RULE',
    });
  }

  return { value: lang, autoFixes, errors: [] };
}

export function normalizeSyncClassType(raw: string | null | undefined): {
  value: ClassType;
  autoFixes: SyncFieldAutoFix[];
  warnings: SyncRowIssue[];
} {
  const cleaned = cleanOptionalPlaceholder(raw, 'classType');
  const autoFixes: SyncFieldAutoFix[] = [...cleaned.autoFixes];
  if (cleaned.value === null) {
    return { value: 'REGULAR', autoFixes, warnings: [] };
  }

  const original = cleaned.value;
  const norm = original.toLowerCase().replace(/[^a-z]+/g, ' ').trim();
  if (/(happy|hh)/.test(norm)) {
    if (original.toUpperCase() !== 'HAPPY_HOUR') {
      autoFixes.push({
        field: 'classType',
        code: 'CLASS_TYPE_NORMALIZED',
        originalValue: original,
        fixedValue: 'HAPPY_HOUR',
        reason: `Tipe kelas "${original}" diseragamkan ke HAPPY_HOUR.`,
        source: 'RULE',
      });
    }
    return { value: 'HAPPY_HOUR', autoFixes, warnings: [] };
  }

  if (/(reguler|regular|reg)/.test(norm)) {
    if (original.toUpperCase() !== 'REGULAR') {
      autoFixes.push({
        field: 'classType',
        code: 'CLASS_TYPE_NORMALIZED',
        originalValue: original,
        fixedValue: 'REGULAR',
        reason: `Tipe kelas "${original}" diseragamkan ke REGULAR.`,
        source: 'RULE',
      });
    }
    return { value: 'REGULAR', autoFixes, warnings: [] };
  }

  return {
    value: 'REGULAR',
    autoFixes,
    warnings: [
      {
        field: 'classType',
        code: 'UNKNOWN_CLASS_TYPE_DEFAULTED',
        severity: 'WARNING',
        message: `Tipe kelas "${original}" tidak dikenali, sementara diisi REGULAR.`,
      },
    ],
  };
}

export function normalizeSyncStatus(raw: string | null | undefined): {
  value: StudentStatus;
  autoFixes: SyncFieldAutoFix[];
  warnings: SyncRowIssue[];
} {
  const cleaned = cleanOptionalPlaceholder(raw, 'status');
  const autoFixes: SyncFieldAutoFix[] = [...cleaned.autoFixes];
  if (cleaned.value === null) {
    return { value: 'ACTIVE', autoFixes, warnings: [] };
  }

  const original = cleaned.value;
  const norm = original.toLowerCase().replace(/[^a-z]+/g, ' ').trim();

  let status: StudentStatus | null = null;
  if (/(tidak aktif|non aktif|nonaktif|inactive|keluar|berhenti|resign|drop)/.test(norm)) {
    status = 'INACTIVE';
  } else if (/(cuti|leave|off|pause)/.test(norm)) {
    status = 'ON_LEAVE';
  } else if (/(lulus|graduat)/.test(norm)) {
    status = 'GRADUATED';
  } else if (/(aktif|active)/.test(norm)) {
    status = 'ACTIVE';
  }

  if (!status) {
    return {
      value: 'ACTIVE',
      autoFixes,
      warnings: [
        {
          field: 'status',
          code: 'UNKNOWN_STATUS_DEFAULTED',
          severity: 'WARNING',
          message: `Status "${original}" tidak dikenali, sementara dianggap ACTIVE.`,
        },
      ],
    };
  }

  if (original.toUpperCase() !== status) {
    autoFixes.push({
      field: 'status',
      code: 'STATUS_NORMALIZED',
      originalValue: original,
      fixedValue: status,
      reason: `Status "${original}" diseragamkan ke ${status}.`,
      source: 'RULE',
    });
  }

  return { value: status, autoFixes, warnings: [] };
}

export function normalizeSyncGender(raw: string | null | undefined): {
  value: StudentGender | null;
  autoFixes: SyncFieldAutoFix[];
  warnings: SyncRowIssue[];
} {
  const cleaned = cleanOptionalPlaceholder(raw, 'gender');
  const autoFixes: SyncFieldAutoFix[] = [...cleaned.autoFixes];
  if (cleaned.value === null) {
    return { value: null, autoFixes, warnings: [] };
  }

  const original = cleaned.value;
  const norm = original.toLowerCase().replace(/[^a-z]+/g, ' ').trim();
  if (/^(l|lk|laki|laki laki|male|m|boy|pria|cowo|cowok)$/.test(norm)) {
    if (original !== 'L') {
      autoFixes.push({
        field: 'gender',
        code: 'GENDER_NORMALIZED',
        originalValue: original,
        fixedValue: 'L',
        reason: `Jenis kelamin "${original}" diseragamkan ke "L".`,
        source: 'RULE',
      });
    }
    return { value: 'L', autoFixes, warnings: [] };
  }
  if (/^(p|pr|perempuan|female|f|girl|wanita|cewe|cewek)$/.test(norm)) {
    if (original !== 'P') {
      autoFixes.push({
        field: 'gender',
        code: 'GENDER_NORMALIZED',
        originalValue: original,
        fixedValue: 'P',
        reason: `Jenis kelamin "${original}" diseragamkan ke "P".`,
        source: 'RULE',
      });
    }
    return { value: 'P', autoFixes, warnings: [] };
  }

  return {
    value: null,
    autoFixes,
    warnings: [
      {
        field: 'gender',
        code: 'UNKNOWN_GENDER_IGNORED',
        severity: 'WARNING',
        message: `Jenis kelamin "${original}" tidak dikenali dan dikosongkan.`,
      },
    ],
  };
}

const MONTH_MAP: Record<string, number> = {
  jan: 1, januari: 1, january: 1,
  feb: 2, februari: 2, february: 2,
  mar: 3, maret: 3, march: 3,
  apr: 4, april: 4,
  may: 5, mei: 5,
  jun: 6, juni: 6, june: 6,
  jul: 7, juli: 7, july: 7,
  aug: 8, agu: 8, agt: 8, agustus: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, okt: 10, oktober: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, des: 12, desember: 12, december: 12,
};

function toIsoDateIfValid(year: number, month: number, day: number): string | null {
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const d = new Date(Date.UTC(year, month - 1, day));
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) {
    return null;
  }
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function normalizeSyncDate(
  raw: string | null | undefined,
  mode: 'BIRTH_DATE' | 'JOINED_DATE',
  now: Date,
): {
  value: string | null;
  autoFixes: SyncFieldAutoFix[];
  warnings: SyncRowIssue[];
  confirmations: SyncRowConfirmation[];
  errors: SyncRowIssue[];
} {
  const field = mode === 'BIRTH_DATE' ? 'birthDate' : 'joinedDate';
  const cleaned = cleanOptionalPlaceholder(raw, field);
  const autoFixes: SyncFieldAutoFix[] = [...cleaned.autoFixes];
  const warnings: SyncRowIssue[] = [];
  const confirmations: SyncRowConfirmation[] = [];
  const errors: SyncRowIssue[] = [];

  if (cleaned.value === null) {
    return { value: null, autoFixes, warnings, confirmations, errors };
  }

  const original = cleaned.value;
  let iso: string | null = null;

  // ISO YYYY-MM-DD
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(original);
  if (isoMatch?.[1] && isoMatch[2] && isoMatch[3]) {
    iso = toIsoDateIfValid(Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));
  }

  // DD-Mon-YYYY or DD Mon YYYY (e.g., 16-Mar-2017, 2-Feb-2017)
  if (!iso) {
    const monMatch = /^(\d{1,2})[\s\-\/\.]+([A-Za-z]+)[\s\-\/\.]+(\d{4})$/.exec(original);
    if (monMatch?.[1] && monMatch[2] && monMatch[3]) {
      const m = MONTH_MAP[monMatch[2].toLowerCase()];
      if (m) {
        iso = toIsoDateIfValid(Number(monMatch[3]), m, Number(monMatch[1]));
      }
    }
  }

  // DD/MM/YYYY or DD-MM-YYYY
  if (!iso) {
    const dmyMatch = /^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/.exec(original);
    if (dmyMatch?.[1] && dmyMatch[2] && dmyMatch[3]) {
      iso = toIsoDateIfValid(Number(dmyMatch[3]), Number(dmyMatch[2]), Number(dmyMatch[1]));
    }
  }

  // Month Year (e.g., "September 2024" -> 2024-09-01 for JOINED_DATE)
  if (!iso && mode === 'JOINED_DATE') {
    const myMatch = /^([A-Za-z]+)[\s\-\/]+(\d{4})$/.exec(original);
    if (myMatch?.[1] && myMatch[2]) {
      const m = MONTH_MAP[myMatch[1].toLowerCase()];
      if (m) {
        iso = toIsoDateIfValid(Number(myMatch[2]), m, 1);
      }
    }
  }

  if (!iso) {
    if (mode === 'BIRTH_DATE') {
      errors.push({
        field,
        code: 'INVALID_BIRTH_DATE',
        severity: 'ERROR',
        message: `Format tanggal lahir "${original}" tidak dapat dibaca.`,
        fixableHint: 'Gunakan format YYYY-MM-DD (mis. 2017-03-16) atau kosongkan.',
      });
    } else {
      warnings.push({
        field,
        code: 'INVALID_JOINED_DATE_IGNORED',
        severity: 'WARNING',
        message: `Format tanggal masuk "${original}" tidak dikenali dan akan memakai default hari ini.`,
      });
    }
    return { value: null, autoFixes, warnings, confirmations, errors };
  }

  if (iso !== original) {
    autoFixes.push({
      field,
      code: mode === 'BIRTH_DATE' ? 'BIRTH_DATE_NORMALIZED' : 'JOINED_DATE_NORMALIZED',
      originalValue: original,
      fixedValue: iso,
      reason: `Tanggal "${original}" diseragamkan ke format ISO ${iso}.`,
      source: 'RULE',
    });
  }

  const todayWib = formatTodayJakartaIsoDate(now);
  if (mode === 'BIRTH_DATE') {
    if (iso > todayWib) {
      errors.push({
        field,
        code: 'INVALID_BIRTH_DATE',
        severity: 'ERROR',
        message: `Tanggal lahir "${iso}" tidak boleh berada di masa depan.`,
        fixableHint: 'Koreksi tahun lahir pada form edit baris.',
      });
      return { value: iso, autoFixes, warnings, confirmations, errors };
    }

    const birthYear = Number(iso.slice(0, 4));
    const currentYear = Number(todayWib.slice(0, 4));
    const approxAge = currentYear - birthYear;
    if (approxAge < 2 || approxAge > 20) {
      confirmations.push({
        code: 'SUSPICIOUS_BIRTH_DATE_CONFIRM',
        field,
        severity: 'HIGH',
        message: `Usia siswa tampak tidak wajar (~${approxAge} tahun dari tanggal lahir ${iso}). Pastikan bukan salah ketik tahun di Google Sheet.`,
        currentValue: null,
        proposedValue: iso,
      });
    }
  }

  return { value: iso, autoFixes, warnings, confirmations, errors };
}

function normalizeTeacherKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/\b(ms|miss|mr|mrs|pak|bu|ibu|kak|ust|ustadz|ustadzah)\.?\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function matchBranchTeacher(
  rawTeacher: string | null | undefined,
  teachers: readonly SyncTeacherRef[],
): {
  teacherId: string | null;
  teacherLabel: string | null;
  warnings: SyncRowIssue[];
} {
  const cleaned = cleanOptionalPlaceholder(rawTeacher, 'teacher');
  if (cleaned.value === null) {
    return { teacherId: null, teacherLabel: null, warnings: [] };
  }

  const targetKey = normalizeTeacherKey(cleaned.value);
  if (!targetKey) {
    return { teacherId: null, teacherLabel: null, warnings: [] };
  }

  const activeTeachers = teachers.filter((t) => t.isActive);
  const exactMatch = activeTeachers.find((t) => {
    const nickKey = t.nickname ? normalizeTeacherKey(t.nickname) : '';
    const fullKey = normalizeTeacherKey(t.fullName);
    return (nickKey && nickKey === targetKey) || fullKey === targetKey;
  });

  if (exactMatch) {
    return {
      teacherId: exactMatch.id,
      teacherLabel: exactMatch.nickname ?? exactMatch.fullName,
      warnings: [],
    };
  }

  const partialMatch = activeTeachers.find((t) => {
    const nickKey = t.nickname ? normalizeTeacherKey(t.nickname) : '';
    const fullKey = normalizeTeacherKey(t.fullName);
    return (
      (nickKey && (nickKey.includes(targetKey) || targetKey.includes(nickKey))) ||
      fullKey.includes(targetKey) ||
      targetKey.includes(fullKey)
    );
  });

  if (partialMatch) {
    return {
      teacherId: partialMatch.id,
      teacherLabel: partialMatch.nickname ?? partialMatch.fullName,
      warnings: [],
    };
  }

  return {
    teacherId: null,
    teacherLabel: cleaned.value,
    warnings: [
      {
        field: 'teacher',
        code: 'TEACHER_NOT_FOUND_IN_BRANCH',
        severity: 'WARNING',
        message: `Guru "${cleaned.value}" tidak ditemukan pada cabang ini. Anda dapat memilih guru secara manual atau mengosongkannya sementara.`,
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// 5. Full Preview Orchestrator (Pure, deterministic, non-destructive)
// ---------------------------------------------------------------------------

function normalizePersonNameKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function getMappedCell(
  rawCells: Record<string, string>,
  mapping: StudentSyncColumnMapping,
  field: SyncCanonicalField,
): string {
  const headerName = mapping[field];
  if (!headerName) return '';
  return (rawCells[headerName] ?? '').trim();
}

function dedupeIssues(issues: SyncRowIssue[]): SyncRowIssue[] {
  const seen = new Set<string>();
  const out: SyncRowIssue[] = [];
  for (const issue of issues) {
    const key = `${issue.field}:${issue.code}:${issue.message}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(issue);
  }
  return out;
}

function dedupeConfirmations(items: SyncRowConfirmation[]): SyncRowConfirmation[] {
  const seen = new Set<string>();
  const out: SyncRowConfirmation[] = [];
  for (const item of items) {
    const key = `${item.code}:${item.field}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

export function buildStudentSyncPreview(input: {
  headers: string[];
  rows: string[][];
  columnMapping: StudentSyncColumnMapping;
  onlyActiveAndLeave: boolean;
  now: Date;
  curriculumGrades: readonly SyncCurriculumGradeRef[];
  branchTeachers: readonly SyncTeacherRef[];
  existingStudents: readonly SyncExistingStudentRef[];
  existingParents: readonly SyncExistingParentRef[];
  externalConflicts: SyncExternalConflicts;
  rowOverrides?: Record<number, SyncRowOverride>;
  aiCleanedByRow?: Record<number, SyncAiCleanedRowPatch>;
}): StudentSyncPreviewResult {
  const {
    headers,
    rows,
    columnMapping,
    onlyActiveAndLeave,
    now,
    curriculumGrades,
    branchTeachers,
    existingStudents,
    existingParents,
    externalConflicts,
    rowOverrides = {},
    aiCleanedByRow = {},
  } = input;

  const gradeById = new Map(curriculumGrades.map((g) => [g.id, g]));
  const gradeByCode = new Map(curriculumGrades.map((g) => [g.code, g]));
  const teacherById = new Map(branchTeachers.map((t) => [t.id, t]));
  const parentById = new Map(existingParents.map((p) => [p.id, p]));

  const existingStudentByNis = new Map<string, SyncExistingStudentRef>();
  for (const st of existingStudents) {
    const nisKey = normalizeNis(st.nis);
    if (nisKey) existingStudentByNis.set(nisKey, st);
  }

  const existingParentByPhone = new Map<string, SyncExistingParentRef>();
  for (const p of existingParents) {
    for (const m of p.members) {
      if (m.phoneWhatsapp) {
        existingParentByPhone.set(m.phoneWhatsapp, p);
      }
    }
  }

  const seenNisToRow = new Map<string, number>();
  const batchPrimaryPhoneToAnchor = new Map<
    string,
    { rowNumber: number; studentName: string; householdLabel: string | null }
  >();
  const previewRows: SyncPreviewRow[] = [];
  const dirtyRowNumbersForAi: number[] = [];
  const matchedStudentIds = new Set<string>();

  for (let i = 0; i < rows.length; i++) {
    const rowNumber = i + 2; // 1-based accounting for header row
    const cellsArr = rows[i] ?? [];
    const rawCells: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      const h = headers[c];
      if (h) rawCells[h] = (cellsArr[c] ?? '').trim();
    }

    const override = rowOverrides[rowNumber];
    const aiPatch = aiCleanedByRow[rowNumber];
    const autoFixes: SyncFieldAutoFix[] = [];
    const errors: SyncRowIssue[] = [];
    const warnings: SyncRowIssue[] = [];
    const confirmations: SyncRowConfirmation[] = [];
    const changes: SyncFieldDiff[] = [];

    const hasAiPatch = Boolean(aiPatch);
    if (hasAiPatch && aiPatch?.explanation) {
      autoFixes.push({
        field: 'row',
        code: 'AI_ROW_CLEANED',
        originalValue: null,
        fixedValue: null,
        reason: aiPatch.explanation,
        source: 'AI',
      });
    }
    if (hasAiPatch) {
      warnings.push({
        field: 'row',
        code: 'AI_ASSIST_APPLIED',
        severity: 'WARNING',
        message: 'Beberapa nilai pada baris ini dibantu dirapikan oleh Asisten AI. Mohon periksa sebelum menerapkan.',
      });
    }

    // Raw extraction
    const rawNis = getMappedCell(rawCells, columnMapping, 'nis');
    const rawFullName = aiPatch?.fullName ?? getMappedCell(rawCells, columnMapping, 'fullName');
    const rawNickname = aiPatch?.nickname ?? getMappedCell(rawCells, columnMapping, 'nickname');
    const rawGender = aiPatch?.gender ?? getMappedCell(rawCells, columnMapping, 'gender');
    const rawSchoolName = getMappedCell(rawCells, columnMapping, 'formalSchoolName');
    const rawGrade = aiPatch?.formalSchoolGrade ?? getMappedCell(rawCells, columnMapping, 'grade');
    const rawSakamotoGrade = getMappedCell(rawCells, columnMapping, 'sakamotoGrade');
    const rawLang = aiPatch?.bookLanguage ?? getMappedCell(rawCells, columnMapping, 'bookLanguage');
    const rawClassType = aiPatch?.classType ?? getMappedCell(rawCells, columnMapping, 'classType');
    const rawTeacher = aiPatch?.primaryTeacherName ?? getMappedCell(rawCells, columnMapping, 'teacher');
    const rawStatus = aiPatch?.status ?? getMappedCell(rawCells, columnMapping, 'status');
    const rawJoinedDate = aiPatch?.joinedDate ?? getMappedCell(rawCells, columnMapping, 'joinedDate');
    const rawBirthDate = aiPatch?.birthDate ?? getMappedCell(rawCells, columnMapping, 'birthDate');
    const rawParentName = getMappedCell(rawCells, columnMapping, 'parentName');
    const rawParentEmail = getMappedCell(rawCells, columnMapping, 'parentEmail');
    const rawParentPhone1 = getMappedCell(rawCells, columnMapping, 'parentPhonePrimary');
    const rawParentPhone2 = getMappedCell(rawCells, columnMapping, 'parentPhoneSecondary');
    const rawAddress = aiPatch?.address ?? getMappedCell(rawCells, columnMapping, 'address');
    const rawNotes = getMappedCell(rawCells, columnMapping, 'notes');

    // Normalize fields
    const statusRes = normalizeSyncStatus(rawStatus);
    autoFixes.push(...statusRes.autoFixes);
    warnings.push(...statusRes.warnings);

    const status = override?.status ?? statusRes.value;

    const nisClean = cleanOptionalPlaceholder(rawNis, 'nis');
    autoFixes.push(...nisClean.autoFixes);
    const nis = override?.nis !== undefined ? normalizeNis(override.nis) : normalizeNis(nisClean.value);

    const fullNameClean = cleanOptionalPlaceholder(rawFullName, 'fullName');
    autoFixes.push(...fullNameClean.autoFixes);
    const fullName = (override?.fullName ?? fullNameClean.value ?? '').trim();

    const nicknameClean = cleanOptionalPlaceholder(rawNickname, 'nickname');
    autoFixes.push(...nicknameClean.autoFixes);
    const nickname = override?.nickname !== undefined ? override.nickname : nicknameClean.value;

    const schoolNameClean = cleanOptionalPlaceholder(rawSchoolName, 'formalSchoolName');
    autoFixes.push(...schoolNameClean.autoFixes);
    const formalSchoolName =
      override?.formalSchoolName !== undefined ? override.formalSchoolName : schoolNameClean.value;

    const addressClean = cleanOptionalPlaceholder(rawAddress, 'address');
    autoFixes.push(...addressClean.autoFixes);
    const address = override?.address !== undefined ? override.address : addressClean.value;

    const notesClean = cleanOptionalPlaceholder(rawNotes, 'notes');
    autoFixes.push(...notesClean.autoFixes);
    const notes = override?.notes !== undefined ? override.notes : notesClean.value;

    const genderRes = normalizeSyncGender(rawGender);
    autoFixes.push(...genderRes.autoFixes);
    warnings.push(...genderRes.warnings);
    const gender = override?.gender !== undefined ? override.gender : genderRes.value;

    const gradeRes = normalizeSyncGrade(rawGrade);
    autoFixes.push(...gradeRes.autoFixes);
    if (!override?.schoolLevel && !override?.formalSchoolGrade) {
      errors.push(...gradeRes.errors);
    }
    const schoolLevel = override?.schoolLevel ?? gradeRes.value?.schoolLevel ?? null;
    const formalSchoolGrade = override?.formalSchoolGrade ?? gradeRes.value?.formalSchoolGrade ?? null;

    let activeGrade: SyncCurriculumGradeRef | null = null;
    if (override?.activeSakamotoGradeId) {
      activeGrade = gradeById.get(override.activeSakamotoGradeId) ?? null;
    } else if (rawSakamotoGrade.trim().length > 0) {
      const sakRes = normalizeSyncGrade(rawSakamotoGrade);
      autoFixes.push(...sakRes.autoFixes);
      if (sakRes.value) {
        activeGrade = gradeByCode.get(sakRes.value.gradeCode) ?? null;
      }
    }
    if (!activeGrade && gradeRes.value) {
      activeGrade = gradeByCode.get(gradeRes.value.gradeCode) ?? null;
    }

    const langRes = normalizeSyncBookLanguage(override?.bookLanguage ?? rawLang, schoolLevel);
    autoFixes.push(...langRes.autoFixes);
    errors.push(...langRes.errors);
    const bookLanguage = override?.bookLanguage ?? langRes.value;

    const classTypeRes = normalizeSyncClassType(rawClassType);
    autoFixes.push(...classTypeRes.autoFixes);
    warnings.push(...classTypeRes.warnings);
    const classType = override?.classType ?? classTypeRes.value;

    const birthRes = normalizeSyncDate(override?.birthDate ?? rawBirthDate, 'BIRTH_DATE', now);
    autoFixes.push(...birthRes.autoFixes);
    warnings.push(...birthRes.warnings);
    confirmations.push(...birthRes.confirmations);
    errors.push(...birthRes.errors);
    const birthDate = override?.birthDate !== undefined ? override.birthDate : birthRes.value;

    const joinedRes = normalizeSyncDate(override?.joinedDate ?? rawJoinedDate, 'JOINED_DATE', now);
    autoFixes.push(...joinedRes.autoFixes);
    warnings.push(...joinedRes.warnings);
    const joinedDate = override?.joinedDate !== undefined ? override.joinedDate : joinedRes.value;

    // Teacher resolution
    let primaryTeacherId: string | null = null;
    let primaryTeacherLabel: string | null = null;
    if (override?.primaryTeacherId !== undefined) {
      primaryTeacherId = override.primaryTeacherId;
      const t = primaryTeacherId ? teacherById.get(primaryTeacherId) : undefined;
      primaryTeacherLabel = t ? (t.nickname ?? t.fullName) : null;
    } else {
      const tRes = matchBranchTeacher(rawTeacher, branchTeachers);
      primaryTeacherId = tRes.teacherId;
      primaryTeacherLabel = tRes.teacherLabel;
      warnings.push(...tRes.warnings);
    }

    // Parent contact normalization (AI patch > heuristic rule)
    let parentMembers: SyncParentMemberDraft[] = [];
    let phoneSecondary: string | null = null;
    if (override?.parentMembers) {
      const hasPrimary = override.parentMembers.some((x) => x.isPrimaryContact);
      parentMembers = override.parentMembers.map((m, idx) => {
        const phoneField = idx === 0 ? 'parentPhonePrimary' : 'parentPhoneSecondary';
        const phoneRes = normalizeSyncPhone(m.phoneWhatsapp, phoneField);
        autoFixes.push(...phoneRes.autoFixes);
        errors.push(...phoneRes.errors);

        let normalizedEmail = normalizeEmail(m.email);
        if (normalizedEmail && !EMAIL_LIKE_REGEX.test(normalizedEmail)) {
          errors.push({
            field: 'parentEmail',
            code: 'INVALID_PARENT_EMAIL',
            severity: 'ERROR',
            message: `Format email orang tua "${m.email}" tidak valid.`,
            fixableHint: 'Perbaiki alamat email atau kosongkan.',
          });
          normalizedEmail = null;
        }

        return {
          ...m,
          phoneWhatsapp: phoneRes.value,
          email: normalizedEmail,
          isPrimaryContact: hasPrimary ? m.isPrimaryContact : idx === 0,
        };
      });

      if (override.phoneSecondary) {
        const secRes = normalizeSyncPhone(override.phoneSecondary, 'parentPhoneSecondary');
        autoFixes.push(...secRes.autoFixes);
        for (const err of secRes.errors) {
          warnings.push({
            ...err,
            severity: 'WARNING',
            message: `Nomor telepon kedua tidak valid dan diabaikan: ${err.message}`,
          });
        }
        phoneSecondary = secRes.value;
      } else {
        phoneSecondary = null;
      }
    } else if (aiPatch?.parentMembers && aiPatch.parentMembers.length > 0) {
      parentMembers = aiPatch.parentMembers.map((m, idx) => {
        const pNorm = normalizeSyncPhone(m.phoneWhatsapp, 'parentPhonePrimary');
        return {
          fullName: m.fullName.trim(),
          phoneWhatsapp: pNorm.value,
          email: normalizeEmail(m.email),
          relationship: m.relationship ?? 'GUARDIAN',
          isPrimaryContact: idx === 0,
          receiveWaNotifications: true,
        };
      });
      autoFixes.push({
        field: 'parentMembers',
        code: 'AI_PARENT_CONTACT_PARSED',
        originalValue: `${rawParentName} | ${rawParentPhone1} | ${rawParentPhone2}`.trim(),
        fixedValue: parentMembers.map((m) => `${m.fullName} (${m.phoneWhatsapp ?? '-'})`).join('; '),
        reason: 'Kontak orang tua diurai ulang dengan bantuan AI.',
        source: 'AI',
      });
      if (aiPatch.phoneSecondary) {
        const secNorm = normalizeSyncPhone(aiPatch.phoneSecondary, 'parentPhoneSecondary');
        phoneSecondary = secNorm.value;
      }
    } else {
      const pRes = normalizeSyncParentContacts({
        parentNameRaw: rawParentName,
        parentEmailRaw: rawParentEmail,
        primaryPhoneRaw: rawParentPhone1,
        secondaryPhoneRaw: rawParentPhone2,
        studentNickname: nickname ?? fullName.split(/\s+/)[0] ?? null,
      });
      parentMembers = pRes.members;
      phoneSecondary = override?.phoneSecondary !== undefined ? override.phoneSecondary : pRes.phoneSecondary;
      autoFixes.push(...pRes.autoFixes);
      warnings.push(...pRes.warnings);
      errors.push(...pRes.errors);
    }

    // Track dirty rows eligible for optional AI cleanup
    const looksDirty =
      (rawParentName.includes('@') || /[\/&]/.test(rawParentName) || /[a-zA-Z]/.test(rawParentPhone2)) &&
      !aiPatch;

    const draftBase: SyncStudentDraft = {
      nis,
      fullName,
      nickname,
      gender,
      birthDate,
      formalSchoolName,
      schoolLevel,
      formalSchoolGrade,
      activeSakamotoGradeId: activeGrade?.id ?? null,
      activeSakamotoGradeCode: activeGrade?.code ?? null,
      bookLanguage,
      classType,
      status,
      joinedDate,
      primaryTeacherId,
      primaryTeacherLabel,
      isUptExempt: true,
      uptNotes: 'Migrasi data siswa cabang',
      existingParentId: override?.existingParentId ?? null,
      householdFamilyLabel: override?.householdFamilyLabel ?? null,
      phoneSecondary,
      address,
      notes,
      parentMembers,
    };

    // Filter out inactive/graduated rows when requested (unless manually included via override)
    if (onlyActiveAndLeave && status !== 'ACTIVE' && status !== 'ON_LEAVE' && !override) {
      // Still mark matching existing students so they are not falsely flagged as "missing in sheet"
      if (nis) {
        const filteredMatch = existingStudentByNis.get(nis);
        if (filteredMatch) matchedStudentIds.add(filteredMatch.id);
      } else if (fullName.length >= 2) {
        const normName = normalizePersonNameKey(fullName);
        const primaryPhoneFilter = parentMembers[0]?.phoneWhatsapp ?? null;
        const filteredMatch = existingStudents.find((st) => {
          if (normalizePersonNameKey(st.fullName) !== normName) return false;
          if (birthDate && st.birthDate && st.birthDate === birthDate) return true;
          if (primaryPhoneFilter) {
            const p = parentById.get(st.parentId);
            if (p?.members.some((m) => m.phoneWhatsapp === primaryPhoneFilter)) return true;
          }
          return false;
        });
        if (filteredMatch) matchedStudentIds.add(filteredMatch.id);
      }

      previewRows.push({
        rowNumber,
        rawCells,
        status: 'FILTERED_OUT',
        action: 'SKIP',
        matchedStudentId: null,
        matchMethod: null,
        parentResolution: { mode: 'CREATE_NEW_HOUSEHOLD', siblingNames: [] },
        draft: draftBase,
        autoFixes: [],
        errors: [],
        warnings: [],
        confirmations: [],
        changes: [],
        aiCleaned: hasAiPatch,
      });
      continue;
    }

    // Explicit manual skip override
    if (override?.skipRow) {
      previewRows.push({
        rowNumber,
        rawCells,
        status: 'FILTERED_OUT',
        action: 'SKIP',
        matchedStudentId: null,
        matchMethod: null,
        parentResolution: { mode: 'CREATE_NEW_HOUSEHOLD', siblingNames: [] },
        draft: draftBase,
        autoFixes: [],
        errors: [],
        warnings: [],
        confirmations: [],
        changes: [],
        aiCleaned: hasAiPatch,
      });
      continue;
    }

    // Required student fullName check
    if (fullName.length < 2) {
      errors.push({
        field: 'fullName',
        code: 'MISSING_STUDENT_NAME',
        severity: 'ERROR',
        message: 'Nama lengkap siswa minimal 2 karakter.',
        fixableHint: 'Isi nama lengkap siswa pada form edit baris.',
      });
    }

    // Duplicate NIS within batch
    if (nis) {
      const prevRow = seenNisToRow.get(nis);
      if (prevRow !== undefined) {
        errors.push({
          field: 'nis',
          code: 'DUPLICATE_NIS_IN_BATCH',
          severity: 'ERROR',
          message: `NIS "${nis}" duplikat dengan baris ${prevRow} di dalam file yang sama.`,
          fixableHint: 'Pastikan setiap siswa memiliki NIS unik atau kosongkan sementara.',
        });
      } else {
        seenNisToRow.set(nis, rowNumber);
      }

      if (externalConflicts.nises.has(nis)) {
        errors.push({
          field: 'nis',
          code: 'NIS_BELONGS_TO_OTHER_BRANCH',
          severity: 'ERROR',
          message: `NIS "${nis}" sudah terdaftar di cabang lain.`,
          fixableHint: 'Periksa kembali NIS siswa atau hubungi Owner untuk mutasi cabang.',
        });
      }
    }

    // Match existing student in branch (Priority 1: NIS; Priority 2: normalized name + DOB or WA)
    const primaryMember = parentMembers[0] ?? null;
    const primaryPhone = primaryMember?.phoneWhatsapp ?? null;
    const primaryEmail = primaryMember?.email ?? null;
    let matchedStudent: SyncExistingStudentRef | null = null;
    let matchMethod: 'NIS' | 'NAME_AND_CONTACT' | null = null;

    if (nis) {
      matchedStudent = existingStudentByNis.get(nis) ?? null;
      if (matchedStudent) matchMethod = 'NIS';
    }

    if (!matchedStudent && fullName.length >= 2) {
      const normName = normalizePersonNameKey(fullName);
      matchedStudent =
        existingStudents.find((st) => {
          if (normalizePersonNameKey(st.fullName) !== normName) return false;
          if (birthDate && st.birthDate && st.birthDate === birthDate) return true;
          if (primaryPhone) {
            const p = parentById.get(st.parentId);
            if (p?.members.some((m) => m.phoneWhatsapp === primaryPhone)) return true;
          }
          return false;
        }) ?? null;
      if (matchedStudent) {
        matchMethod = 'NAME_AND_CONTACT';
        confirmations.push({
          code: 'NAME_MATCH_WITHOUT_NIS',
          field: 'nis',
          severity: 'MEDIUM',
          message: `Cocok dengan siswa "${matchedStudent.fullName}" berdasarkan nama dan tanggal lahir/WA (tanpa NIS). Pastikan ini siswa yang sama.`,
          currentValue: matchedStudent.nis,
          proposedValue: nis,
        });
      }
    }

    // Cross-branch / staff phone or email conflicts
    for (const member of parentMembers) {
      if (member.phoneWhatsapp && externalConflicts.phones.has(member.phoneWhatsapp)) {
        errors.push({
          field: 'parentPhonePrimary',
          code: 'PARENT_CONTACT_BELONGS_TO_OTHER_BRANCH_OR_STAFF',
          severity: 'ERROR',
          message: `Nomor WA "${member.phoneWhatsapp}" sudah terdaftar pada staf atau cabang lain.`,
          fixableHint: 'Gunakan nomor WA berbeda atau hubungi Owner.',
        });
      }
      if (member.email && externalConflicts.emails.has(member.email)) {
        errors.push({
          field: 'parentEmail',
          code: 'PARENT_CONTACT_BELONGS_TO_OTHER_BRANCH_OR_STAFF',
          severity: 'ERROR',
          message: `Email "${member.email}" sudah terdaftar pada staf atau cabang lain.`,
          fixableHint: 'Gunakan email berbeda atau kosongkan email.',
        });
      }
    }

    let parentResolution: SyncParentResolution = {
      mode: 'CREATE_NEW_HOUSEHOLD',
      siblingNames: [],
    };
    let action: 'CREATE' | 'UPDATE' | 'UNCHANGED' = matchedStudent ? 'UPDATE' : 'CREATE';

    if (matchedStudent) {
      matchedStudentIds.add(matchedStudent.id);
      // Non-destructive merge for UPDATE
      const existingParent = parentById.get(matchedStudent.parentId) ?? null;
      parentResolution = {
        mode: 'KEEP_STUDENT_HOUSEHOLD',
        parentId: matchedStudent.parentId,
        householdLabel: existingParent?.familyLabel ?? existingParent?.members[0]?.fullName ?? null,
        siblingNames: existingParent
          ? existingParent.studentNames.filter((n) => n !== matchedStudent!.fullName)
          : [],
      };

      const preservedFields: string[] = [];
      if (!draftBase.nickname && matchedStudent.nickname) {
        draftBase.nickname = matchedStudent.nickname;
        preservedFields.push('nama panggilan');
      }
      if (!draftBase.gender && matchedStudent.gender) {
        draftBase.gender = matchedStudent.gender;
        preservedFields.push('jenis kelamin');
      }
      if (!draftBase.birthDate && matchedStudent.birthDate) {
        draftBase.birthDate = matchedStudent.birthDate;
        preservedFields.push('tanggal lahir');
      }
      if (!draftBase.formalSchoolName && matchedStudent.formalSchoolName) {
        draftBase.formalSchoolName = matchedStudent.formalSchoolName;
        preservedFields.push('asal sekolah');
      }
      if (!draftBase.joinedDate && matchedStudent.joinedDate) {
        draftBase.joinedDate = matchedStudent.joinedDate;
        preservedFields.push('tanggal masuk');
      }
      if (!draftBase.primaryTeacherId && matchedStudent.primaryTeacherId) {
        draftBase.primaryTeacherId = matchedStudent.primaryTeacherId;
        const t = teacherById.get(matchedStudent.primaryTeacherId);
        draftBase.primaryTeacherLabel = t ? (t.nickname ?? t.fullName) : null;
        preservedFields.push('guru utama');
      }
      if (!draftBase.address && existingParent?.address) {
        draftBase.address = existingParent.address;
        preservedFields.push('alamat');
      }
      if (!draftBase.phoneSecondary && existingParent?.phoneSecondary) {
        draftBase.phoneSecondary = existingParent.phoneSecondary;
        preservedFields.push('telepon kedua');
      }

      // Preserve existing primary parent email/phone when blank in sheet
      const existingPrimaryMember =
        existingParent?.members.find((m) => m.isPrimaryContact) ?? existingParent?.members[0] ?? null;
      if (existingPrimaryMember) {
        if (override?.keepExistingParentContact) {
          draftBase.parentMembers = existingParent!.members.map((m) => ({
            fullName: m.fullName,
            phoneWhatsapp: m.phoneWhatsapp,
            email: m.email,
            relationship: m.relationship,
            isPrimaryContact: m.isPrimaryContact,
            receiveWaNotifications: m.receiveWaNotifications,
          }));
        } else if (draftBase.parentMembers.length > 0) {
          const proposed = draftBase.parentMembers[0]!;
          if (!proposed.email && existingPrimaryMember.email) {
            proposed.email = existingPrimaryMember.email;
            preservedFields.push('email wali');
          }
          if (!proposed.phoneWhatsapp && existingPrimaryMember.phoneWhatsapp) {
            proposed.phoneWhatsapp = existingPrimaryMember.phoneWhatsapp;
            preservedFields.push('no WA wali');
          }
          if (!proposed.fullName && existingPrimaryMember.fullName) {
            proposed.fullName = existingPrimaryMember.fullName;
            preservedFields.push('nama wali');
          }

          // Active parent login contact change confirmation
          const phoneChanged =
            Boolean(proposed.phoneWhatsapp) &&
            Boolean(existingPrimaryMember.phoneWhatsapp) &&
            proposed.phoneWhatsapp !== existingPrimaryMember.phoneWhatsapp;
          const emailChanged =
            Boolean(proposed.email) &&
            Boolean(existingPrimaryMember.email) &&
            proposed.email !== existingPrimaryMember.email;

          if ((phoneChanged || emailChanged) && existingPrimaryMember.lastLoginAt) {
            confirmations.push({
              code: 'ACTIVE_PARENT_LOGIN_CONTACT_CHANGE',
              field: phoneChanged ? 'parentPhonePrimary' : 'parentEmail',
              severity: 'HIGH',
              message: `Wali "${existingPrimaryMember.fullName}" sudah pernah login ke aplikasi. Mengubah ${phoneChanged ? 'nomor WA' : 'email'} dapat memutus akses login orang tua.`,
              currentValue: phoneChanged ? existingPrimaryMember.phoneWhatsapp : existingPrimaryMember.email,
              proposedValue: phoneChanged ? proposed.phoneWhatsapp : proposed.email,
            });
          } else if (phoneChanged) {
            changes.push({
              field: 'parentPhonePrimary',
              label: 'No WA Wali Utama',
              before: existingPrimaryMember.phoneWhatsapp,
              after: proposed.phoneWhatsapp,
            });
          }
          if (emailChanged && !existingPrimaryMember.lastLoginAt) {
            changes.push({
              field: 'parentEmail',
              label: 'Email Wali Utama',
              before: existingPrimaryMember.email,
              after: proposed.email,
            });
          }
          if (phoneChanged && existingPrimaryMember.lastLoginAt) {
            changes.push({
              field: 'parentPhonePrimary',
              label: 'No WA Wali Utama',
              before: existingPrimaryMember.phoneWhatsapp,
              after: proposed.phoneWhatsapp,
            });
          }
        }
      }

      if (preservedFields.length > 0) {
        warnings.push({
          field: 'row',
          code: 'EMPTY_SHEET_FIELDS_PRESERVED',
          severity: 'WARNING',
          message: `Kolom kosong di sheet tidak menimpa data SAKURA: ${preservedFields.join(', ')}.`,
        });
      }

      // Restore soft-deleted student confirmation
      if (matchedStudent.deletedAt) {
        confirmations.push({
          code: 'RESTORE_SOFT_DELETED_STUDENT',
          field: 'status',
          severity: 'HIGH',
          message: `Siswa "${matchedStudent.fullName}" sedang diarsipkan (soft deleted). Konfirmasi untuk memulihkan dan memperbarui data.`,
          currentValue: 'DIARSIPKAN',
          proposedValue: draftBase.status,
        });
      }

      // Compute student diffs
      const compareDiff = (
        field: string,
        label: string,
        before: string | null,
        after: string | null,
      ) => {
        if ((before ?? '') !== (after ?? '')) {
          changes.push({ field, label, before, after });
        }
      };

      compareDiff('nis', 'NIS', matchedStudent.nis, draftBase.nis);
      compareDiff('fullName', 'Nama Lengkap', matchedStudent.fullName, draftBase.fullName);
      compareDiff('nickname', 'Nama Panggilan', matchedStudent.nickname, draftBase.nickname);
      compareDiff('gender', 'L/P', matchedStudent.gender, draftBase.gender);
      compareDiff('birthDate', 'Tanggal Lahir', matchedStudent.birthDate, draftBase.birthDate);
      compareDiff('formalSchoolName', 'Asal Sekolah', matchedStudent.formalSchoolName, draftBase.formalSchoolName);
      compareDiff('formalSchoolGrade', 'Kelas Sekolah', matchedStudent.formalSchoolGrade, draftBase.formalSchoolGrade);
      compareDiff('activeSakamotoGradeCode', 'Tingkat Sakamoto', matchedStudent.activeSakamotoGradeCode, draftBase.activeSakamotoGradeCode);
      compareDiff('bookLanguage', 'Bahasa Buku', matchedStudent.bookLanguage, draftBase.bookLanguage);
      compareDiff('classType', 'Tipe Kelas', matchedStudent.classType, draftBase.classType);
      compareDiff('status', 'Status', matchedStudent.status, draftBase.status);

      if (draftBase.status !== matchedStudent.status) {
        if (
          matchedStudent.status === 'ACTIVE' &&
          (draftBase.status === 'INACTIVE' || draftBase.status === 'GRADUATED')
        ) {
          confirmations.push({
            code: 'STATUS_DEACTIVATION_OR_REACTIVATION',
            field: 'status',
            severity: 'MEDIUM',
            message: `Status "${matchedStudent.fullName}" akan diubah dari ${matchedStudent.status} menjadi ${draftBase.status}.`,
            currentValue: matchedStudent.status,
            proposedValue: draftBase.status,
          });
        } else if (
          (matchedStudent.status === 'INACTIVE' || matchedStudent.status === 'GRADUATED') &&
          draftBase.status === 'ACTIVE'
        ) {
          confirmations.push({
            code: 'STATUS_DEACTIVATION_OR_REACTIVATION',
            field: 'status',
            severity: 'MEDIUM',
            message: `Status "${matchedStudent.fullName}" akan diaktifkan kembali menjadi ACTIVE.`,
            currentValue: matchedStudent.status,
            proposedValue: draftBase.status,
          });
        }
      }

      if (draftBase.primaryTeacherId !== matchedStudent.primaryTeacherId) {
        const beforeT = matchedStudent.primaryTeacherId
          ? (teacherById.get(matchedStudent.primaryTeacherId)?.nickname ??
            teacherById.get(matchedStudent.primaryTeacherId)?.fullName ??
            null)
          : null;
        compareDiff('primaryTeacherId', 'Guru Utama', beforeT, draftBase.primaryTeacherLabel);
        confirmations.push({
          code: 'TEACHER_REASSIGNMENT',
          field: 'primaryTeacherId',
          severity: 'MEDIUM',
          message: `Guru pembimbing utama berubah dari "${beforeT ?? '-'}" ke "${draftBase.primaryTeacherLabel ?? '-'}".`,
          currentValue: beforeT,
          proposedValue: draftBase.primaryTeacherLabel,
        });
      }

      if (
        draftBase.formalSchoolGrade &&
        draftBase.formalSchoolGrade !== matchedStudent.formalSchoolGrade
      ) {
        confirmations.push({
          code: 'FORMAL_GRADE_CHANGE',
          field: 'grade',
          severity: 'MEDIUM',
          message: `Kelas formal berubah dari ${matchedStudent.formalSchoolGrade} ke ${draftBase.formalSchoolGrade}.`,
          currentValue: matchedStudent.formalSchoolGrade,
          proposedValue: draftBase.formalSchoolGrade,
        });
      }

      if (
        changes.length === 0 &&
        !confirmations.some((c) => c.code === 'RESTORE_SOFT_DELETED_STUDENT') &&
        errors.length === 0
      ) {
        action = 'UNCHANGED';
      }
    } else {
      // CREATE validations
      autoFixes.push({
        field: 'isUptExempt',
        code: 'UPT_EXEMPT_DEFAULTED',
        originalValue: null,
        fixedValue: 'true',
        reason: 'Siswa impor eksisting ditandai bebas UPT secara otomatis (Migrasi data siswa cabang).',
        source: 'RULE',
      });

      if (schoolLevel && formalSchoolGrade && activeGrade) {
        const placementCheck = validateInitialSakamotoGradePlacement({
          schoolLevel,
          formalSchoolGrade,
          targetGradeOrder: activeGrade.gradeOrder,
          targetGradeSchoolLevel: activeGrade.schoolLevel,
        });
        if (!placementCheck.ok) {
          errors.push({
            field: 'activeSakamotoGradeId',
            code: placementCheck.code,
            severity: 'ERROR',
            message: placementCheck.message,
            fixableHint: 'Pilih tingkat Sakamoto minimal sama dengan kelas sekolah formal (RB-REG-04).',
          });
        }
      }

      // Household & sibling resolution
      if (draftBase.existingParentId && parentById.has(draftBase.existingParentId)) {
        const chosen = parentById.get(draftBase.existingParentId)!;
        parentResolution = {
          mode: 'LINK_EXISTING_HOUSEHOLD',
          parentId: chosen.id,
          householdLabel: chosen.familyLabel ?? chosen.members[0]?.fullName ?? null,
          siblingNames: chosen.studentNames,
        };
        if (chosen.studentNames.length > 0) {
          warnings.push({
            field: 'parent',
            code: 'SIBLING_LINKED_TO_EXISTING_HOUSEHOLD',
            severity: 'WARNING',
            message: `Akan ditautkan sebagai saudara kandung di keluarga "${parentResolution.householdLabel}" (${chosen.studentNames.join(', ')}).`,
          });
        }
      } else if (primaryPhone && existingParentByPhone.has(primaryPhone)) {
        const existingParent = existingParentByPhone.get(primaryPhone)!;
        draftBase.existingParentId = existingParent.id;
        parentResolution = {
          mode: 'LINK_EXISTING_HOUSEHOLD',
          parentId: existingParent.id,
          householdLabel: existingParent.familyLabel ?? existingParent.members[0]?.fullName ?? null,
          siblingNames: existingParent.studentNames,
        };
        warnings.push({
          field: 'parentPhonePrimary',
          code: 'SIBLING_LINKED_TO_EXISTING_HOUSEHOLD',
          severity: 'WARNING',
          message: `Nomor WA sama dengan keluarga "${parentResolution.householdLabel}" — siswa otomatis digabung sebagai saudara kandung.`,
        });
      } else if (primaryPhone && batchPrimaryPhoneToAnchor.has(primaryPhone)) {
        const anchor = batchPrimaryPhoneToAnchor.get(primaryPhone)!;
        parentResolution = {
          mode: 'GROUP_WITH_BATCH_ROW',
          anchorRowNumber: anchor.rowNumber,
          householdLabel: anchor.householdLabel,
          siblingNames: [anchor.studentName],
        };
        warnings.push({
          field: 'parentPhonePrimary',
          code: 'SIBLING_GROUPED_IN_BATCH',
          severity: 'WARNING',
          message: `Nomor WA sama dengan baris ${anchor.rowNumber} (${anchor.studentName}) — digabung ke 1 akun keluarga (sibling).`,
        });
      } else {
        if (!primaryPhone) {
          errors.push({
            field: 'parentPhonePrimary',
            code: 'MISSING_PRIMARY_PARENT_PHONE',
            severity: 'ERROR',
            message: 'Nomor WhatsApp utama orang tua wajib diisi untuk membuat akun login wali (atau tautkan ke keluarga terdaftar).',
            fixableHint: 'Isi nomor WA orang tua atau pilih keluarga terdaftar di form edit baris.',
          });
        }
        if (!primaryMember || primaryMember.fullName.trim().length < 2) {
          errors.push({
            field: 'parentName',
            code: 'MISSING_PRIMARY_PARENT_NAME',
            severity: 'ERROR',
            message: 'Nama lengkap orang tua/wali utama minimal 2 karakter.',
            fixableHint: 'Isi nama orang tua/wali di form edit baris.',
          });
        }
        if (primaryPhone && errors.length === 0) {
          batchPrimaryPhoneToAnchor.set(primaryPhone, {
            rowNumber,
            studentName: fullName,
            householdLabel: draftBase.householdFamilyLabel ?? primaryMember?.fullName ?? null,
          });
        }
      }
    }

    const dedupedErrors = dedupeIssues(errors);
    const dedupedWarnings = dedupeIssues(warnings);
    const dedupedConfirmations = dedupeConfirmations(confirmations);

    if (
      (dedupedErrors.length > 0 || looksDirty) &&
      !aiPatch &&
      rawFullName.trim().length > 0
    ) {
      dirtyRowNumbersForAi.push(rowNumber);
    }

    let statusFinal: SyncRowStatus;
    if (dedupedErrors.length > 0) {
      statusFinal = 'NEEDS_MANUAL_FIX';
    } else if (dedupedConfirmations.length > 0) {
      statusFinal = 'NEEDS_CONFIRMATION';
    } else if (action === 'UNCHANGED') {
      statusFinal = 'UNCHANGED';
    } else if (action === 'UPDATE') {
      statusFinal = 'READY_UPDATE';
    } else {
      statusFinal = 'READY_CREATE';
    }

    previewRows.push({
      rowNumber,
      rawCells,
      status: statusFinal,
      action,
      matchedStudentId: matchedStudent?.id ?? null,
      matchMethod,
      parentResolution,
      draft: draftBase,
      autoFixes,
      errors: dedupedErrors,
      warnings: dedupedWarnings,
      confirmations: dedupedConfirmations,
      changes,
      aiCleaned: hasAiPatch,
    });
  }

  const missingInSheet: SyncMissingInSheetStudent[] = existingStudents
    .filter(
      (st) =>
        !st.deletedAt &&
        (st.status === 'ACTIVE' || st.status === 'ON_LEAVE') &&
        !matchedStudentIds.has(st.id),
    )
    .sort((a, b) => a.fullName.localeCompare(b.fullName, 'id'))
    .map((st) => {
      const parent = parentById.get(st.parentId);
      const primary =
        parent?.members.find((m) => m.isPrimaryContact) ?? parent?.members[0] ?? null;
      const teacher = st.primaryTeacherId ? teacherById.get(st.primaryTeacherId) : undefined;
      return {
        id: st.id,
        nis: st.nis,
        fullName: st.fullName,
        nickname: st.nickname,
        formalSchoolGrade: st.formalSchoolGrade,
        activeSakamotoGradeCode: st.activeSakamotoGradeCode,
        primaryTeacherLabel: teacher ? (teacher.nickname ?? teacher.fullName) : null,
        status: st.status,
        parentName: primary?.fullName ?? parent?.familyLabel ?? null,
        parentPhoneWhatsapp: primary?.phoneWhatsapp ?? null,
      };
    });

  const summary: SyncPreviewSummary = {
    totalRows: previewRows.length,
    readyCreate: 0,
    readyUpdate: 0,
    needsConfirmation: 0,
    needsManualFix: 0,
    unchanged: 0,
    filteredOut: 0,
    autoFixedRows: 0,
    totalAutoFixes: 0,
    siblingGroupedRows: 0,
    aiCleanedRows: 0,
    missingInSheetCount: missingInSheet.length,
  };

  for (const r of previewRows) {
    if (r.status === 'READY_CREATE') summary.readyCreate++;
    else if (r.status === 'READY_UPDATE') summary.readyUpdate++;
    else if (r.status === 'NEEDS_CONFIRMATION') summary.needsConfirmation++;
    else if (r.status === 'NEEDS_MANUAL_FIX') summary.needsManualFix++;
    else if (r.status === 'UNCHANGED') summary.unchanged++;
    else if (r.status === 'FILTERED_OUT') summary.filteredOut++;

    if (r.autoFixes.length > 0) {
      summary.autoFixedRows++;
      summary.totalAutoFixes += r.autoFixes.length;
    }
    if (
      r.parentResolution.mode === 'GROUP_WITH_BATCH_ROW' ||
      r.parentResolution.mode === 'LINK_EXISTING_HOUSEHOLD'
    ) {
      summary.siblingGroupedRows++;
    }
    if (r.aiCleaned) summary.aiCleanedRows++;
  }

  return {
    rows: previewRows,
    summary,
    dirtyRowNumbersForAi,
    missingInSheet,
  };
}
