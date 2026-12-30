import { describe, expect, it } from 'vitest';
import {
  canDeactivateOrDemoteOwner,
  canDeactivateOrDemoteRole,
  canManageBranch,
  getEhbDisplayModeLabel,
  normalizeBranchCode,
  normalizeEmail,
  normalizeWhatsappPhone,
  validateStaffRoleAllowed,
  validateUserBranchAssignment,
} from './organization.js';

describe('organization pure domain helpers', () => {
  describe('normalizeBranchCode', () => {
    it('trims and uppercases branch codes', () => {
      expect(normalizeBranchCode('  tki  ')).toBe('TKI');
      expect(normalizeBranchCode('kbp-01')).toBe('KBP-01');
    });
  });

  describe('normalizeEmail', () => {
    it('trims, lowercases, and converts blank strings to null', () => {
      expect(normalizeEmail('  Dina@Sakamoto-Center.ID  ')).toBe('dina@sakamoto-center.id');
      expect(normalizeEmail('   ')).toBeNull();
      expect(normalizeEmail('')).toBeNull();
      expect(normalizeEmail(null)).toBeNull();
      expect(normalizeEmail(undefined)).toBeNull();
    });
  });

  describe('normalizeWhatsappPhone', () => {
    it('normalizes Indonesian numbers to E.164 +62 format', () => {
      expect(normalizeWhatsappPhone('0812-3456-7890')).toBe('+6281234567890');
      expect(normalizeWhatsappPhone('62812 3456 7890')).toBe('+6281234567890');
      expect(normalizeWhatsappPhone('+62 (812) 3456-7890')).toBe('+6281234567890');
      expect(normalizeWhatsappPhone('+6591234567')).toBe('+6591234567');
    });

    it('returns null for empty or nullish inputs', () => {
      expect(normalizeWhatsappPhone('')).toBeNull();
      expect(normalizeWhatsappPhone('   ')).toBeNull();
      expect(normalizeWhatsappPhone(null)).toBeNull();
      expect(normalizeWhatsappPhone(undefined)).toBeNull();
    });
  });

  describe('validateUserBranchAssignment (RB-ORG-01)', () => {
    const tkiId = '11111111-1111-4111-8111-111111111111';

    it('requires SUPER_ADMIN and OWNER to have branchId = null', () => {
      expect(validateUserBranchAssignment('SUPER_ADMIN', null)).toEqual({ ok: true });
      expect(validateUserBranchAssignment('SUPER_ADMIN', undefined)).toEqual({ ok: true });
      expect(validateUserBranchAssignment('SUPER_ADMIN', tkiId).ok).toBe(false);

      expect(validateUserBranchAssignment('OWNER', null)).toEqual({ ok: true });
      expect(validateUserBranchAssignment('OWNER', undefined)).toEqual({ ok: true });
      const res = validateUserBranchAssignment('OWNER', tkiId);
      expect(res.ok).toBe(false);
    });

    it('requires BRANCH_ADMIN and TEACHER to have a non-null branchId', () => {
      expect(validateUserBranchAssignment('BRANCH_ADMIN', tkiId)).toEqual({ ok: true });
      expect(validateUserBranchAssignment('TEACHER', tkiId)).toEqual({ ok: true });

      expect(validateUserBranchAssignment('BRANCH_ADMIN', null).ok).toBe(false);
      expect(validateUserBranchAssignment('TEACHER', null).ok).toBe(false);
      expect(validateUserBranchAssignment('TEACHER', '').ok).toBe(false);
    });

    it('allows PARENT to have null branchId on users table (family branch lives in parents)', () => {
      expect(validateUserBranchAssignment('PARENT', null)).toEqual({ ok: true });
    });
  });

  describe('validateStaffRoleAllowed', () => {
    it('allows OWNER, BRANCH_ADMIN, TEACHER and blocks bare PARENT creation in Domain 1', () => {
      expect(validateStaffRoleAllowed('OWNER')).toEqual({ ok: true });
      expect(validateStaffRoleAllowed('BRANCH_ADMIN')).toEqual({ ok: true });
      expect(validateStaffRoleAllowed('TEACHER')).toEqual({ ok: true });
      const parentRes = validateStaffRoleAllowed('PARENT');
      expect(parentRes.ok).toBe(false);
    });
  });

  describe('canManageBranch (RB-ORG-01)', () => {
    const tki = '11111111-1111-4111-8111-111111111111';
    const kbp = '22222222-2222-4222-8222-222222222222';

    it('allows SUPER_ADMIN and OWNER across all branches', () => {
      expect(canManageBranch({ role: 'SUPER_ADMIN', branchId: null }, tki)).toBe(true);
      expect(canManageBranch({ role: 'SUPER_ADMIN', branchId: null }, kbp)).toBe(true);
      expect(canManageBranch({ role: 'OWNER', branchId: null }, tki)).toBe(true);
      expect(canManageBranch({ role: 'OWNER', branchId: null }, kbp)).toBe(true);
    });

    it('restricts BRANCH_ADMIN strictly to their own branch', () => {
      expect(canManageBranch({ role: 'BRANCH_ADMIN', branchId: tki }, tki)).toBe(true);
      expect(canManageBranch({ role: 'BRANCH_ADMIN', branchId: tki }, kbp)).toBe(false);
    });

    it('denies TEACHER and PARENT from managing branches', () => {
      expect(canManageBranch({ role: 'TEACHER', branchId: tki }, tki)).toBe(false);
      expect(canManageBranch({ role: 'PARENT', branchId: null }, tki)).toBe(false);
    });
  });

  describe('canDeactivateOrDemoteOwner', () => {
    it('prevents removing the last active OWNER', () => {
      expect(canDeactivateOrDemoteOwner(1, true, 'OWNER', false)).toBe(false);
      expect(canDeactivateOrDemoteOwner(1, true, 'BRANCH_ADMIN', true)).toBe(false);
    });

    it('allows keeping the last active OWNER active or updating when >= 2 owners exist', () => {
      expect(canDeactivateOrDemoteOwner(1, true, 'OWNER', true)).toBe(true);
      expect(canDeactivateOrDemoteOwner(2, true, 'OWNER', false)).toBe(true);
      expect(canDeactivateOrDemoteOwner(2, true, 'TEACHER', true)).toBe(true);
      expect(canDeactivateOrDemoteOwner(1, false, 'TEACHER', false)).toBe(true);
    });
  });

  describe('canDeactivateOrDemoteRole', () => {
    it('prevents removing the last active SUPER_ADMIN independently of OWNER', () => {
      expect(canDeactivateOrDemoteRole(1, true, 'SUPER_ADMIN', 'SUPER_ADMIN', false)).toBe(false);
      expect(canDeactivateOrDemoteRole(1, true, 'SUPER_ADMIN', 'OWNER', true)).toBe(false);
      expect(canDeactivateOrDemoteRole(2, true, 'SUPER_ADMIN', 'OWNER', true)).toBe(true);
      expect(canDeactivateOrDemoteRole(1, true, 'SUPER_ADMIN', 'SUPER_ADMIN', true)).toBe(true);
    });
  });

  describe('getEhbDisplayModeLabel', () => {
    it('maps branch toggle to display mode label', () => {
      expect(getEhbDisplayModeLabel(true)).toBe('NUMERIC');
      expect(getEhbDisplayModeLabel(false)).toBe('PREDICATE_ONLY');
    });
  });
});
