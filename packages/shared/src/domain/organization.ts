import type { UserRole } from '../enums.js';

export type DomainValidationResult =
  | { ok: true }
  | { ok: false; code: string; message: string };

export function normalizeBranchCode(code: string): string {
  return code.trim().toUpperCase();
}

export function normalizeEmail(email: string | null | undefined): string | null {
  if (email == null) return null;
  const normalized = email.trim().toLowerCase();
  return normalized.length === 0 ? null : normalized;
}

export function normalizeWhatsappPhone(phone: string | null | undefined): string | null {
  if (phone == null) return null;
  const trimmed = phone.trim();
  if (trimmed.length === 0) return null;

  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 0) return null;

  if (hasPlus) {
    return `+${digits}`;
  }
  if (digits.startsWith('0')) {
    return `+62${digits.slice(1)}`;
  }
  if (digits.startsWith('62')) {
    return `+${digits}`;
  }
  return `+${digits}`;
}

export function validateUserBranchAssignment(
  role: UserRole,
  branchId: string | null | undefined,
): DomainValidationResult {
  const normalizedBranchId =
    typeof branchId === 'string' && branchId.trim().length > 0 ? branchId.trim() : null;

  if (role === 'SUPER_ADMIN' || role === 'OWNER') {
    if (normalizedBranchId !== null) {
      return {
        ok: false,
        code: 'INVALID_BRANCH_ASSIGNMENT',
        message: `Akun ${role === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : 'OWNER'} tidak boleh terikat pada cabang tertentu (branch_id harus kosong).`,
      };
    }
    return { ok: true };
  }

  if (role === 'BRANCH_ADMIN' || role === 'TEACHER') {
    if (normalizedBranchId === null) {
      return {
        ok: false,
        code: 'INVALID_BRANCH_ASSIGNMENT',
        message: `Akun ${role === 'BRANCH_ADMIN' ? 'Admin Cabang' : 'Guru'} wajib ditetapkan ke satu cabang.`,
      };
    }
    return { ok: true };
  }

  // PARENT branch lives in the parents table (Domain 2), so users.branch_id may be null.
  return { ok: true };
}

export function validateStaffRoleAllowed(role: UserRole): DomainValidationResult {
  if (role === 'PARENT') {
    return {
      ok: false,
      code: 'PARENT_CREATION_FORBIDDEN',
      message:
        'Akun Orang Tua (PARENT) hanya dapat dibuat bersama profil keluarga melalui Domain 2 (Eager User Creation).',
    };
  }
  return { ok: true };
}

export function canManageBranch(
  actor: { role: UserRole; branchId: string | null },
  targetBranchId: string,
): boolean {
  if (actor.role === 'SUPER_ADMIN' || actor.role === 'OWNER') return true;
  if (actor.role === 'BRANCH_ADMIN') return actor.branchId === targetBranchId;
  return false;
}

export function canDeactivateOrDemoteRole(
  activeCount: number,
  isTargetCurrentlyActiveWithRole: boolean,
  role: UserRole,
  nextRole: UserRole,
  nextIsActive: boolean,
): boolean {
  if (!isTargetCurrentlyActiveWithRole) return true;
  const staysActiveWithRole = nextRole === role && nextIsActive;
  if (staysActiveWithRole) return true;
  return activeCount > 1;
}

export function canDeactivateOrDemoteOwner(
  activeOwnerCount: number,
  isTargetCurrentlyActiveOwner: boolean,
  nextRole: UserRole,
  nextIsActive: boolean,
): boolean {
  return canDeactivateOrDemoteRole(
    activeOwnerCount,
    isTargetCurrentlyActiveOwner,
    'OWNER',
    nextRole,
    nextIsActive,
  );
}

export type EhbDisplayMode = 'NUMERIC' | 'PREDICATE_ONLY';

export function getEhbDisplayModeLabel(showEhbNumericScore: boolean): EhbDisplayMode {
  return showEhbNumericScore ? 'NUMERIC' : 'PREDICATE_ONLY';
}
