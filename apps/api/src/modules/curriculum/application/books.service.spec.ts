import { describe, expect, it, vi } from 'vitest';
import type { ActorContext } from '../../../common/auth/actor-context';
import {
  BookCodeAlreadyExistsError,
  BookInUseError,
  CurriculumDomainRuleError,
} from '../domain/curriculum.policies';
import type {
  BookDetailEntity,
  BookRepository,
  CurriculumGradeEntity,
  CurriculumGradeRepository,
} from '../domain/curriculum.repositories';
import { BooksService } from './books.service';

const OWNER_ACTOR: ActorContext = {
  userId: '11111111-1111-4111-8111-111111111111',
  role: 'OWNER',
  branchId: null,
  impersonatedByUserId: null,
};

const SD_GRADE: CurriculumGradeEntity = {
  id: '22222222-2222-4222-8222-222222222222',
  code: 'SD_G1',
  name: 'Grade 1',
  schoolLevel: 'SD',
  gradeOrder: 1,
  coverColorName: 'Hijau',
  coverColorHex: '#22C55E',
  targetBooksPerYear: 15,
  hasOfficialCertificate: true,
  minCouponsForCert: 8,
  minRegularBooksForCert: 10,
  minStarBooksForCert: 1,
  createdAt: new Date('2026-01-01T00:00:00Z'),
};

const TK_GRADE: CurriculumGradeEntity = {
  ...SD_GRADE,
  id: '33333333-3333-4333-8333-333333333333',
  code: 'TK',
  name: 'TK',
  schoolLevel: 'TK',
  gradeOrder: 0,
  hasOfficialCertificate: false,
};

function makeBook(overrides?: Partial<BookDetailEntity>): BookDetailEntity {
  return {
    id: '44444444-4444-4444-8444-444444444444',
    curriculumGradeId: SD_GRADE.id,
    curriculumGradeCode: 'SD_G1',
    curriculumGradeName: 'Grade 1',
    schoolLevel: 'SD',
    curriculumGradeOrder: 1,
    curriculumGradeColorHex: '#22C55E',
    bookLanguage: 'ID',
    bookCode: 'WHN-01',
    subjectPrefix: 'WHN',
    serialNumber: 1,
    title: 'Whole Numbers',
    category: 'REGULAR',
    isStarBook: false,
    hasEhbTest: true,
    totalPages: 37,
    sequenceOrder: 1,
    notes: null,
    isActive: true,
    topicsCount: 0,
    ehbTopicsCount: 0,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    topics: [],
    ...overrides,
  };
}

