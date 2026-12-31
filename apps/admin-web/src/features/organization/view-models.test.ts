import { describe, expect, it } from 'vitest';
import type { BranchWithCountsDto, UserDto } from '@sakura/shared';
import {
  computeOrganizationStats,
  formatWhatsappDisplay,
  getEhbPolicySummary,
  getRoleLabel,
  getSchoolLevelLabel,
  parseUsersPageSearchParams,
} from './view-models';

const now = '2026-12-19T00:00:00.000Z';

const sampleBranches: BranchWithCountsDto[] = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    code: 'TKI',
    name: 'Sakamoto TKI',
    legalEntityName: 'CV Kreatif Tangkas Logika',
    bankName: 'BCA',
    bankAccountNumber: '5151386688',
    bankAccountHolder: 'CV Kreatif Tangkas Logika',
    address: null,
    phoneWhatsapp: '+6281122334401',
    logoUrl: null,
    directorName: 'Vanny',
    directorSignatureUrl: null,
    defaultMaxSlotCapacity: 5,
    showEhbNumericScore: true,
    restrictTop3Predicates: false,
    isActive: true,
    createdAt: now,
    updatedAt: now,
    activeStaffCount: 2,
    activeRoomsCount: 5,
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    code: 'KBP',
    name: 'Sakamoto KBP',
    legalEntityName: null,
    bankName: null,
    bankAccountNumber: null,
    bankAccountHolder: null,
    address: null,
    phoneWhatsapp: null,
    logoUrl: null,
    directorName: 'Vanny',
    directorSignatureUrl: null,
    defaultMaxSlotCapacity: 5,
    showEhbNumericScore: false,
    restrictTop3Predicates: true,
    isActive: true,
    createdAt: now,
    updatedAt: now,
    activeStaffCount: 2,
    activeRoomsCount: 0,
  },
];

const sampleUsers: UserDto[] = [
  {
    id: 'a',
    branchId: null,
    role: 'OWNER',
    email: 'vanny@sakamoto-center.id',
    phoneWhatsapp: '+6281100000001',
    fullName: 'Vanny',
    nickname: null,
    teacherSpecialization: null,
    signatureImageUrl: null,
    isActive: true,
    lastLoginAt: null,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'b',
    branchId: sampleBranches[0]!.id,
    role: 'BRANCH_ADMIN',
    email: 'dina@sakamoto-center.id',
    phoneWhatsapp: '+6281100000002',
    fullName: 'Dina',
    nickname: null,
    teacherSpecialization: null,
    signatureImageUrl: null,
    isActive: true,
    lastLoginAt: null,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'c',
    branchId: sampleBranches[0]!.id,
    role: 'TEACHER',
    email: null,
    phoneWhatsapp: '+6281100000004',
    fullName: 'Marlinne',
    nickname: 'Ms. Marlinne',
    teacherSpecialization: 'SD Grade 1-2',
    signatureImageUrl: null,
    isActive: true,
    lastLoginAt: null,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'd',
    branchId: sampleBranches[1]!.id,
    role: 'TEACHER',
    email: null,
    phoneWhatsapp: '+6281100000005',
    fullName: 'Winna',
    nickname: 'Ms. Winna',
    teacherSpecialization: 'SD Grade 3-4',
    signatureImageUrl: null,
    isActive: false,
    lastLoginAt: null,
    createdAt: now,
    updatedAt: now,
  },
];

describe('organization view-models', () => {
  it('formats role labels and school level labels in Bahasa Indonesia', () => {
    expect(getRoleLabel('SUPER_ADMIN')).toBe('Super Admin');
    expect(getRoleLabel('OWNER')).toBe('Owner');
    expect(getRoleLabel('BRANCH_ADMIN')).toBe('Admin Cabang');
    expect(getRoleLabel('TEACHER')).toBe('Guru');
    expect(getRoleLabel('PARENT')).toBe('Orang Tua');
    expect(getSchoolLevelLabel(null)).toBe('Umum (Semua Jenjang)');
    expect(getSchoolLevelLabel('TK')).toBe('Khusus TK');
    expect(getSchoolLevelLabel('SD')).toBe('SD');
  });

  it('builds clear EHB policy summaries for TKI and KBP styles', () => {
    expect(getEhbPolicySummary(sampleBranches[0]!)).toBe(
      'Skor angka EHB (0–100) · 5 predikat resmi',
    );
    expect(getEhbPolicySummary(sampleBranches[1]!)).toBe(
      'Predikat EHB saja (Very Good / Excellent) · dibatasi 3 predikat teratas',
    );
  });

  it('computes organization stats ignoring inactive users', () => {
    const stats = computeOrganizationStats(sampleBranches, sampleUsers);
    expect(stats).toEqual({
      activeBranchesCount: 2,
      totalBranchesCount: 2,
      activeStaffCount: 3,
      activeTeachersCount: 1,
      activeBranchAdminsCount: 1,
      activeOwnersCount: 1,
      branchesWithRoomsCount: 1,
      totalActiveRoomsCount: 5,
    });
  });

  it('formats Indonesian WhatsApp numbers cleanly', () => {
    expect(formatWhatsappDisplay('+6281122334401')).toBe('+62 811-2233-4401');
    expect(formatWhatsappDisplay(null)).toBe('—');
  });

  it('parses UsersPage URL search params safely', () => {
    expect(
      parseUsersPageSearchParams(new URLSearchParams('role=TEACHER&search=%20Marlinne%20&edit=abc')),
    ).toEqual({
      role: 'TEACHER',
      search: 'Marlinne',
      editUserId: 'abc',
    });
    expect(
      parseUsersPageSearchParams(new URLSearchParams('role=INVALID&search=&edit=%20%20')),
    ).toEqual({
      role: '',
      search: '',
      editUserId: null,
    });
    expect(parseUsersPageSearchParams(new URLSearchParams())).toEqual({
      role: '',
      search: '',
      editUserId: null,
    });
  });
});
