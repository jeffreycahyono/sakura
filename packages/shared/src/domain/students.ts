import type { BookLanguage, SchoolLevel, UserRole } from '../enums.js';
import type { DomainValidationResult } from './organization.js';

export const SAKURA_TIMEZONE = 'Asia/Jakarta';

export function normalizeNis(raw: string | null | undefined): string | null {
  if (raw == null) return null;
  const normalized = raw.replace(/\s+/g, '').trim().toUpperCase();
  return normalized.length === 0 ? null : normalized;
}

export function formatTodayJakartaIsoDate(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SAKURA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function parseFormalSchoolGradeOrder(
  grade: string,
): { order: number; expectedLevel: SchoolLevel } | null {
  const trimmed = grade.trim();
  if (trimmed === 'TK') {
    return { order: 0, expectedLevel: 'TK' };
  }
  const match = /^Grade ([1-9])$/.exec(trimmed);
  if (!match) return null;
  const order = Number(match[1]);
  if (order >= 1 && order <= 6) {
    return { order, expectedLevel: 'SD' };
  }
  if (order >= 7 && order <= 9) {
    return { order, expectedLevel: 'SMP' };
  }
  return null;
}

export function validateFormalGradeMatchesLevel(
  schoolLevel: SchoolLevel,
  formalSchoolGrade: string,
): DomainValidationResult {
  const parsed = parseFormalSchoolGradeOrder(formalSchoolGrade);
  if (!parsed) {
    return {
      ok: false,
      code: 'INVALID_FORMAL_SCHOOL_GRADE',
      message: `Kelas sekolah formal "${formalSchoolGrade}" tidak valid.`,
    };
  }
  if (parsed.expectedLevel !== schoolLevel) {
    return {
      ok: false,
      code: 'FORMAL_GRADE_LEVEL_MISMATCH',
      message: `Kelas sekolah formal "${formalSchoolGrade}" tidak sesuai dengan jenjang ${schoolLevel}.`,
    };
  }
  return { ok: true };
}

/**
 * RB-REG-04 (No Grade Downgrade on Registration) & RB-REG-05 (Acceleration Allowed).
 * On initial enrollment, a student's active Sakamoto grade order must be >= formal school grade order.
 */
export function validateInitialSakamotoGradePlacement(input: {
  schoolLevel: SchoolLevel;
  formalSchoolGrade: string;
  targetGradeOrder: number;
  targetGradeSchoolLevel: SchoolLevel;
}): DomainValidationResult {
  const formalCheck = validateFormalGradeMatchesLevel(input.schoolLevel, input.formalSchoolGrade);
  if (!formalCheck.ok) {
    return formalCheck;
  }
  const parsedFormal = parseFormalSchoolGradeOrder(input.formalSchoolGrade)!;
  if (input.targetGradeOrder < parsedFormal.order) {
    return {
      ok: false,
      code: 'GRADE_DOWNGRADE_FORBIDDEN',
      message: `Siswa ${input.formalSchoolGrade} (${input.schoolLevel}) tidak boleh diturunkan ke tingkat Sakamoto yang lebih rendah saat pendaftaran awal (RB-REG-04).`,
    };
  }
  return { ok: true };
}

/**
 * business-rules.md §4.1: TK supports BILINGUAL/ID/EN; SD and SMP only support ID/EN.
 */
export function validateBookLanguageForLevel(
  schoolLevel: SchoolLevel,
  bookLanguage: BookLanguage,
): DomainValidationResult {
  if (schoolLevel !== 'TK' && bookLanguage === 'BILINGUAL') {
    return {
      ok: false,
      code: 'INVALID_BOOK_LANGUAGE_FOR_LEVEL',
      message: `Bahasa buku BILINGUAL hanya tersedia untuk jenjang TK. Untuk ${schoolLevel}, pilih ID atau EN.`,
    };
  }
  return { ok: true };
}

/**
 * RB-REG-01 & RB-REG-02: UPT placement consistency.
 */
export function validateUptPlacement(input: {
  isUptExempt: boolean;
  uptTestedAt: string | null;
  now: Date;
}): DomainValidationResult {
  if (input.isUptExempt && input.uptTestedAt !== null) {
    return {
      ok: false,
      code: 'UPT_EXEMPT_WITH_TEST_DATE',
      message: 'Siswa yang dibebaskan dari UPT tidak boleh memiliki tanggal tes UPT.',
    };
  }
  if (input.uptTestedAt !== null) {
    const todayWib = formatTodayJakartaIsoDate(input.now);
    if (input.uptTestedAt > todayWib) {
      return {
        ok: false,
        code: 'UPT_TEST_DATE_IN_FUTURE',
        message: 'Tanggal pelaksanaan tes UPT tidak boleh di masa depan.',
      };
    }
  }
  return { ok: true };
}

export function canActorManageStudentDomain(role: UserRole): boolean {
  return role === 'SUPER_ADMIN' || role === 'OWNER' || role === 'BRANCH_ADMIN';
}

export type ResolveTenantBranchResult =
  | { ok: true; branchId: string }
  | { ok: false; code: 'BRANCH_REQUIRED' | 'CROSS_BRANCH_FORBIDDEN'; message: string };

export function resolveTenantBranchId(
  actor: { role: UserRole; branchId: string | null },
  requestedBranchId?: string | null,
): ResolveTenantBranchResult {
  const normalizedRequested =
    typeof requestedBranchId === 'string' && requestedBranchId.trim().length > 0
      ? requestedBranchId.trim()
      : null;

  if (actor.role === 'SUPER_ADMIN' || actor.role === 'OWNER') {
    if (!normalizedRequested) {
      return {
        ok: false,
        code: 'BRANCH_REQUIRED',
        message: 'Cabang wajib dipilih untuk membuat data keluarga atau siswa.',
      };
    }
    return { ok: true, branchId: normalizedRequested };
  }

  if (actor.role === 'BRANCH_ADMIN') {
    if (!actor.branchId) {
      return {
        ok: false,
        code: 'BRANCH_REQUIRED',
        message: 'Akun Admin Cabang tidak memiliki cabang aktif.',
      };
    }
    if (normalizedRequested && normalizedRequested !== actor.branchId) {
      return {
        ok: false,
        code: 'CROSS_BRANCH_FORBIDDEN',
        message: 'Admin Cabang hanya dapat mengelola data pada cabangnya sendiri.',
      };
    }
    return { ok: true, branchId: actor.branchId };
  }

  return {
    ok: false,
    code: 'CROSS_BRANCH_FORBIDDEN',
    message: 'Peran Anda tidak memiliki izin untuk mengelola data keluarga atau siswa.',
  };
}

export const MAX_PARENT_MEMBERS_PER_HOUSEHOLD = 5;

export function validateParentMembersList(
  members: ReadonlyArray<{
    phoneWhatsapp: string;
    email?: string | null;
    isPrimaryContact?: boolean;
  }>,
): DomainValidationResult {
  if (members.length === 0) {
    return {
      ok: false,
      code: 'PARENT_MEMBERS_EMPTY',
      message: 'Minimal harus ada 1 akun login orang tua/wali pada profil keluarga.',
    };
  }
  if (members.length > MAX_PARENT_MEMBERS_PER_HOUSEHOLD) {
    return {
      ok: false,
      code: 'TOO_MANY_PARENT_MEMBERS',
      message: `Maksimal ${MAX_PARENT_MEMBERS_PER_HOUSEHOLD} akun login orang tua/wali per keluarga.`,
    };
  }

  const seenPhones = new Set<string>();
  const seenEmails = new Set<string>();
  let primaryCount = 0;

  for (const member of members) {
    const normalizedPhone = member.phoneWhatsapp.trim();
    if (seenPhones.has(normalizedPhone)) {
      return {
        ok: false,
        code: 'DUPLICATE_MEMBER_PHONE',
        message: `Nomor WhatsApp '${normalizedPhone}' digunakan lebih dari satu kali dalam satu keluarga.`,
      };
    }
    seenPhones.add(normalizedPhone);

    if (member.email) {
      const normalizedEmail = member.email.trim().toLowerCase();
      if (normalizedEmail.length > 0) {
        if (seenEmails.has(normalizedEmail)) {
          return {
            ok: false,
            code: 'DUPLICATE_MEMBER_EMAIL',
            message: `Email '${normalizedEmail}' digunakan lebih dari satu kali dalam satu keluarga.`,
          };
        }
        seenEmails.add(normalizedEmail);
      }
    }

    if (member.isPrimaryContact) {
      primaryCount += 1;
    }
  }

  if (primaryCount > 1) {
    return {
      ok: false,
      code: 'MULTIPLE_PRIMARY_CONTACTS',
      message: 'Hanya boleh ada 1 Kontak Utama di dalam satu keluarga.',
    };
  }

  return { ok: true };
}

export function normalizeParentMembersPrimary<T extends { isPrimaryContact?: boolean }>(
  members: readonly T[],
): Array<T & { isPrimaryContact: boolean }> {
  const hasPrimary = members.some((m) => m.isPrimaryContact === true);
  return members.map((member, index) => ({
    ...member,
    isPrimaryContact: hasPrimary ? member.isPrimaryContact === true : index === 0,
  }));
}

export function validateRemoveParentMember(totalMembersCount: number): DomainValidationResult {
  if (totalMembersCount <= 1) {
    return {
      ok: false,
      code: 'CANNOT_REMOVE_LAST_PARENT_MEMBER',
      message: 'Tidak dapat menghapus akun wali terakhir. Setiap keluarga minimal memiliki 1 akun login orang tua/wali.',
    };
  }
  return { ok: true };
}