describe('BooksService', () => {
  function setup() {
    const bookRepo = {
      findMany: vi.fn(),
      findById: vi.fn().mockResolvedValue(makeBook()),
      findByNaturalKey: vi.fn().mockResolvedValue(null),
      findByCodes: vi.fn().mockResolvedValue([]),
      create: vi.fn().mockResolvedValue(makeBook()),
      update: vi.fn().mockResolvedValue(makeBook()),
      countStudentReferences: vi.fn().mockResolvedValue(0),
      delete: vi.fn().mockResolvedValue(true),
      upsertBatchFromCatalog: vi.fn(),
    } as unknown as BookRepository;

    const gradeRepo = {
      findAll: vi.fn().mockResolvedValue([TK_GRADE, SD_GRADE]),
      findAllWithStats: vi.fn(),
      findById: vi.fn().mockImplementation(async (_actor, id: string) => {
        if (id === SD_GRADE.id) return SD_GRADE;
        if (id === TK_GRADE.id) return TK_GRADE;
        return null;
      }),
      findByIdWithStats: vi.fn(),
      findByCode: vi.fn(),
      update: vi.fn(),
    } as unknown as CurriculumGradeRepository;

    return { bookRepo, gradeRepo, service: new BooksService(bookRepo, gradeRepo) };
  }

  it('creates a book scoped by (grade, language, code)', async () => {
    const { service, bookRepo } = setup();
    const res = await service.create(OWNER_ACTOR, {
      curriculumGradeId: SD_GRADE.id,
      schoolLevel: 'SD',
      bookLanguage: 'ID',
      bookCode: 'WHN-01',
      subjectPrefix: 'WHN',
      serialNumber: 1,
      title: 'Whole Numbers',
      category: 'REGULAR',
      isStarBook: false,
      hasEhbTest: true,
      totalPages: 37,
      sequenceOrder: 1,
      notes: null,
      isActive: true,
    });
    expect(res.bookCode).toBe('WHN-01');
    expect(bookRepo.findByNaturalKey).toHaveBeenCalledWith(OWNER_ACTOR, {
      curriculumGradeId: SD_GRADE.id,
      bookLanguage: 'ID',
      bookCode: 'WHN-01',
    });
  });

  it('rejects duplicate (grade, language, code) with BookCodeAlreadyExistsError', async () => {
    const { service, bookRepo } = setup();
    vi.mocked(bookRepo.findByNaturalKey).mockResolvedValueOnce(makeBook());
    await expect(
      service.create(OWNER_ACTOR, {
        curriculumGradeId: SD_GRADE.id,
        schoolLevel: 'SD',
        bookLanguage: 'ID',
        bookCode: 'WHN-01',
        subjectPrefix: 'WHN',
        serialNumber: 1,
        title: 'Whole Numbers',
        category: 'REGULAR',
        isStarBook: false,
        hasEhbTest: true,
        totalPages: 37,
        sequenceOrder: 1,
        notes: null,
        isActive: true,
      }),
    ).rejects.toBeInstanceOf(BookCodeAlreadyExistsError);
  });

  it('enforces grade schoolLevel from DB (RB-EVA-04)', async () => {
    const { service } = setup();
    await expect(
      service.create(OWNER_ACTOR, {
        curriculumGradeId: TK_GRADE.id,
        schoolLevel: 'SD',
        bookLanguage: 'BILINGUAL',
        bookCode: 'FB-1',
        subjectPrefix: 'FB',
        serialNumber: 1,
        title: 'Fun Book 1',
        category: 'REGULAR',
        isStarBook: false,
        hasEhbTest: true,
        totalPages: 40,
        sequenceOrder: 1,
        notes: null,
        isActive: true,
      }),
    ).rejects.toBeInstanceOf(CurriculumDomainRuleError);
  });

  it('blocks deletion when referenced by students', async () => {
    const { service, bookRepo } = setup();
    vi.mocked(bookRepo.countStudentReferences).mockResolvedValueOnce(2);
    await expect(
      service.delete(OWNER_ACTOR, '44444444-4444-4444-8444-444444444444'),
    ).rejects.toBeInstanceOf(BookInUseError);
  });

  it('bulk deletes unreferenced books and reports blocked/not-found books cleanly', async () => {
    const { service, bookRepo } = setup();
    const idFree = '44444444-4444-4444-8444-444444444441';
    const idBusy = '44444444-4444-4444-8444-444444444442';
    const idMissing = '44444444-4444-4444-8444-444444444443';

    vi.mocked(bookRepo.findById).mockImplementation(async (_actor, id) => {
      if (id === idFree) return makeBook({ id: idFree, bookCode: 'WHN-01' });
      if (id === idBusy) return makeBook({ id: idBusy, bookCode: 'WHN-02' });
      return null;
    });
    vi.mocked(bookRepo.countStudentReferences).mockImplementation(async (_actor, id) =>
      id === idBusy ? 3 : 0,
    );

    const res = await service.bulkDelete(OWNER_ACTOR, {
      ids: [idFree, idBusy, idMissing, idFree],
    });
    expect(res.deletedCount).toBe(1);
    expect(res.deletedIds).toEqual([idFree]);
    expect(res.blockedBooks).toHaveLength(1);
    expect(res.blockedBooks[0]?.refCount).toBe(3);
    expect(res.notFoundIds).toEqual([idMissing]);
  });
});
