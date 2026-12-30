import {
  ConflictDomainError,
  ForbiddenDomainError,
  NotFoundDomainError,
  ValidationDomainError,
} from '../../../common/errors/domain.error';
import {
  canDeactivateOrDemoteOwner,
  canDeactivateOrDemoteRole,
  canManageBranch,
  canManageUser,
  validateStaffRoleAllowed,
  validateUserBranchAssignment,
  type UserManagementNextState,
  type UserManagementTarget,
  type UserRole,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';

export class BranchNotFoundError extends NotFoundDomainError {
  constructor(branchId: string) {
    super('BRANCH_NOT_FOUND', `Cabang dengan ID '${branchId}' tidak ditemukan.`);
  }
}

export class BranchCodeAlreadyExistsError extends ConflictDomainError {
  constructor(code: string) {
    super('BRANCH_CODE_EXISTS', `Kode cabang '${code}' sudah digunakan.`);
  }
}

export class RoomNotFoundError extends NotFoundDomainError {
  constructor(roomId: string) {
    super('ROOM_NOT_FOUND', `Ruangan dengan ID '${roomId}' tidak ditemukan.`);
  }
}

export class RoomNameAlreadyExistsError extends ConflictDomainError {
  constructor(name: string) {
    super('ROOM_NAME_EXISTS', `Nama ruangan '${name}' sudah ada pada cabang ini.`);
  }
}

export class UserNotFoundError extends NotFoundDomainError {
  constructor(userId: string) {
    super('USER_NOT_FOUND', `Pengguna dengan ID '${userId}' tidak ditemukan.`);
  }
}

export class UserContactAlreadyExistsError extends ConflictDomainError {
  constructor(field: 'email' | 'phoneWhatsapp', value: string) {
    super(
      field === 'email' ? 'USER_EMAIL_EXISTS' : 'USER_PHONE_EXISTS',
      field === 'email'
        ? `Email '${value}' sudah terdaftar.`
        : `Nomor WhatsApp '${value}' sudah terdaftar.`,
    );
  }
}

export class ParentCreationForbiddenError extends ValidationDomainError {
  constructor(message: string) {
    super('PARENT_CREATION_FORBIDDEN', message);
  }
}

export class InvalidBranchAssignmentError extends ValidationDomainError {
  constructor(message: string) {
    super('INVALID_BRANCH_ASSIGNMENT', message);
  }
}

export class LastActiveOwnerError extends ValidationDomainError {
  constructor() {
    super(
      'LAST_ACTIVE_OWNER',
      'Tidak dapat menonaktifkan atau mengubah peran OWNER aktif terakhir.',
    );
  }
}

export class LastActiveSuperAdminError extends ValidationDomainError {
  constructor() {
    super(
      'LAST_ACTIVE_SUPER_ADMIN',
      'Tidak dapat menonaktifkan atau mengubah peran SUPER_ADMIN aktif terakhir.',
    );
  }
}

export class UserManagementForbiddenError extends ForbiddenDomainError {
  constructor(code: string, message: string) {
    super(code, message);
  }
}

export class BranchAccessDeniedError extends ForbiddenDomainError {
  constructor() {
    super('BRANCH_ACCESS_DENIED', 'Anda tidak memiliki akses untuk mengelola cabang ini.');
  }
}

export function assertStaffRoleAllowed(role: UserRole): void {
  const result = validateStaffRoleAllowed(role);
  if (!result.ok) {
    throw new ParentCreationForbiddenError(result.message);
  }
}

export function assertValidUserBranchAssignment(
  role: UserRole,
  branchId: string | null | undefined,
): void {
  const result = validateUserBranchAssignment(role, branchId);
  if (!result.ok) {
    throw new InvalidBranchAssignmentError(result.message);
  }
}

export function assertCanManageBranch(actor: ActorContext, targetBranchId: string): void {
  if (!canManageBranch(actor, targetBranchId)) {
    throw new BranchAccessDeniedError();
  }
}

export function assertCanManageUser(
  actor: ActorContext,
  target: UserManagementTarget,
  nextState?: UserManagementNextState,
): void {
  const result = canManageUser(actor, target, nextState);
  if (!result.ok) {
    throw new UserManagementForbiddenError(result.code, result.message);
  }
}

export function assertCanLeaveOwnerState(params: {
  activeOwnerCount: number;
  isTargetCurrentlyActiveOwner: boolean;
  nextRole: UserRole;
  nextIsActive: boolean;
}): void {
  if (
    !canDeactivateOrDemoteOwner(
      params.activeOwnerCount,
      params.isTargetCurrentlyActiveOwner,
      params.nextRole,
      params.nextIsActive,
    )
  ) {
    throw new LastActiveOwnerError();
  }
}

export function assertCanLeaveSuperAdminState(params: {
  activeSuperAdminCount: number;
  isTargetCurrentlyActiveSuperAdmin: boolean;
  nextRole: UserRole;
  nextIsActive: boolean;
}): void {
  if (
    !canDeactivateOrDemoteRole(
      params.activeSuperAdminCount,
      params.isTargetCurrentlyActiveSuperAdmin,
      'SUPER_ADMIN',
      params.nextRole,
      params.nextIsActive,
    )
  ) {
    throw new LastActiveSuperAdminError();
  }
}
