import { describe, expect, it, vi } from 'vitest';
import type { ActorContext } from '../../../common/auth/actor-context';
import type { BranchRepository, UserRepository } from '../../organization/domain/repositories';
import type { StorageService } from '../../storage/application/storage.service';
import {
  InvalidPrimaryTeacherError,
  StudentDomainRuleError,
  StudentNisAlreadyExistsError,
} from '../domain/students.policies';
import type {
  CurriculumGradeEntity,
  CurriculumGradeRepository,
} from '../../curriculum/domain/curriculum.repositories';
import type {
  ParentDetailEntity,
  ParentRepository,
  StudentDetailEntity,
  StudentRepository,
} from '../domain/students.repositories';
import { StudentsService } from './students.service';

const TKI_ID = '11111111-1111-4111-8111-111111111111';
const KBP_ID = '22222222-2222-4222-8222-222222222222';
const PARENT_ID = '33333333-3333-4333-8333-333333333333';
const TEACHER_ID = '44444444-4444-4444-8444-444444444444';
const GRADE_G3_ID = '55555555-5555-4555-8555-555555555555';
const GRADE_G4_ID = '66666666-6666-4666-8666-666666666666';
const STUDENT_ID = '77777777-7777-4777-8777-777777777777';

function makeActor(overrides?: Partial<ActorContext>): ActorContext {
  return {
    userId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    role: 'BRANCH_ADMIN',
    branchId: TKI_ID,
    ...overrides,
  };
}

function makeGrade(id: string, code: string, order: number): CurriculumGradeEntity {
  return {
    id,
    code,
    name: `Grade ${order}`,
    schoolLevel: 'SD',
    gradeOrder: order,
    coverColorName: 'Kuning',
    coverColorHex: '#EAB308',
    targetBooksPerYear: 15,
    hasOfficialCertificate: true,
    minCouponsForCert: 8,
    minRegularBooksForCert: 10,
    minStarBooksForCert: 1,
    createdAt: new Date('2026-01-01T00:00:00Z'),
  };
}

function makeStudentDetail(overrides?: Partial<StudentDetailEntity>): StudentDetailEntity {
  return {
    id: STUDENT_ID,
    branchId: TKI_ID,
    branchCode: 'TKI',
    branchName: 'Sakamoto TKI',
    parentId: PARENT_ID,
    parentName: 'Ibu Rara',
    parentPhoneWhatsapp: '+6281234567890',
    parentMembersCount: 2,
    primaryTeacherId: TEACHER_ID,
    primaryTeacherName: 'Marlinne',
    primaryTeacherNickname: 'Ms. Marlinne',
    nis: 'SS070280002',
    fullName: 'Leandra Mathilda Kaurrany',
    nickname: 'Rara',
    gender: 'P',
    birthDate: '2017-03-16',
    formalSchoolName: 'SD Kristen',
    schoolLevel: 'SD',
    formalSchoolGrade: 'Grade 4',
    activeSakamotoGradeId: GRADE_G4_ID,
    activeSakamotoGradeCode: 'SD_G4',
    activeSakamotoGradeName: 'Grade 4',
    activeSakamotoGradeOrder: 4,
    activeSakamotoGradeColorHex: '#EAB308',
    bookLanguage: 'ID',
    classType: 'REGULAR',
    status: 'ACTIVE',
    joinedDate: '2026-10-01',
    uptTestedAt: '2026-09-25',
    isUptExempt: false,
    uptNotes: 'Internal UPT diagnosis',
    uptWorksheetUrl: 'sakura/branches/tki/upt-worksheets/abc.pdf',
    startingBookId: null,
    sessionCreditBalance: 8,
    rewardPointBalance: 12,
    createdAt: new Date('2026-10-01T00:00:00Z'),
    updatedAt: new Date('2026-10-01T00:00:00Z'),
    deletedAt: null,
    parent: {
      id: PARENT_ID,
      familyLabel: 'Keluarga Kaurrany',
      displayName: 'Keluarga Kaurrany',
      phoneSecondary: null,
      address: 'TKI',
      members: [
        {
          id: '99999999-9999-4999-8999-999999999999',
          parentId: PARENT_ID,
          userId: '88888888-8888-4888-8888-888888888888',
          fullName: 'Ibu Rara',
          phoneWhatsapp: '+6281234567890',
          email: 'ibu.rara@example.com',
          emailVerified: true,
          isActive: true,
          lastLoginAt: null,
          relationship: 'MOTHER',
          isPrimaryContact: true,
          receiveWaNotifications: true,
          createdAt: new Date('2026-10-01T00:00:00Z'),
          updatedAt: new Date('2026-10-01T00:00:00Z'),
        },
      ],
    },
    siblings: [],
    ...overrides,
  };
}

