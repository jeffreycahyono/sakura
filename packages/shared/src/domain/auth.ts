import type { StaffRole, UserRole } from '../enums.js';
import type { DomainValidationResult } from './organization.js';

export function isGlobalRole(role: UserRole): boolean {
  return role === 'SUPER_ADMIN' || role === 'OWNER';
}

export function getAllowedImpersonationTargetRoles(realRole: UserRole): readonly UserRole[] {
  switch (realRole) {
    case 'SUPER_ADMIN':
      return ['OWNER', 'BRANCH_ADMIN', 'TEACHER', 'PARENT'];
    case 'OWNER':
      return ['BRANCH_ADMIN', 'TEACHER', 'PARENT'];
    case 'BRANCH_ADMIN':
      return ['TEACHER', 'PARENT'];
    case 'TEACHER':
    case 'PARENT':
      return [];
  }
}

export function getAssignableStaffRoles(actorRole: UserRole): readonly StaffRole[] {
  switch (actorRole) {
    case 'SUPER_ADMIN':
      return ['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER'];
    case 'OWNER':
      return ['BRANCH_ADMIN', 'TEACHER'];
    case 'BRANCH_ADMIN':
      return ['TEACHER'];
    case 'TEACHER':
    case 'PARENT':
      return [];
  }
}

export interface ImpersonationActorInput {
  userId: string;
  role: UserRole;
  branchId: string | null;
  isActive: boolean;
}

export interface ImpersonationTargetInput {
  id: string;
  role: UserRole;
  branchId: string | null;
  parentBranchId?: string | null;
  isActive: boolean;
}

export function canImpersonate(
  realActor: ImpersonationActorInput,
  target: ImpersonationTargetInput,
): DomainValidationResult {
  if (!realActor.isActive) {
    return {
      ok: false,
      code: 'ACTOR_INACTIVE',
      message: 'Akun Anda tidak aktif dan tidak dapat menggunakan Mode Login Sebagai.',
    };
  }

  if (!target.isActive) {
    return {
      ok: false,
      code: 'TARGET_USER_INACTIVE',
      message: 'Tidak dapat masuk sebagai pengguna yang sedang nonaktif.',
    };
  }

  if (realActor.userId === target.id) {
    return {
      ok: false,
      code: 'CANNOT_IMPERSONATE_SELF',
      message: 'Tidak dapat menggunakan Mode Login Sebagai untuk akun Anda sendiri.',
    };
  }

  const allowedRoles = getAllowedImpersonationTargetRoles(realActor.role);
  if (!allowedRoles.includes(target.role)) {
    return {
      ok: false,
      code: 'IMPERSONATION_ROLE_FORBIDDEN',
      message: 'Peran Anda tidak diizinkan untuk masuk sebagai peran pengguna tersebut.',
    };
  }

  if (realActor.role === 'BRANCH_ADMIN') {
    const effectiveTargetBranchId =
      target.role === 'PARENT' ? (target.parentBranchId ?? target.branchId) : target.branchId;
    if (realActor.branchId === null || effectiveTargetBranchId !== realActor.branchId) {
      return {
        ok: false,
        code: 'IMPERSONATION_CROSS_BRANCH_FORBIDDEN',
        message: 'Admin Cabang hanya dapat masuk sebagai Guru atau Orang Tua pada cabangnya sendiri.',
      };
    }
  }

  return { ok: true };
}

export interface UserManagementActor {
  userId: string | null;
  role: UserRole;
  branchId: string | null;
}

export interface UserManagementTarget {
  id?: string;
  role: UserRole;
  branchId: string | null;
}

export interface UserManagementNextState {
  role?: UserRole;
  branchId?: string | null;
}

export function canManageUser(
  actor: UserManagementActor,
  target: UserManagementTarget,
  nextState?: UserManagementNextState,
): DomainValidationResult {
  if (actor.role === 'SUPER_ADMIN') {
    return { ok: true };
  }

  const nextRole = nextState?.role ?? target.role;
  const nextBranchId =
    nextState && nextState.branchId !== undefined ? nextState.branchId : target.branchId;

  if (actor.role === 'OWNER') {
    const ownerAllowed: readonly UserRole[] = ['BRANCH_ADMIN', 'TEACHER', 'PARENT'];
    if (!ownerAllowed.includes(target.role) || !ownerAllowed.includes(nextRole)) {
      return {
        ok: false,
        code: 'USER_MANAGEMENT_FORBIDDEN',
        message: 'Owner hanya dapat mengelola akun Admin Cabang, Guru, dan Orang Tua.',
      };
    }
    return { ok: true };
  }

  if (actor.role === 'BRANCH_ADMIN') {
    const adminAllowed: readonly UserRole[] = ['TEACHER', 'PARENT'];
    if (!adminAllowed.includes(target.role) || !adminAllowed.includes(nextRole)) {
      return {
        ok: false,
        code: 'USER_MANAGEMENT_FORBIDDEN',
        message: 'Admin Cabang hanya dapat mengelola akun Guru dan Orang Tua di cabangnya sendiri.',
      };
    }
    if (
      actor.branchId === null ||
      target.branchId !== actor.branchId ||
      nextBranchId !== actor.branchId
    ) {
      return {
        ok: false,
        code: 'BRANCH_ACCESS_DENIED',
        message: 'Admin Cabang hanya dapat mengelola pengguna pada cabangnya sendiri.',
      };
    }
    return { ok: true };
  }

  return {
    ok: false,
    code: 'USER_MANAGEMENT_FORBIDDEN',
    message: 'Peran Anda tidak memiliki izin untuk mengelola akun pengguna.',
  };
}

export function isImpersonationExpired(expiresAt: Date, now: Date): boolean {
  return now.getTime() >= expiresAt.getTime();
}
