import { describe, expect, it } from 'vitest';
import {
  createBranchSchema,
  createRoomSchema,
  createStaffUserSchema,
  updateBranchSchema,
  updateUserSchema,
} from './organization.js';

describe('organization Zod schemas', () => {
  const tkiId = '11111111-1111-4111-8111-111111111111';

  describe('createBranchSchema', () => {
    const directorSigKey =
      'dev/branches/11111111-1111-4111-8111-111111111111/director-signature/22222222-2222-4222-8222-222222222222.png';

    it('accepts valid branch input and normalizes code, phone, and canonical storage key', () => {
      const parsed = createBranchSchema.parse({
        code: ' tki ',
        name: 'Sakamoto Center JMC Kopo TKI',
        phoneWhatsapp: '0811-2233-4401',
        logoUrl: '',
        directorSignatureUrl: directorSigKey,
      });

      expect(parsed.code).toBe('TKI');
      expect(parsed.phoneWhatsapp).toBe('+6281122334401');
      expect(parsed.logoUrl).toBeNull();
      expect(parsed.directorSignatureUrl).toBe(directorSigKey);
      expect(parsed.defaultMaxSlotCapacity).toBe(5);
      expect(parsed.showEhbNumericScore).toBe(true);
      expect(parsed.restrictTop3Predicates).toBe(false);
    });

    it('rejects invalid code characters and non-positive capacity', () => {
      expect(
        createBranchSchema.safeParse({
          code: 'tki bandung!',
          name: 'Bad Code',
        }).success,
      ).toBe(false);

      expect(
        createBranchSchema.safeParse({
          code: 'TKI',
          name: 'Zero Cap',
          defaultMaxSlotCapacity: 0,
        }).success,
      ).toBe(false);
    });

    it('rejects arbitrary external URLs and javascript: URLs for managed media', () => {
      expect(
        updateBranchSchema.safeParse({
          logoUrl: 'javascript:alert(1)',
        }).success,
      ).toBe(false);
      expect(
        updateBranchSchema.safeParse({
          logoUrl: 'https://example.com/logo.png',
        }).success,
      ).toBe(false);
      expect(
        updateBranchSchema.safeParse({
          directorSignatureUrl: 'https://example.com/sig.png',
        }).success,
      ).toBe(false);
    });
  });

  describe('createRoomSchema', () => {
    it('accepts optional dedicatedLevel and defaults capacity to 5', () => {
      const parsed = createRoomSchema.parse({ name: '  Ruang TK  ', dedicatedLevel: 'TK' });
      expect(parsed.name).toBe('Ruang TK');
      expect(parsed.dedicatedLevel).toBe('TK');
      expect(parsed.capacity).toBe(5);
    });

    it('rejects empty name or capacity <= 0', () => {
      expect(createRoomSchema.safeParse({ name: '   ' }).success).toBe(false);
      expect(createRoomSchema.safeParse({ name: 'R1', capacity: 0 }).success).toBe(false);
      expect(createRoomSchema.safeParse({ name: 'R1', capacity: 51 }).success).toBe(false);
    });
  });

  describe('createStaffUserSchema', () => {
    it('accepts valid OWNER without branchId and normalizes email/phone', () => {
      const parsed = createStaffUserSchema.parse({
        role: 'OWNER',
        branchId: null,
        fullName: 'Vanny',
        email: '  Vanny@Sakamoto-Center.ID ',
        phoneWhatsapp: '0811-0000-0001',
      });

      expect(parsed.branchId).toBeNull();
      expect(parsed.email).toBe('vanny@sakamoto-center.id');
      expect(parsed.phoneWhatsapp).toBe('+6281100000001');
    });

    it('accepts valid TEACHER with branchId', () => {
      const parsed = createStaffUserSchema.parse({
        role: 'TEACHER',
        branchId: tkiId,
        fullName: 'Marlinne',
        nickname: 'Ms. Marlinne',
        teacherSpecialization: 'SD Grade 1-2',
      });

      expect(parsed.branchId).toBe(tkiId);
    });

    it('rejects PARENT creation in Domain 1 staff schema', () => {
      expect(
        createStaffUserSchema.safeParse({
          role: 'PARENT',
          fullName: 'Parent Name',
        }).success,
      ).toBe(false);
    });

    it('accepts valid SUPER_ADMIN and OWNER without branchId and rejects with branchId', () => {
      const sa = createStaffUserSchema.parse({
        role: 'SUPER_ADMIN',
        branchId: null,
        fullName: 'Jeffrey Cahyono',
        email: 'JeffreyCahyono@Gmail.com',
      });
      expect(sa.role).toBe('SUPER_ADMIN');
      expect(sa.branchId).toBeNull();
      expect(sa.email).toBe('jeffreycahyono@gmail.com');

      expect(
        createStaffUserSchema.safeParse({
          role: 'SUPER_ADMIN',
          branchId: tkiId,
          fullName: 'Bad Super Admin',
        }).success,
      ).toBe(false);
    });

    it('rejects OWNER with branchId and BRANCH_ADMIN/TEACHER without branchId (RB-ORG-01)', () => {
      expect(
        createStaffUserSchema.safeParse({
          role: 'OWNER',
          branchId: tkiId,
          fullName: 'Bad Owner',
        }).success,
      ).toBe(false);

      expect(
        createStaffUserSchema.safeParse({
          role: 'BRANCH_ADMIN',
          branchId: null,
          fullName: 'Bad Admin',
        }).success,
      ).toBe(false);

      expect(
        createStaffUserSchema.safeParse({
          role: 'TEACHER',
          fullName: 'Bad Teacher',
        }).success,
      ).toBe(false);
    });

    it('rejects invalid phoneWhatsapp format', () => {
      expect(
        createStaffUserSchema.safeParse({
          role: 'OWNER',
          fullName: 'Vanny',
          phoneWhatsapp: 'abc-123',
        }).success,
      ).toBe(false);
    });
  });

  describe('updateUserSchema', () => {
    it('allows partial updates without forcing role/branchId together when omitted', () => {
      const parsed = updateUserSchema.parse({ nickname: 'Ms. Dina', isActive: false });
      expect(parsed.nickname).toBe('Ms. Dina');
      expect(parsed.isActive).toBe(false);
    });
  });
});
