import { describe, expect, it } from 'vitest';
import type { ActorContext } from '../../../common/auth/actor-context';
import {
  assertTenantBranchForWrite,
  assertValidBookLanguage,
  assertValidInitialSakamotoPlacement,
  assertValidPrimaryTeacher,
  assertValidUptPlacement,
  InvalidPrimaryTeacherError,
  StudentDomainForbiddenError,
  StudentDomainRuleError,
} from './students.policies';

const TKI_ID = '11111111-1111-4111-8111-111111111111';
const KBP_ID = '22222222-2222-4222-8222-222222222222';

function makeActor(overrides: Partial<ActorContext>): ActorContext {
  return {
    userId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    role: 'BRANCH_ADMIN',
    branchId: TKI_ID,
    sessionId: 'sess-1',
    impersonatedByUserId: null,
    impersonation: null,
    ...overrides,
  };
}

describe('Domain 2 API policies', () => {
  it('enforces tenant branch rules on write', () => {
    expect(assertTenantBranchForWrite(makeActor({ role: 'OWNER', branchId: null }), TKI_ID)).toBe(
      TKI_ID,
    );
    expect(() =>
      assertTenantBranchForWrite(makeActor({ role: 'OWNER', branchId: null }), null),
    ).toThrow(StudentDomainRuleError);
    expect(assertTenantBranchForWrite(makeActor({ role: 'BRANCH_ADMIN' }), null)).toBe(TKI_ID);
    expect(() =>
      assertTenantBranchForWrite(makeActor({ role: 'BRANCH_ADMIN' }), KBP_ID),
    ).toThrow(StudentDomainForbiddenError);
    expect(() =>
      assertTenantBranchForWrite(makeActor({ role: 'TEACHER' }), TKI_ID),
    ).toThrow(StudentDomainForbiddenError);
  });

  it('rejects grade downgrade on initial placement (RB-REG-04)', () => {
    expect(() =>
      assertValidInitialSakamotoPlacement({
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 4',
        targetGradeOrder: 3,
        targetGradeSchoolLevel: 'SD',
      }),
    ).toThrow(StudentDomainRuleError);

    expect(() =>
      assertValidInitialSakamotoPlacement({
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 4',
        targetGradeOrder: 5,
        targetGradeSchoolLevel: 'SD',
      }),
    ).not.toThrow();
  });

  it('validates book language & UPT placement rules', () => {
    expect(() => assertValidBookLanguage('SD', 'BILINGUAL')).toThrow(StudentDomainRuleError);
    expect(() => assertValidBookLanguage('TK', 'BILINGUAL')).not.toThrow();
    expect(() =>
      assertValidUptPlacement({
        isUptExempt: true,
        uptTestedAt: '2026-10-01',
        now: new Date('2026-12-30T10:00:00Z'),
      }),
    ).toThrow(StudentDomainRuleError);
  });

  it('validates primary teacher is active, TEACHER role, and in same branch', () => {
    expect(() => assertValidPrimaryTeacher(null, TKI_ID)).toThrow(InvalidPrimaryTeacherError);
    expect(() =>
      assertValidPrimaryTeacher(
        { id: 't1', role: 'BRANCH_ADMIN', branchId: TKI_ID, isActive: true },
        TKI_ID,
      ),
    ).toThrow(InvalidPrimaryTeacherError);
    expect(() =>
      assertValidPrimaryTeacher(
        { id: 't1', role: 'TEACHER', branchId: TKI_ID, isActive: false },
        TKI_ID,
      ),
    ).toThrow(InvalidPrimaryTeacherError);
    expect(() =>
      assertValidPrimaryTeacher(
        { id: 't1', role: 'TEACHER', branchId: KBP_ID, isActive: true },
        TKI_ID,
      ),
    ).toThrow(InvalidPrimaryTeacherError);
    expect(() =>
      assertValidPrimaryTeacher(
        { id: 't1', role: 'TEACHER', branchId: TKI_ID, isActive: true },
        TKI_ID,
      ),
    ).not.toThrow();
  });
});
