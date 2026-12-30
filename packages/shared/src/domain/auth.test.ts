import { describe, expect, it } from 'vitest';
import {
  canImpersonate,
  canManageUser,
  getAllowedImpersonationTargetRoles,
  getAssignableStaffRoles,
  isGlobalRole,
  isImpersonationExpired,
} from './auth.js';

describe('auth & impersonation pure domain helpers', () => {
  const tki = '11111111-1111-4111-8111-111111111111';
  const kbp = '22222222-2222-4222-8222-222222222222';

  const superAdmin = {
    userId: '00000000-0000-4000-8000-000000000001',
    role: 'SUPER_ADMIN' as const,
    branchId: null,
    isActive: true,
  };
  const owner = {
    userId: '00000000-0000-4000-8000-000000000002',
    role: 'OWNER' as const,
    branchId: null,
    isActive: true,
  };
  const dinaTki = {
    userId: '00000000-0000-4000-8000-000000000003',
    role: 'BRANCH_ADMIN' as const,
    branchId: tki,
    isActive: true,
  };
  const bellaKbp = {
    userId: '00000000-0000-4000-8000-000000000004',
    role: 'BRANCH_ADMIN' as const,
    branchId: kbp,
    isActive: true,
  };
  const marlinneTki = {
    userId: '00000000-0000-4000-8000-000000000005',
    role: 'TEACHER' as const,
    branchId: tki,
    isActive: true,
  };
  const winnaKbp = {
    userId: '00000000-0000-4000-8000-000000000006',
    role: 'TEACHER' as const,
    branchId: kbp,
    isActive: true,
  };
  const parentTki = {
    userId: '00000000-0000-4000-8000-000000000007',
    role: 'PARENT' as const,
    branchId: tki,
    isActive: true,
  };
  const parentKbp = {
    userId: '00000000-0000-4000-8000-000000000008',
    role: 'PARENT' as const,
    branchId: null,
    parentBranchId: kbp,
    isActive: true,
  };

  describe('isGlobalRole', () => {
    it('identifies SUPER_ADMIN and OWNER as global roles', () => {
      expect(isGlobalRole('SUPER_ADMIN')).toBe(true);
      expect(isGlobalRole('OWNER')).toBe(true);
      expect(isGlobalRole('BRANCH_ADMIN')).toBe(false);
      expect(isGlobalRole('TEACHER')).toBe(false);
      expect(isGlobalRole('PARENT')).toBe(false);
    });
  });

  describe('getAllowedImpersonationTargetRoles', () => {
    it('returns exact allowed target roles for every role in hierarchy', () => {
      expect(getAllowedImpersonationTargetRoles('SUPER_ADMIN')).toEqual([
        'OWNER',
        'BRANCH_ADMIN',
        'TEACHER',
        'PARENT',
      ]);
      expect(getAllowedImpersonationTargetRoles('OWNER')).toEqual([
        'BRANCH_ADMIN',
        'TEACHER',
        'PARENT',
      ]);
      expect(getAllowedImpersonationTargetRoles('BRANCH_ADMIN')).toEqual(['TEACHER', 'PARENT']);
      expect(getAllowedImpersonationTargetRoles('TEACHER')).toEqual([]);
      expect(getAllowedImpersonationTargetRoles('PARENT')).toEqual([]);
    });
  });

  describe('canImpersonate', () => {
    it('allows SUPER_ADMIN to impersonate OWNER, BRANCH_ADMIN, TEACHER, and PARENT across branches', () => {
      expect(canImpersonate(superAdmin, { id: owner.userId, role: 'OWNER', branchId: null, isActive: true })).toEqual({ ok: true });
      expect(canImpersonate(superAdmin, { id: dinaTki.userId, role: 'BRANCH_ADMIN', branchId: tki, isActive: true })).toEqual({ ok: true });
      expect(canImpersonate(superAdmin, { id: bellaKbp.userId, role: 'BRANCH_ADMIN', branchId: kbp, isActive: true })).toEqual({ ok: true });
      expect(canImpersonate(superAdmin, { id: winnaKbp.userId, role: 'TEACHER', branchId: kbp, isActive: true })).toEqual({ ok: true });
      expect(canImpersonate(superAdmin, { id: parentTki.userId, role: 'PARENT', branchId: tki, isActive: true })).toEqual({ ok: true });
    });

    it('blocks self-impersonation and another SUPER_ADMIN impersonation', () => {
      const selfRes = canImpersonate(superAdmin, { id: superAdmin.userId, role: 'SUPER_ADMIN', branchId: null, isActive: true });
      expect(selfRes.ok).toBe(false);
      if (!selfRes.ok) expect(selfRes.code).toBe('CANNOT_IMPERSONATE_SELF');

      const peerSuper = canImpersonate(superAdmin, { id: '00000000-0000-4000-8000-000000000099', role: 'SUPER_ADMIN', branchId: null, isActive: true });
      expect(peerSuper.ok).toBe(false);
      if (!peerSuper.ok) expect(peerSuper.code).toBe('IMPERSONATION_ROLE_FORBIDDEN');
    });

    it('allows OWNER to impersonate BRANCH_ADMIN, TEACHER, PARENT across branches but blocks SUPER_ADMIN and OWNER', () => {
      expect(canImpersonate(owner, { id: dinaTki.userId, role: 'BRANCH_ADMIN', branchId: tki, isActive: true })).toEqual({ ok: true });
      expect(canImpersonate(owner, { id: winnaKbp.userId, role: 'TEACHER', branchId: kbp, isActive: true })).toEqual({ ok: true });
      expect(canImpersonate(owner, { id: parentKbp.userId, role: 'PARENT', branchId: null, parentBranchId: kbp, isActive: true })).toEqual({ ok: true });

      const saRes = canImpersonate(owner, { id: superAdmin.userId, role: 'SUPER_ADMIN', branchId: null, isActive: true });
      expect(saRes.ok).toBe(false);
      if (!saRes.ok) expect(saRes.code).toBe('IMPERSONATION_ROLE_FORBIDDEN');

      const otherOwnerRes = canImpersonate(owner, { id: '00000000-0000-4000-8000-000000000098', role: 'OWNER', branchId: null, isActive: true });
      expect(otherOwnerRes.ok).toBe(false);
      if (!otherOwnerRes.ok) expect(otherOwnerRes.code).toBe('IMPERSONATION_ROLE_FORBIDDEN');
    });

    it('allows BRANCH_ADMIN to impersonate TEACHER and PARENT in OWN branch only', () => {
      expect(canImpersonate(dinaTki, { id: marlinneTki.userId, role: 'TEACHER', branchId: tki, isActive: true })).toEqual({ ok: true });
      expect(canImpersonate(dinaTki, { id: parentTki.userId, role: 'PARENT', branchId: tki, isActive: true })).toEqual({ ok: true });

      const otherTeacher = canImpersonate(dinaTki, { id: winnaKbp.userId, role: 'TEACHER', branchId: kbp, isActive: true });
      expect(otherTeacher.ok).toBe(false);
      if (!otherTeacher.ok) expect(otherTeacher.code).toBe('IMPERSONATION_CROSS_BRANCH_FORBIDDEN');

      const otherParent = canImpersonate(dinaTki, { id: parentKbp.userId, role: 'PARENT', branchId: null, parentBranchId: kbp, isActive: true });
      expect(otherParent.ok).toBe(false);
      if (!otherParent.ok) expect(otherParent.code).toBe('IMPERSONATION_CROSS_BRANCH_FORBIDDEN');

      const peerAdmin = canImpersonate(dinaTki, { id: bellaKbp.userId, role: 'BRANCH_ADMIN', branchId: kbp, isActive: true });
      expect(peerAdmin.ok).toBe(false);
      if (!peerAdmin.ok) expect(peerAdmin.code).toBe('IMPERSONATION_ROLE_FORBIDDEN');
    });

    it('blocks TEACHER and PARENT from impersonating anyone', () => {
      expect(canImpersonate(marlinneTki, { id: parentTki.userId, role: 'PARENT', branchId: tki, isActive: true }).ok).toBe(false);
      expect(canImpersonate(parentTki, { id: marlinneTki.userId, role: 'TEACHER', branchId: tki, isActive: true }).ok).toBe(false);
    });

    it('rejects inactive actor or inactive target user', () => {
      const inactiveActor = canImpersonate(
        { ...superAdmin, isActive: false },
        { id: owner.userId, role: 'OWNER', branchId: null, isActive: true },
      );
      expect(inactiveActor.ok).toBe(false);
      if (!inactiveActor.ok) expect(inactiveActor.code).toBe('ACTOR_INACTIVE');

      const inactiveTarget = canImpersonate(superAdmin, {
        id: dinaTki.userId,
        role: 'BRANCH_ADMIN',
        branchId: tki,
        isActive: false,
      });
      expect(inactiveTarget.ok).toBe(false);
      if (!inactiveTarget.ok) expect(inactiveTarget.code).toBe('TARGET_USER_INACTIVE');
    });
  });

  describe('canManageUser', () => {
    it('allows SUPER_ADMIN to manage any role in any branch', () => {
      expect(canManageUser(superAdmin, { role: 'SUPER_ADMIN', branchId: null })).toEqual({ ok: true });
      expect(canManageUser(superAdmin, { role: 'OWNER', branchId: null })).toEqual({ ok: true });
      expect(canManageUser(superAdmin, { role: 'BRANCH_ADMIN', branchId: tki })).toEqual({ ok: true });
      expect(canManageUser(superAdmin, { role: 'TEACHER', branchId: kbp })).toEqual({ ok: true });
    });

    it('allows OWNER to manage BRANCH_ADMIN/TEACHER/PARENT but blocks SUPER_ADMIN and OWNER', () => {
      expect(canManageUser(owner, { role: 'BRANCH_ADMIN', branchId: tki })).toEqual({ ok: true });
      expect(canManageUser(owner, { role: 'TEACHER', branchId: kbp })).toEqual({ ok: true });
      expect(canManageUser(owner, { role: 'SUPER_ADMIN', branchId: null }).ok).toBe(false);
      expect(canManageUser(owner, { role: 'OWNER', branchId: null }).ok).toBe(false);
      expect(canManageUser(owner, { role: 'BRANCH_ADMIN', branchId: tki }, { role: 'OWNER' }).ok).toBe(false);
      expect(canManageUser(owner, { role: 'BRANCH_ADMIN', branchId: tki }, { role: 'SUPER_ADMIN' }).ok).toBe(false);
    });

    it('restricts BRANCH_ADMIN to TEACHER/PARENT within own branch and blocks promotion/transfer', () => {
      expect(canManageUser(dinaTki, { role: 'TEACHER', branchId: tki })).toEqual({ ok: true });
      expect(canManageUser(dinaTki, { role: 'PARENT', branchId: tki })).toEqual({ ok: true });
      expect(canManageUser(dinaTki, { role: 'TEACHER', branchId: kbp }).ok).toBe(false);
      expect(canManageUser(dinaTki, { role: 'BRANCH_ADMIN', branchId: tki }).ok).toBe(false);
      expect(canManageUser(dinaTki, { role: 'TEACHER', branchId: tki }, { branchId: kbp }).ok).toBe(false);
      expect(canManageUser(dinaTki, { role: 'TEACHER', branchId: tki }, { role: 'BRANCH_ADMIN' }).ok).toBe(false);
    });

    it('blocks TEACHER and PARENT from managing any user', () => {
      expect(canManageUser(marlinneTki, { role: 'TEACHER', branchId: tki }).ok).toBe(false);
      expect(canManageUser(parentTki, { role: 'PARENT', branchId: tki }).ok).toBe(false);
    });
  });

  describe('getAssignableStaffRoles', () => {
    it('returns assignable staff roles per actor role', () => {
      expect(getAssignableStaffRoles('SUPER_ADMIN')).toEqual([
        'SUPER_ADMIN',
        'OWNER',
        'BRANCH_ADMIN',
        'TEACHER',
      ]);
      expect(getAssignableStaffRoles('OWNER')).toEqual(['BRANCH_ADMIN', 'TEACHER']);
      expect(getAssignableStaffRoles('BRANCH_ADMIN')).toEqual(['TEACHER']);
      expect(getAssignableStaffRoles('TEACHER')).toEqual([]);
      expect(getAssignableStaffRoles('PARENT')).toEqual([]);
    });
  });

  describe('isImpersonationExpired', () => {
    it('returns true at or after expiresAt and false before', () => {
      const expiresAt = new Date('2026-12-21T12:00:00.000Z');
      expect(isImpersonationExpired(expiresAt, new Date('2026-12-21T11:59:59.999Z'))).toBe(false);
      expect(isImpersonationExpired(expiresAt, new Date('2026-12-21T12:00:00.000Z'))).toBe(true);
      expect(isImpersonationExpired(expiresAt, new Date('2026-12-21T12:00:01.000Z'))).toBe(true);
    });
  });
});
