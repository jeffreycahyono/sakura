import { describe, expect, it } from 'vitest';
import {
  createParentMemberSchema,
  createParentSchema,
  createStudentSchema,
  isoDateSchema,
  listStudentsQuerySchema,
  parentDetailSchema,
  parentSchema,
  updateParentMemberSchema,
  updateParentSchema,
  updateStudentSchema,
} from './students.js';

const PARENT_ID = '11111111-1111-4111-8111-111111111111';
const GRADE_ID = '22222222-2222-4222-8222-222222222222';
const BRANCH_ID = '33333333-3333-4333-8333-333333333333';

describe('Domain 2 Zod schemas (multi-parent household)', () => {
  describe('isoDateSchema', () => {
    it('accepts valid calendar dates and rejects impossible dates', () => {
      expect(isoDateSchema.parse('2026-10-15')).toBe('2026-10-15');
      expect(isoDateSchema.parse('2024-02-29')).toBe('2024-02-29');
      expect(isoDateSchema.safeParse('2026-02-31').success).toBe(false);
      expect(isoDateSchema.safeParse('2026-13-01').success).toBe(false);
      expect(isoDateSchema.safeParse('15-10-2026').success).toBe(false);
    });
  });

  describe('createParentMemberSchema & updateParentMemberSchema', () => {
    it('normalizes phoneWhatsapp to E.164, lowercases email, and applies defaults', () => {
      const parsed = createParentMemberSchema.parse({
        fullName: '  Angelia  ',
        phoneWhatsapp: '0811 1660 976',
        email: '  Angelia@Example.COM ',
        relationship: 'MOTHER',
      });

      expect(parsed.fullName).toBe('Angelia');
      expect(parsed.phoneWhatsapp).toBe('+628111660976');
      expect(parsed.email).toBe('angelia@example.com');
      expect(parsed.relationship).toBe('MOTHER');
      expect(parsed.isPrimaryContact).toBe(false);
      expect(parsed.receiveWaNotifications).toBe(true);
      expect(parsed.isActive).toBe(true);
    });

    it('supports clearing email on member update', () => {
      const parsed = updateParentMemberSchema.parse({ email: '   ' });
      expect(parsed.email).toBeNull();
    });
  });

  describe('createParentSchema', () => {
    it('accepts household with 1 or 2 members (Mother + Father) and keeps free-form phoneSecondary', () => {
      const parsed = createParentSchema.parse({
        branchId: BRANCH_ID,
        familyLabel: '  Keluarga Kaurrany  ',
        phoneSecondary: '  087822000078 (nenek)  ',
        members: [
          {
            fullName: 'Ibu Rara',
            phoneWhatsapp: '0811 1660 976',
            email: 'ibu@example.com',
            relationship: 'MOTHER',
            isPrimaryContact: true,
          },
          {
            fullName: 'Ayah Rara',
            phoneWhatsapp: '0811 1660 977',
            email: 'ayah@example.com',
            relationship: 'FATHER',
            isPrimaryContact: false,
          },
        ],
      });

      expect(parsed.familyLabel).toBe('Keluarga Kaurrany');
      expect(parsed.phoneSecondary).toBe('087822000078 (nenek)');
      expect(parsed.members).toHaveLength(2);
      expect(parsed.members[0]?.phoneWhatsapp).toBe('+628111660976');
      expect(parsed.members[1]?.phoneWhatsapp).toBe('+628111660977');
    });

    it('rejects duplicate phone or email across members in the same payload', () => {
      expect(
        createParentSchema.safeParse({
          members: [
            { fullName: 'Ibu', phoneWhatsapp: '081234567890' },
            { fullName: 'Ayah', phoneWhatsapp: '+6281234567890' },
          ],
        }).success,
      ).toBe(false);

      expect(
        createParentSchema.safeParse({
          members: [
            { fullName: 'Ibu', phoneWhatsapp: '081234567890', email: 'a@b.com' },
            { fullName: 'Ayah', phoneWhatsapp: '081234567891', email: 'A@B.COM' },
          ],
        }).success,
      ).toBe(false);
    });

    it('rejects empty members array', () => {
      expect(createParentSchema.safeParse({ members: [] }).success).toBe(false);
    });
  });

  describe('updateParentSchema', () => {
    it('supports clearing optional household fields with empty strings', () => {
      const parsed = updateParentSchema.parse({
        familyLabel: '',
        phoneSecondary: '',
        address: '',
        notes: '',
      });
      expect(parsed.familyLabel).toBeNull();
      expect(parsed.phoneSecondary).toBeNull();
      expect(parsed.address).toBeNull();
      expect(parsed.notes).toBeNull();
    });
  });

  describe('createStudentSchema', () => {
    it('requires exactly one of parentId or newParent (with members)', () => {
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
            members: [{ fullName: 'Ibu Rara', phoneWhatsapp: '081234567890' }],
          },
        }).success,
      ).toBe(false);

      expect(createStudentSchema.safeParse({ ...base, parentId: PARENT_ID }).success).toBe(true);
      expect(
        createStudentSchema.safeParse({
          ...base,
          newParent: {
            familyLabel: 'Keluarga Kaurrany',
            members: [
              { fullName: 'Ibu Rara', phoneWhatsapp: '081234567890', relationship: 'MOTHER' },
              { fullName: 'Ayah Rara', phoneWhatsapp: '081234567891', relationship: 'FATHER' },
            ],
          },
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
    it('strips ledger balance fields', () => {
      const parsed = updateStudentSchema.parse({
        nickname: 'Rara Baru',
        sessionCreditBalance: 999,
        rewardPointBalance: 9999,
      } as Record<string, unknown>);

      expect(parsed).toEqual({ nickname: 'Rara Baru' });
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

  describe('parentSchema children list', () => {
    const member = {
      id: '44444444-4444-4444-8444-444444444444',
      parentId: PARENT_ID,
      userId: '55555555-5555-4555-8555-555555555555',
      fullName: 'Ibu Rara',
      phoneWhatsapp: '+6281234567890',
      email: 'ibu.rara@example.com',
      emailVerified: true,
      isActive: true,
      lastLoginAt: null,
      relationship: 'MOTHER' as const,
      isPrimaryContact: true,
      receiveWaNotifications: true,
      createdAt: '2026-10-01T00:00:00.000Z',
      updatedAt: '2026-10-01T00:00:00.000Z',
    };
    const baseParent = {
      id: PARENT_ID,
      branchId: BRANCH_ID,
      branchCode: 'TKI',
      branchName: 'Sakamoto TKI',
      familyLabel: 'Keluarga Kaurrany',
      displayName: 'Keluarga Kaurrany',
      phoneSecondary: null,
      address: 'TKI',
      notes: null,
      childrenCount: 2,
      membersCount: 1,
      primaryMember: member,
      members: [member],
      createdAt: '2026-10-01T00:00:00.000Z',
      updatedAt: '2026-10-01T00:00:00.000Z',
    };

    it('parses lightweight children list while keeping childrenCount intact', () => {
      const parsed = parentSchema.parse({
        ...baseParent,
        children: [
          {
            id: '66666666-6666-4666-8666-666666666666',
            fullName: 'Leandra Mathilda Kaurrany',
            nickname: 'Rara',
            status: 'ACTIVE',
          },
          {
            id: '77777777-7777-4777-8777-777777777777',
            fullName: 'Raka Kaurrany',
            nickname: null,
            status: 'ON_LEAVE',
          },
        ],
      });

      expect(parsed.childrenCount).toBe(2);
      expect(parsed.children).toHaveLength(2);
      expect(parsed.children[0]?.nickname).toBe('Rara');
      expect(parsed.children[1]?.status).toBe('ON_LEAVE');
    });

    it('rejects invalid child entries in parentSchema', () => {
      expect(
        parentSchema.safeParse({
          ...baseParent,
          children: [{ id: 'not-a-uuid', fullName: 'Rara', nickname: null, status: 'ACTIVE' }],
        }).success,
      ).toBe(false);

      expect(
        parentSchema.safeParse({
          ...baseParent,
          children: [
            {
              id: '66666666-6666-4666-8666-666666666666',
              fullName: 'Rara',
              nickname: null,
              status: 'UNKNOWN_STATUS',
            },
          ],
        }).success,
      ).toBe(false);

      expect(parentSchema.safeParse(baseParent).success).toBe(false);
    });

    it('keeps parentDetailSchema compatible as a strict superset', () => {
      const parsed = parentDetailSchema.parse({
        ...baseParent,
        childrenCount: 1,
        children: [
          {
            id: '66666666-6666-4666-8666-666666666666',
            nis: 'TKI-001',
            fullName: 'Leandra Mathilda Kaurrany',
            nickname: 'Rara',
            schoolLevel: 'SD',
            formalSchoolGrade: 'Grade 4',
            activeSakamotoGradeId: GRADE_ID,
            activeSakamotoGradeCode: 'SD_G4',
            activeSakamotoGradeName: 'Grade 4',
            activeSakamotoGradeColorHex: '#EAB308',
            bookLanguage: 'ID',
            classType: 'REGULAR',
            status: 'ACTIVE',
            primaryTeacherId: null,
            primaryTeacherName: 'Ms. Marlinne',
            joinedDate: '2024-09-01',
          },
        ],
      });

      expect(parsed.children[0]?.fullName).toBe('Leandra Mathilda Kaurrany');
    });
  });
});
