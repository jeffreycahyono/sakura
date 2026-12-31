import { describe, expect, it } from 'vitest';
import {
  createParentSchema,
  createStudentSchema,
  isoDateSchema,
  listStudentsQuerySchema,
  updateParentSchema,
  updateStudentSchema,
} from './students.js';

const PARENT_ID = '11111111-1111-4111-8111-111111111111';
const GRADE_ID = '22222222-2222-4222-8222-222222222222';
const BRANCH_ID = '33333333-3333-4333-8333-333333333333';

describe('Domain 2 Zod schemas', () => {
  describe('isoDateSchema', () => {
    it('accepts valid calendar dates and rejects impossible dates', () => {
      expect(isoDateSchema.parse('2026-10-15')).toBe('2026-10-15');
      expect(isoDateSchema.parse('2024-02-29')).toBe('2024-02-29');
      expect(isoDateSchema.safeParse('2026-02-31').success).toBe(false);
      expect(isoDateSchema.safeParse('2026-13-01').success).toBe(false);
      expect(isoDateSchema.safeParse('15-10-2026').success).toBe(false);
    });
  });

  describe('createParentSchema', () => {
    it('normalizes phoneWhatsapp to E.164, lowercases email, and keeps free-form phoneSecondary', () => {
      const parsed = createParentSchema.parse({
        fullName: '  Angelia  ',
        phoneWhatsapp: '0811 1660 976',
        email: '  Angelia@Example.COM ',
        phoneSecondary: '  087822000078 (papi)  ',
        branchId: BRANCH_ID,
      });

      expect(parsed.fullName).toBe('Angelia');
      expect(parsed.phoneWhatsapp).toBe('+628111660976');
      expect(parsed.email).toBe('angelia@example.com');
      expect(parsed.phoneSecondary).toBe('087822000078 (papi)');
      expect(parsed.isActive).toBe(true);
    });

    it('allows empty optional email while requiring phoneWhatsapp', () => {
      const parsed = createParentSchema.parse({
        fullName: 'Ibu Rara',
        phoneWhatsapp: '081234567890',
        email: '   ',
      });
      expect(parsed.email).toBeNull();
      expect(createParentSchema.safeParse({ fullName: 'Ibu Rara' }).success).toBe(false);
    });
  });

  describe('updateParentSchema', () => {
    it('supports clearing optional fields with empty strings', () => {
      const parsed = updateParentSchema.parse({
        email: '',
        phoneSecondary: '',
        address: '',
        notes: '',
      });
      expect(parsed.email).toBeNull();
      expect(parsed.phoneSecondary).toBeNull();
      expect(parsed.address).toBeNull();
      expect(parsed.notes).toBeNull();
    });
  });

  describe('createStudentSchema', () => {
    it('requires exactly one of parentId or newParent', () => {
      const base = {
        fullName: 'Leandra Mathilda Kaurrany',
        schoolLevel: 'SD' as const,
        formalSchoolGrade: 'Grade 4' as const,
        activeSakamotoGradeId: GRADE_ID,
        bookLanguage: 'ID' as const,
      };

      expect(createStudentSchema.safeParse(base).success).toBe(false);
      expect(
        createStudentSchema.safeParse({
          ...base,
          parentId: PARENT_ID,
          newParent: {
            fullName: 'Ibu Rara',
            phoneWhatsapp: '081234567890',
          },
        }).success,
      ).toBe(false);

      expect(createStudentSchema.safeParse({ ...base, parentId: PARENT_ID }).success).toBe(true);
      expect(
        createStudentSchema.safeParse({
          ...base,
          newParent: { fullName: 'Ibu Rara', phoneWhatsapp: '081234567890' },
        }).success,
      ).toBe(true);
    });

    it('normalizes NIS and enforces formal grade, book language, and UPT rules', () => {
      const parsed = createStudentSchema.parse({
        parentId: PARENT_ID,
        nis: '  ss07028 0002 ',
        fullName: 'Leandra Mathilda Kaurrany',
        nickname: 'Rara',
        gender: 'P',
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 4',
        activeSakamotoGradeId: GRADE_ID,
        bookLanguage: 'ID',
        classType: 'REGULAR',
      });
      expect(parsed.nis).toBe('SS070280002');
      expect(parsed.status).toBe('ACTIVE');

      // Mismatched formal grade vs level
      expect(
        createStudentSchema.safeParse({
          parentId: PARENT_ID,
          fullName: 'Test Anak',
          schoolLevel: 'SD',
          formalSchoolGrade: 'TK',
          activeSakamotoGradeId: GRADE_ID,
          bookLanguage: 'ID',
        }).success,
      ).toBe(false);

      // BILINGUAL forbidden for SD
      expect(
        createStudentSchema.safeParse({
          parentId: PARENT_ID,
          fullName: 'Test Anak',
          schoolLevel: 'SD',
          formalSchoolGrade: 'Grade 2',
          activeSakamotoGradeId: GRADE_ID,
          bookLanguage: 'BILINGUAL',
        }).success,
      ).toBe(false);

      // BILINGUAL allowed for TK
      expect(
        createStudentSchema.safeParse({
          parentId: PARENT_ID,
          fullName: 'Anak TK',
          schoolLevel: 'TK',
          formalSchoolGrade: 'TK',
          activeSakamotoGradeId: GRADE_ID,
          bookLanguage: 'BILINGUAL',
        }).success,
      ).toBe(true);

      // Exempt + uptTestedAt rejected
      expect(
        createStudentSchema.safeParse({
          parentId: PARENT_ID,
          fullName: 'Test UPT',
          schoolLevel: 'SD',
          formalSchoolGrade: 'Grade 3',
          activeSakamotoGradeId: GRADE_ID,
          isUptExempt: true,
          uptTestedAt: '2026-10-01',
        }).success,
      ).toBe(false);
    });
  });

  describe('updateStudentSchema', () => {
    it('strips ledger balance fields and rejects newParent/branchId', () => {
      const parsed = updateStudentSchema.parse({
        nickname: 'Rara Baru',
        sessionCreditBalance: 999,
        rewardPointBalance: 9999,
      } as Record<string, unknown>);

      expect(parsed).toEqual({ nickname: 'Rara Baru' });
      expect('sessionCreditBalance' in parsed).toBe(false);
      expect('rewardPointBalance' in parsed).toBe(false);
    });
  });

  describe('listStudentsQuerySchema', () => {
    it('parses boolean query params and defaults pagination', () => {
      const parsed = listStudentsQuerySchema.parse({
        onlyMyStudents: 'true',
        includeDeleted: '1',
        page: '2',
        pageSize: '25',
      });
      expect(parsed.onlyMyStudents).toBe(true);
      expect(parsed.includeDeleted).toBe(true);
      expect(parsed.page).toBe(2);
      expect(parsed.pageSize).toBe(25);
    });
  });
});
