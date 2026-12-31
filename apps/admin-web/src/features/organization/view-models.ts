import { USER_ROLES, type BranchWithCountsDto, type SchoolLevel, type UserDto, type UserRole } from '@sakura/shared';

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case 'SUPER_ADMIN':
      return 'Super Admin';
    case 'OWNER':
      return 'Owner';
    case 'BRANCH_ADMIN':
      return 'Admin Cabang';
    case 'TEACHER':
      return 'Guru';
    case 'PARENT':
      return 'Orang Tua';
  }
}

export function getRoleBadgeVariant(
  role: UserRole,
): 'primary' | 'success' | 'warning' | 'neutral' {
  switch (role) {
    case 'SUPER_ADMIN':
    case 'OWNER':
      return 'primary';
    case 'BRANCH_ADMIN':
      return 'warning';
    case 'TEACHER':
      return 'success';
    case 'PARENT':
      return 'neutral';
  }
}

export function getSchoolLevelLabel(level: SchoolLevel | null): string {
  if (level === null) return 'Umum (Semua Jenjang)';
  if (level === 'TK') return 'Khusus TK';
  return level;
}

export function getEhbPolicySummary(
  branch: Pick<BranchWithCountsDto, 'showEhbNumericScore' | 'restrictTop3Predicates'>,
): string {
  const scoreMode = branch.showEhbNumericScore
    ? 'Skor angka EHB (0–100)'
    : 'Predikat EHB saja (Very Good / Excellent)';
  const predicateMode = branch.restrictTop3Predicates
    ? 'dibatasi 3 predikat teratas'
    : '5 predikat resmi';
  return `${scoreMode} · ${predicateMode}`;
}

export interface OrganizationStats {
  activeBranchesCount: number;
  totalBranchesCount: number;
  activeStaffCount: number;
  activeTeachersCount: number;
  activeBranchAdminsCount: number;
  activeOwnersCount: number;
  branchesWithRoomsCount: number;
  totalActiveRoomsCount: number;
}

export function computeOrganizationStats(
  branches: BranchWithCountsDto[],
  users: UserDto[],
): OrganizationStats {
  const activeBranches = branches.filter((b) => b.isActive);
  const activeUsers = users.filter((u) => u.isActive);

  return {
    activeBranchesCount: activeBranches.length,
    totalBranchesCount: branches.length,
    activeStaffCount: activeUsers.filter((u) => u.role !== 'PARENT').length,
    activeTeachersCount: activeUsers.filter((u) => u.role === 'TEACHER').length,
    activeBranchAdminsCount: activeUsers.filter((u) => u.role === 'BRANCH_ADMIN').length,
    activeOwnersCount: activeUsers.filter((u) => u.role === 'OWNER' || u.role === 'SUPER_ADMIN')
      .length,
    branchesWithRoomsCount: activeBranches.filter((b) => b.activeRoomsCount > 0).length,
    totalActiveRoomsCount: activeBranches.reduce((sum, b) => sum + b.activeRoomsCount, 0),
  };
}

export function formatWhatsappDisplay(phone: string | null | undefined): string {
  if (!phone) return '—';
  if (phone.startsWith('+62') && phone.length >= 11) {
    const rest = phone.slice(3);
    const p1 = rest.slice(0, 3);
    const p2 = rest.slice(3, 7);
    const p3 = rest.slice(7);
    return `+62 ${p1}-${p2}${p3 ? `-${p3}` : ''}`;
  }
  return phone;
}

export function extractErrorMessage(
  err: unknown,
  fallback = 'Terjadi kesalahan. Silakan coba lagi.',
): string {
  if (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
    return err.message;
  }
  return fallback;
}

export function parseUsersPageSearchParams(params: URLSearchParams): {
  search: string;
  role: UserRole | '';
  editUserId: string | null;
} {
  const rawRole = params.get('role')?.trim() ?? '';
  const role: UserRole | '' = (USER_ROLES as readonly string[]).includes(rawRole)
    ? (rawRole as UserRole)
    : '';
  const search = params.get('search')?.trim() ?? '';
  const rawEdit = params.get('edit')?.trim() ?? '';
  return {
    search,
    role,
    editUserId: rawEdit.length > 0 ? rawEdit : null,
  };
}
