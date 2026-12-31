import { describe, expect, it } from 'vitest';
import {
  canActorManageStudentDomain,
  formatTodayJakartaIsoDate,
  normalizeNis,
  normalizeParentMembersPrimary,
  parseFormalSchoolGradeOrder,
  resolveTenantBranchId,
  validateBookLanguageForLevel,
  validateFormalGradeMatchesLevel,
  validateInitialSakamotoGradePlacement,
  validateParentMembersList,
  validateRemoveParentMember,
  validateUptPlacement,
} from './students.js';

describe('Domain 2 pure student rules', () => {
  describe('normalizeNis', () => {
    it('trims, removes internal whitespace, and uppercases NIS codes', () => {
      expect(normalizeNis('  ss 07028 0002 ')).toBe('SS070280002');
      expect(normalizeNis('ss070280002')).toBe('SS070280002');
    });

    it('returns null for empty or nullish values', () => {
      expect(normalizeNis(null)).toBeNull();
      expect(normalizeNis(undefined)).toBeNull();
      expect(normalizeNis('   ')).toBeNull();
    });
  });

  describe('parseFormalSchoolGradeOrder', () => {
    it('maps TK to order 0 and expected level TK', () => {
      expect(parseFormalSchoolGradeOrder('TK')).toEqual({ order: 0, expectedLevel: 'TK' });
    });

    it('maps Grade 1-6 to SD orders 1-6', () => {
      expect(parseFormalSchoolGradeOrder('Grade 1')).toEqual({ order: 1, expectedLevel: 'SD' });
      expect(parseFormalSchoolGradeOrder('Grade 4')).toEqual({ order: 4, expectedLevel: 'SD' });
      expect(parseFormalSchoolGradeOrder('Grade 6')).toEqual({ order: 6, expectedLevel: 'SD' });
    });

    it('maps Grade 7-9 to SMP orders 7-9', () => {
      expect(parseFormalSchoolGradeOrder('Grade 7')).toEqual({ order: 7, expectedLevel: 'SMP' });
      expect(parseFormalSchoolGradeOrder('Grade 9')).toEqual({ order: 9, expectedLevel: 'SMP' });
    });

    it('returns null for invalid grade labels', () => {
      expect(parseFormalSchoolGradeOrder('Grade 10')).toBeNull();
      expect(parseFormalSchoolGradeOrder('Unknown')).toBeNull();
    });
  });

  describe('validateFormalGradeMatchesLevel', () => {
    it('accepts matching level and formal school grade', () => {
      expect(validateFormalGradeMatchesLevel('TK', 'TK')).toEqual({ ok: true });
      expect(validateFormalGradeMatchesLevel('SD', 'Grade 4')).toEqual({ ok: true });
      expect(validateFormalGradeMatchesLevel('SMP', 'Grade 7')).toEqual({ ok: true });
    });

    it('rejects mismatched level and formal school grade', () => {
      expect(validateFormalGradeMatchesLevel('SD', 'TK').ok).toBe(false);
      expect(validateFormalGradeMatchesLevel('SD', 'Grade 8').ok).toBe(false);
      expect(validateFormalGradeMatchesLevel('SMP', 'Grade 3').ok).toBe(false);
      expect(validateFormalGradeMatchesLevel('TK', 'Grade 1').ok).toBe(false);
    });
  });

  describe('validateInitialSakamotoGradePlacement (RB-REG-04 & RB-REG-05)', () => {
    it('allows matching formal and Sakamoto grade on registration', () => {
      expect(
        validateInitialSakamotoGradePlacement({
          schoolLevel: 'SD',
          formalSchoolGrade: 'Grade 4',
          targetGradeOrder: 4,
          targetGradeSchoolLevel: 'SD',
        }),
      ).toEqual({ ok: true });
    });

    it('allows acceleration above formal school grade (RB-REG-05)', () => {
      expect(
        validateInitialSakamotoGradePlacement({
          schoolLevel: 'SD',
          formalSchoolGrade: 'Grade 3',
          targetGradeOrder: 4,
          targetGradeSchoolLevel: 'SD',
        }),
      ).toEqual({ ok: true });
      expect(
        validateInitialSakamotoGradePlacement({
          schoolLevel: 'TK',
          formalSchoolGrade: 'TK',
          targetGradeOrder: 1,
          targetGradeSchoolLevel: 'SD',
        }),
      ).toEqual({ ok: true });
    });

    it('rejects grade downgrade on new registration (RB-REG-04)', () => {
      const result = validateInitialSakamotoGradePlacement({
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 4',
        targetGradeOrder: 3,
        targetGradeSchoolLevel: 'SD',
      });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.code).toBe('GRADE_DOWNGRADE_FORBIDDEN');
      }
    });

    it('rejects SMP student downgraded into SD Sakamoto grade on registration', () => {
      const result = validateInitialSakamotoGradePlacement({
        schoolLevel: 'SMP',
        formalSchoolGrade: 'Grade 7',
        targetGradeOrder: 6,
        targetGradeSchoolLevel: 'SD',
      });
      expect(result.ok).toBe(false);
    });
  });

  describe('validateBookLanguageForLevel (business-rules §4.1)', () => {
    it('allows BILINGUAL, ID, and EN for TK', () => {
      expect(validateBookLanguageForLevel('TK', 'BILINGUAL')).toEqual({ ok: true });
      expect(validateBookLanguageForLevel('TK', 'ID')).toEqual({ ok: true });
      expect(validateBookLanguageForLevel('TK', 'EN')).toEqual({ ok: true });
    });

    it('rejects BILINGUAL for SD and SMP', () => {
      expect(validateBookLanguageForLevel('SD', 'BILINGUAL').ok).toBe(false);
      expect(validateBookLanguageForLevel('SMP', 'BILINGUAL').ok).toBe(false);
      expect(validateBookLanguageForLevel('SD', 'ID')).toEqual({ ok: true });
      expect(validateBookLanguageForLevel('SMP', 'EN')).toEqual({ ok: true });
    });
  });

  describe('validateUptPlacement (RB-REG-01 & RB-REG-02)', () => {
    const fixedNow = new Date('2026-12-30T18:00:00.000Z'); // 2026-12-31 in Asia/Jakarta

    it('formats today in Asia/Jakarta timezone', () => {
      expect(formatTodayJakartaIsoDate(fixedNow)).toBe('2026-12-31');
    });

    it('allows exempt without test date', () => {
      expect(
        validateUptPlacement({ isUptExempt: true, uptTestedAt: null, now: fixedNow }),
      ).toEqual({ ok: true });
    });

    it('rejects contradictory exempt=true with a test date', () => {
      const result = validateUptPlacement({
        isUptExempt: true,
        uptTestedAt: '2026-12-20',
        now: fixedNow,
      });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.code).toBe('UPT_EXEMPT_WITH_TEST_DATE');
      }
    });

    it('allows today (WIB) and past dates when not exempt', () => {
      expect(
        validateUptPlacement({ isUptExempt: false, uptTestedAt: '2026-12-31', now: fixedNow }),
      ).toEqual({ ok: true });
      expect(
        validateUptPlacement({ isUptExempt: false, uptTestedAt: '2026-10-01', now: fixedNow }),
      ).toEqual({ ok: true });
      expect(
        validateUptPlacement({ isUptExempt: false, uptTestedAt: null, now: fixedNow }),
      ).toEqual({ ok: true });
    });

    it('rejects future UPT test dates relative to Asia/Jakarta', () => {
      const result = validateUptPlacement({
        isUptExempt: false,
        uptTestedAt: '2027-01-01',
        now: fixedNow,
      });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.code).toBe('UPT_TEST_DATE_IN_FUTURE');
      }
    });
  });

  describe('resolveTenantBranchId (RB-ORG-01)', () => {
    const tkiId = '11111111-1111-4111-8111-111111111111';
    const kbpId = '22222222-2222-4222-8222-222222222222';

    it('requires global roles to specify a branchId', () => {
      expect(resolveTenantBranchId({ role: 'OWNER', branchId: null }, null)).toEqual({
        ok: false,
        code: 'BRANCH_REQUIRED',
        message: expect.any(String),
      });
      expect(resolveTenantBranchId({ role: 'SUPER_ADMIN', branchId: null }, tkiId)).toEqual({
        ok: true,
        branchId: tkiId,
      });
    });

    it('locks BRANCH_ADMIN to own branch and rejects cross-branch requests', () => {
      expect(resolveTenantBranchId({ role: 'BRANCH_ADMIN', branchId: tkiId }, null)).toEqual({
        ok: true,
        branchId: tkiId,
      });
      expect(resolveTenantBranchId({ role: 'BRANCH_ADMIN', branchId: tkiId }, tkiId)).toEqual({
        ok: true,
        branchId: tkiId,
      });
      expect(resolveTenantBranchId({ role: 'BRANCH_ADMIN', branchId: tkiId }, kbpId)).toEqual({
        ok: false,
        code: 'CROSS_BRANCH_FORBIDDEN',
        message: expect.any(String),
      });
    });

    it('denies TEACHER and PARENT from managing family/student records', () => {
      expect(canActorManageStudentDomain('SUPER_ADMIN')).toBe(true);
      expect(canActorManageStudentDomain('OWNER')).toBe(true);
      expect(canActorManageStudentDomain('BRANCH_ADMIN')).toBe(true);
      expect(canActorManageStudentDomain('TEACHER')).toBe(false);
      expect(canActorManageStudentDomain('PARENT')).toBe(false);
      expect(resolveTenantBranchId({ role: 'TEACHER', branchId: tkiId }, tkiId).ok).toBe(false);
      expect(resolveTenantBranchId({ role: 'PARENT', branchId: tkiId }, tkiId).ok).toBe(false);
    });
  });

  describe('multi-parent household member rules', () => {
    it('accepts 1 to 5 unique parent members and normalizes exactly one primary', () => {
      const valid = validateParentMembersList([
        { phoneWhatsapp: '+6281200000001', email: 'ibu@example.com', isPrimaryContact: false },
        { phoneWhatsapp: '+6281200000002', email: 'ayah@example.com', isPrimaryContact: false },
      ]);
      expect(valid).toEqual({ ok: true });

      const normalized = normalizeParentMembersPrimary([
        { fullName: 'Ibu', isPrimaryContact: false },
        { fullName: 'Ayah', isPrimaryContact: false },
      ]);
      expect(normalized.map((m) => m.isPrimaryContact)).toEqual([true, false]);

      const keepChosen = normalizeParentMembersPrimary([
        { fullName: 'Ibu', isPrimaryContact: false },
        { fullName: 'Ayah', isPrimaryContact: true },
      ]);
      expect(keepChosen.map((m) => m.isPrimaryContact)).toEqual([false, true]);
    });

    it('rejects empty list, >5 members, duplicate phones, duplicate emails, or multiple primaries', () => {
      expect(validateParentMembersList([]).ok).toBe(false);
      expect(
        validateParentMembersList([
          { phoneWhatsapp: '+6281200000001' },
          { phoneWhatsapp: '+6281200000002' },
          { phoneWhatsapp: '+6281200000003' },
          { phoneWhatsapp: '+6281200000004' },
          { phoneWhatsapp: '+6281200000005' },
          { phoneWhatsapp: '+6281200000006' },
        ]).ok,
      ).toBe(false);

      const dupPhone = validateParentMembersList([
        { phoneWhatsapp: '+6281200000001' },
        { phoneWhatsapp: '+6281200000001' },
      ]);
      expect(dupPhone.ok).toBe(false);
      if (!dupPhone.ok) expect(dupPhone.code).toBe('DUPLICATE_MEMBER_PHONE');

      const dupEmail = validateParentMembersList([
        { phoneWhatsapp: '+6281200000001', email: 'same@example.com' },
        { phoneWhatsapp: '+6281200000002', email: 'SAME@example.com' },
      ]);
      expect(dupEmail.ok).toBe(false);
      if (!dupEmail.ok) expect(dupEmail.code).toBe('DUPLICATE_MEMBER_EMAIL');

      const twoPrimaries = validateParentMembersList([
        { phoneWhatsapp: '+6281200000001', isPrimaryContact: true },
        { phoneWhatsapp: '+6281200000002', isPrimaryContact: true },
      ]);
      expect(twoPrimaries.ok).toBe(false);
      if (!twoPrimaries.ok) expect(twoPrimaries.code).toBe('MULTIPLE_PRIMARY_CONTACTS');
    });

    it('rejects removing the last remaining parent member', () => {
      expect(validateRemoveParentMember(2)).toEqual({ ok: true });
      const blocked = validateRemoveParentMember(1);
      expect(blocked.ok).toBe(false);
      if (!blocked.ok) expect(blocked.code).toBe('CANNOT_REMOVE_LAST_PARENT_MEMBER');
    });
  });
});