describe('StudentsService', () => {
  function setup() {
    const studentRepo = {
      findMany: vi.fn(),
      findById: vi.fn(),
      findByNis: vi.fn().mockResolvedValue(null),
      create: vi.fn().mockResolvedValue(makeStudentDetail()),
      createWithNewParent: vi.fn().mockResolvedValue(makeStudentDetail()),
      update: vi.fn().mockResolvedValue(makeStudentDetail()),
      softDelete: vi.fn().mockResolvedValue(true),
      restore: vi.fn().mockResolvedValue(makeStudentDetail()),
    } as unknown as StudentRepository;

    const parentRepo = {
      findById: vi.fn().mockResolvedValue({
        id: PARENT_ID,
        branchId: TKI_ID,
      } as ParentDetailEntity),
    } as unknown as ParentRepository;

    const gradeRepo = {
      findAll: vi.fn(),
      findAllWithStats: vi.fn(),
      findById: vi.fn().mockImplementation(async (_actor, id: string) => {
        if (id === GRADE_G3_ID) return makeGrade(GRADE_G3_ID, 'SD_G3', 3);
        if (id === GRADE_G4_ID) return makeGrade(GRADE_G4_ID, 'SD_G4', 4);
        return null;
      }),
      findByIdWithStats: vi.fn(),
      findByCode: vi.fn(),
      update: vi.fn(),
    } as unknown as CurriculumGradeRepository;

    const branchRepo = {
      findById: vi.fn().mockResolvedValue({ id: TKI_ID }),
    } as unknown as BranchRepository;

    const userRepo = {
      findById: vi.fn().mockResolvedValue({
        id: TEACHER_ID,
        role: 'TEACHER',
        branchId: TKI_ID,
        isActive: true,
      }),
      findByEmail: vi.fn().mockResolvedValue(null),
      findByPhoneWhatsapp: vi.fn().mockResolvedValue(null),
    } as unknown as UserRepository;

    const storageService = {
      assertValidReference: vi.fn().mockResolvedValue(undefined),
      resolveSignedUrlForKey: vi.fn().mockResolvedValue('https://signed.example.com/upt.pdf'),
    } as unknown as StorageService;

    const service = new StudentsService(
      studentRepo,
      parentRepo,
      gradeRepo,
      branchRepo,
      userRepo,
      storageService,
    );

    return { service, studentRepo, parentRepo, gradeRepo, branchRepo, userRepo, storageService };
  }

  it('rejects grade downgrade on new registration (RB-REG-04)', async () => {
    const { service } = setup();

    await expect(
      service.create(makeActor(), {
        parentId: PARENT_ID,
        fullName: 'Anak Baru',
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 4',
        activeSakamotoGradeId: GRADE_G3_ID,
        bookLanguage: 'ID',
        classType: 'REGULAR',
        status: 'ACTIVE',
        isUptExempt: false,
      }),
    ).rejects.toThrow(StudentDomainRuleError);
  });

  it('rejects assigning a teacher from another branch as primaryTeacherId', async () => {
    const { service, userRepo } = setup();
    vi.mocked(userRepo.findById).mockResolvedValue({
      id: TEACHER_ID,
      role: 'TEACHER',
      branchId: KBP_ID,
      isActive: true,
    } as never);

    await expect(
      service.create(makeActor(), {
        parentId: PARENT_ID,
        primaryTeacherId: TEACHER_ID,
        fullName: 'Anak Baru',
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 4',
        activeSakamotoGradeId: GRADE_G4_ID,
        bookLanguage: 'ID',
        classType: 'REGULAR',
        status: 'ACTIVE',
        isUptExempt: false,
      }),
    ).rejects.toThrow(InvalidPrimaryTeacherError);
  });

  it('rejects duplicate NIS before inserting', async () => {
    const { service, studentRepo } = setup();
    vi.mocked(studentRepo.findByNis).mockResolvedValue({ id: 'other', nis: 'SS070280002' });

    await expect(
      service.create(makeActor(), {
        parentId: PARENT_ID,
        nis: 'SS070280002',
        fullName: 'Anak Baru',
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 4',
        activeSakamotoGradeId: GRADE_G4_ID,
        bookLanguage: 'ID',
        classType: 'REGULAR',
        status: 'ACTIVE',
        isUptExempt: false,
      }),
    ).rejects.toThrow(StudentNisAlreadyExistsError);
  });

  it('validates UPT_WORKSHEET reference and returns presigned URL for staff', async () => {
    const { service, storageService } = setup();

    const created = await service.create(
      makeActor(),
      {
        parentId: PARENT_ID,
        primaryTeacherId: TEACHER_ID,
        fullName: 'Leandra Mathilda Kaurrany',
        schoolLevel: 'SD',
        formalSchoolGrade: 'Grade 4',
        activeSakamotoGradeId: GRADE_G4_ID,
        bookLanguage: 'ID',
        classType: 'REGULAR',
        status: 'ACTIVE',
        isUptExempt: false,
        uptWorksheetUrl: 'sakura/branches/tki/upt-worksheets/abc.pdf',
      },
      new Date('2026-12-30T10:00:00Z'),
    );

    expect(storageService.assertValidReference).toHaveBeenCalledWith(
      expect.anything(),
      'sakura/branches/tki/upt-worksheets/abc.pdf',
      { expectedCategory: 'UPT_WORKSHEET', expectedBranchId: TKI_ID },
    );
    expect(created.uptWorksheetSignedUrl).toBe('https://signed.example.com/upt.pdf');
  });

  it('redacts internal UPT notes and worksheet URL for PARENT role', async () => {
    const { service, studentRepo } = setup();
    vi.mocked(studentRepo.findById).mockResolvedValue(makeStudentDetail());

    const detail = await service.getById(makeActor({ role: 'PARENT' }), STUDENT_ID);
    expect(detail.uptNotes).toBeNull();
    expect(detail.uptWorksheetUrl).toBeNull();
    expect('uptWorksheetSignedUrl' in detail).toBe(false);
  });

  it('allows independent formalSchoolGrade update on enrolled student (RB-REG-05)', async () => {
    const { service, studentRepo } = setup();
    vi.mocked(studentRepo.findById).mockResolvedValue(
      makeStudentDetail({
        formalSchoolGrade: 'Grade 3',
        activeSakamotoGradeId: GRADE_G3_ID,
      }),
    );

    await expect(
      service.update(makeActor(), STUDENT_ID, {
        formalSchoolGrade: 'Grade 4',
      }),
    ).resolves.toBeDefined();
    expect(studentRepo.update).toHaveBeenCalledWith(expect.anything(), STUDENT_ID, {
      formalSchoolGrade: 'Grade 4',
    });
  });
});
