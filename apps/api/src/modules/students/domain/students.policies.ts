import {
  resolveTenantBranchId,
  validateBookLanguageForLevel,
  validateFormalGradeMatchesLevel,
  validateInitialSakamotoGradePlacement,
  validateParentMembersList,
  validateRemoveParentMember,
  validateUptPlacement,
  type BookLanguage,
  type SchoolLevel,
  type UserRole,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import {
  ConflictDomainError,
  ForbiddenDomainError,
  NotFoundDomainError,
  ValidationDomainError,
} from '../../../common/errors/domain.error';

export class CurriculumGradeNotFoundError extends NotFoundDomainError {
  constructor(gradeId: string) {
    super('CURRICULUM_GRADE_NOT_FOUND', `Tingkat kurikulum '${gradeId}' tidak ditemukan.`);
  }
}

export class ParentNotFoundError extends NotFoundDomainError {
  constructor(parentId?: string) {
    super(
      'PARENT_NOT_FOUND',
      parentId
        ? `Profil keluarga dengan ID '${parentId}' tidak ditemukan.`
        : 'Profil keluarga tidak ditemukan.',
    );
  }
}

export class ParentMemberNotFoundError extends NotFoundDomainError {
  constructor(memberId?: string) {
    super(
      'PARENT_MEMBER_NOT_FOUND',
      memberId
        ? `Anggota akun wali dengan ID '${memberId}' tidak ditemukan.`
        : 'Anggota akun wali tidak ditemukan.',
    );
  }
}

export class CannotRemoveLastParentMemberError extends ValidationDomainError {
  constructor() {
    super(
      'CANNOT_REMOVE_LAST_PARENT_MEMBER',
      'Tidak dapat menghapus akun wali terakhir. Setiap keluarga minimal memiliki 1 akun login orang tua/wali.',
    );
  }
}

export class StudentNotFoundError extends NotFoundDomainError {
  constructor(studentId: string) {
    super('STUDENT_NOT_FOUND', `Data siswa dengan ID '${studentId}' tidak ditemukan.`);
  }
}

export class StudentNisAlreadyExistsError extends ConflictDomainError {
  constructor(nis: string) {
    super('STUDENT_NIS_EXISTS', `NIS '${nis}' sudah terdaftar pada siswa lain.`);
  }
}

export class StudentDomainRuleError extends ValidationDomainError {
  constructor(code: string, message: string) {
    super(code, message);
  }
}

export class InvalidPrimaryTeacherError extends ValidationDomainError {
  constructor(message: string) {
    super('INVALID_PRIMARY_TEACHER', message);
  }
}

export class ParentBranchMismatchError extends ValidationDomainError {
  constructor() {
    super(
      'PARENT_BRANCH_MISMATCH',
      'Orang tua dan siswa harus terdaftar pada cabang yang sama.',
    );
  }
}

export class StudentDomainForbiddenError extends ForbiddenDomainError {
  constructor(message = 'Anda tidak memiliki izin untuk mengelola data keluarga atau siswa.') {
    super('STUDENT_DOMAIN_FORBIDDEN', message);
  }
}

export function assertTenantBranchForWrite(
  actor: ActorContext,
  requestedBranchId?: string | null,
): string {
  const result = resolveTenantBranchId(actor, requestedBranchId);
  if (!result.ok) {
    if (result.code === 'CROSS_BRANCH_FORBIDDEN') {
      throw new StudentDomainForbiddenError(result.message);
    }
    throw new StudentDomainRuleError(result.code, result.message);
  }
  return result.branchId;
}

export function assertValidFormalGradeMatchesLevel(
  schoolLevel: SchoolLevel,
  formalSchoolGrade: string,
): void {
  const result = validateFormalGradeMatchesLevel(schoolLevel, formalSchoolGrade);
  if (!result.ok) {
    throw new StudentDomainRuleError(result.code, result.message);
  }
}

export function assertValidInitialSakamotoPlacement(input: {
  schoolLevel: SchoolLevel;
  formalSchoolGrade: string;
  targetGradeOrder: number;
  targetGradeSchoolLevel: SchoolLevel;
}): void {
  const result = validateInitialSakamotoGradePlacement(input);
  if (!result.ok) {
    throw new StudentDomainRuleError(result.code, result.message);
  }
}

export function assertValidBookLanguage(
  schoolLevel: SchoolLevel,
  bookLanguage: BookLanguage,
): void {
  const result = validateBookLanguageForLevel(schoolLevel, bookLanguage);
  if (!result.ok) {
    throw new StudentDomainRuleError(result.code, result.message);
  }
}

export function assertValidUptPlacement(input: {
  isUptExempt: boolean;
  uptTestedAt: string | null;
  now: Date;
}): void {
  const result = validateUptPlacement(input);
  if (!result.ok) {
    throw new StudentDomainRuleError(result.code, result.message);
  }
}

export function assertValidPrimaryTeacher(
  teacher: {
    id: string;
    role: UserRole;
    branchId: string | null;
    isActive: boolean;
  } | null,
  studentBranchId: string,
): void {
  if (!teacher) {
    throw new InvalidPrimaryTeacherError('Guru Pembimbing Utama tidak ditemukan.');
  }
  if (teacher.role !== 'TEACHER') {
    throw new InvalidPrimaryTeacherError('Pengguna yang dipilih bukan berperan sebagai Guru (TEACHER).');
  }
  if (!teacher.isActive) {
    throw new InvalidPrimaryTeacherError('Guru Pembimbing Utama harus dalam status aktif.');
  }
  if (teacher.branchId !== studentBranchId) {
    throw new InvalidPrimaryTeacherError(
      'Guru Pembimbing Utama harus bertugas di cabang yang sama dengan siswa.',
    );
  }
}

export function assertValidParentMembers(
  members: ReadonlyArray<{
    phoneWhatsapp: string;
    email?: string | null;
    isPrimaryContact?: boolean;
  }>,
): void {
  const result = validateParentMembersList(members);
  if (!result.ok) {
    throw new StudentDomainRuleError(result.code, result.message);
  }
}

export function assertCanRemoveParentMember(totalMembersCount: number): void {
  const result = validateRemoveParentMember(totalMembersCount);
  if (!result.ok) {
    throw new CannotRemoveLastParentMemberError();
  }
}
