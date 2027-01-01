import { Inject, Injectable, Optional } from '@nestjs/common';
import {
  formatTodayJakartaIsoDate,
  normalizeParentMembersPrimary,
  type CreateStudentInput,
  type ListStudentsQuery,
  type PaginatedStudentsResponse,
  type StudentDetailDto,
  type UpdateStudentInput,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import {
  BranchNotFoundError,
  UserContactAlreadyExistsError,
} from '../../organization/domain/organization.policies';
import {
  BRANCH_REPOSITORY,
  USER_REPOSITORY,
  type BranchRepository,
  type UserRepository,
} from '../../organization/domain/repositories';
import { StorageService } from '../../storage/application/storage.service';
import {
  assertTenantBranchForWrite,
  assertValidBookLanguage,
  assertValidFormalGradeMatchesLevel,
  assertValidInitialSakamotoPlacement,
  assertValidParentMembers,
  assertValidPrimaryTeacher,
  assertValidUptPlacement,
  CurriculumGradeNotFoundError,
  ParentBranchMismatchError,
  ParentNotFoundError,
  StudentNisAlreadyExistsError,
  StudentNotFoundError,
} from '../domain/students.policies';
import {
  BOOK_REPOSITORY,
  CURRICULUM_GRADE_REPOSITORY,
  type BookRepository,
  type CurriculumGradeRepository,
} from '../../curriculum/domain/curriculum.repositories';
import { BookInactiveError, BookNotFoundError } from '../../curriculum/domain/curriculum.policies';
import {
  PARENT_REPOSITORY,
  STUDENT_REPOSITORY,
  type ParentRepository,
  type StudentRepository,
} from '../domain/students.repositories';
import { mapStudentToDetailDto, mapStudentToDto } from '../presentation/students.mappers';

@Injectable()
export class StudentsService {
  constructor(
    @Inject(STUDENT_REPOSITORY) private readonly studentRepo: StudentRepository,
    @Inject(PARENT_REPOSITORY) private readonly parentRepo: ParentRepository,
    @Inject(CURRICULUM_GRADE_REPOSITORY)
    private readonly gradeRepo: CurriculumGradeRepository,
    @Inject(BRANCH_REPOSITORY) private readonly branchRepo: BranchRepository,
    @Inject(USER_REPOSITORY) private readonly userRepo: UserRepository,
    @Optional() @Inject(StorageService) private readonly storageService?: StorageService,
    @Optional() @Inject(BOOK_REPOSITORY) private readonly bookRepo?: BookRepository,
  ) {}

  async list(actor: ActorContext, query: ListStudentsQuery): Promise<PaginatedStudentsResponse> {
    const isParent = actor.role === 'PARENT';
    const { data, total } = await this.studentRepo.findMany(actor, query);

    const mapped = await Promise.all(
      data.map(async (student) =>
        mapStudentToDto(student, {
          redactInternalNotes: isParent,
          uptWorksheetSignedUrl:
            !isParent && this.storageService
              ? await this.storageService.resolveSignedUrlForKey(student.uptWorksheetUrl)
              : null,
        }),
      ),
    );

    return {
      data: mapped,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / query.pageSize),
      },
    };
  }

  async getById(
    actor: ActorContext,
    id: string,
    options?: { includeDeleted?: boolean },
  ): Promise<StudentDetailDto> {
    const isParent = actor.role === 'PARENT';
    const student = await this.studentRepo.findById(actor, id, {
      includeDeleted: !isParent && options?.includeDeleted === true,
    });
    if (!student) {
      throw new StudentNotFoundError(id);
    }

    const signedUrl =
      !isParent && this.storageService
        ? await this.storageService.resolveSignedUrlForKey(student.uptWorksheetUrl)
        : null;

    return mapStudentToDetailDto(student, {
      redactInternalNotes: isParent,
      uptWorksheetSignedUrl: signedUrl,
    });
  }

  async create(
    actor: ActorContext,
    input: CreateStudentInput,
    now: Date = new Date(),
  ): Promise<StudentDetailDto> {
    let branchId: string;
    let existingParentId: string | null = null;

    if (input.parentId) {
      const parent = await this.parentRepo.findById(actor, input.parentId);
      if (!parent) {
        throw new ParentNotFoundError(input.parentId);
      }
      if (input.branchId && input.branchId !== parent.branchId) {
        throw new ParentBranchMismatchError();
      }
      branchId = assertTenantBranchForWrite(actor, parent.branchId);
      existingParentId = parent.id;
    } else {
      branchId = assertTenantBranchForWrite(actor, input.branchId ?? null);
      const branch = await this.branchRepo.findById(actor, branchId);
      if (!branch) {
        throw new BranchNotFoundError(branchId);
      }
    }

    const grade = await this.gradeRepo.findById(actor, input.activeSakamotoGradeId);
    if (!grade) {
      throw new CurriculumGradeNotFoundError(input.activeSakamotoGradeId);
    }

    assertValidInitialSakamotoPlacement({
      schoolLevel: input.schoolLevel,
      formalSchoolGrade: input.formalSchoolGrade,
      targetGradeOrder: Number(grade.gradeOrder),
      targetGradeSchoolLevel: grade.schoolLevel,
    });

    assertValidBookLanguage(input.schoolLevel, input.bookLanguage);

    assertValidUptPlacement({
      isUptExempt: input.isUptExempt,
      uptTestedAt: input.uptTestedAt ?? null,
      now,
    });

    if (input.primaryTeacherId) {
      const teacher = await this.userRepo.findById(actor, input.primaryTeacherId);
      assertValidPrimaryTeacher(teacher, branchId);
    }

    if (input.startingBookId && this.bookRepo) {
      const startingBook = await this.bookRepo.findById(actor, input.startingBookId);
      if (!startingBook) {
        throw new BookNotFoundError(input.startingBookId);
      }
      if (!startingBook.isActive) {
        throw new BookInactiveError(startingBook.bookCode);
      }
    }

    if (input.nis) {
      const dupNis = await this.studentRepo.findByNis(actor, input.nis);
      if (dupNis) {
        throw new StudentNisAlreadyExistsError(input.nis);
      }
    }

    if (this.storageService && input.uptWorksheetUrl) {
      await this.storageService.assertValidReference(actor, input.uptWorksheetUrl, {
        expectedCategory: 'UPT_WORKSHEET',
        expectedBranchId: branchId,
      });
    }

    const joinedDate = input.joinedDate ?? formatTodayJakartaIsoDate(now);
    const studentFields = {
      branchId,
      primaryTeacherId: input.primaryTeacherId ?? null,
      nis: input.nis ?? null,
      fullName: input.fullName,
      nickname: input.nickname ?? null,
      gender: input.gender ?? null,
      birthDate: input.birthDate ?? null,
      formalSchoolName: input.formalSchoolName ?? null,
      schoolLevel: input.schoolLevel,
      formalSchoolGrade: input.formalSchoolGrade,
      activeSakamotoGradeId: input.activeSakamotoGradeId,
      bookLanguage: input.bookLanguage,
      classType: input.classType,
      status: input.status,
      joinedDate,
      uptTestedAt: input.uptTestedAt ?? null,
      isUptExempt: input.isUptExempt,
      uptNotes: input.uptNotes ?? null,
      uptWorksheetUrl: input.uptWorksheetUrl ?? null,
      startingBookId: input.startingBookId ?? null,
    };

    let created;
    if (existingParentId) {
      created = await this.studentRepo.create(actor, {
        ...studentFields,
        parentId: existingParentId,
      });
    } else if (input.newParent) {
      assertValidParentMembers(input.newParent.members);
      const normalizedMembers = normalizeParentMembersPrimary(input.newParent.members);

      for (const member of normalizedMembers) {
        const existingPhone = await this.userRepo.findByPhoneWhatsapp(actor, member.phoneWhatsapp);
        if (existingPhone) {
          throw new UserContactAlreadyExistsError('phoneWhatsapp', member.phoneWhatsapp);
        }
        if (member.email) {
          const existingEmail = await this.userRepo.findByEmail(actor, member.email);
          if (existingEmail) {
            throw new UserContactAlreadyExistsError('email', member.email);
          }
        }
      }

      created = await this.studentRepo.createWithNewParent(
        actor,
        {
          branchId,
          familyLabel: input.newParent.familyLabel ?? null,
          phoneSecondary: input.newParent.phoneSecondary ?? null,
          address: input.newParent.address ?? null,
          notes: input.newParent.notes ?? null,
          members: normalizedMembers.map((m) => ({
            fullName: m.fullName,
            phoneWhatsapp: m.phoneWhatsapp,
            email: m.email ?? null,
            relationship: m.relationship,
            isPrimaryContact: m.isPrimaryContact,
            receiveWaNotifications: m.receiveWaNotifications,
            isActive: m.isActive,
          })),
        },
        studentFields,
      );
    } else {
      throw new ParentNotFoundError();
    }

    const signedUrl = this.storageService
      ? await this.storageService.resolveSignedUrlForKey(created.uptWorksheetUrl)
      : null;

    return mapStudentToDetailDto(created, { uptWorksheetSignedUrl: signedUrl });
  }

  async update(
    actor: ActorContext,
    id: string,
    input: UpdateStudentInput,
    now: Date = new Date(),
  ): Promise<StudentDetailDto> {
    const current = await this.studentRepo.findById(actor, id, { includeDeleted: true });
    if (!current) {
      throw new StudentNotFoundError(id);
    }

    assertTenantBranchForWrite(actor, current.branchId);

    if (input.parentId && input.parentId !== current.parentId) {
      const targetParent = await this.parentRepo.findById(actor, input.parentId);
      if (!targetParent) {
        throw new ParentNotFoundError(input.parentId);
      }
      if (targetParent.branchId !== current.branchId) {
        throw new ParentBranchMismatchError();
      }
    }

    if (input.primaryTeacherId) {
      const teacher = await this.userRepo.findById(actor, input.primaryTeacherId);
      assertValidPrimaryTeacher(teacher, current.branchId);
    }

    if (input.activeSakamotoGradeId && input.activeSakamotoGradeId !== current.activeSakamotoGradeId) {
      const grade = await this.gradeRepo.findById(actor, input.activeSakamotoGradeId);
      if (!grade) {
        throw new CurriculumGradeNotFoundError(input.activeSakamotoGradeId);
      }
    }

    if (
      input.startingBookId &&
      input.startingBookId !== current.startingBookId &&
      this.bookRepo
    ) {
      const startingBook = await this.bookRepo.findById(actor, input.startingBookId);
      if (!startingBook) {
        throw new BookNotFoundError(input.startingBookId);
      }
      if (!startingBook.isActive) {
        throw new BookInactiveError(startingBook.bookCode);
      }
    }

    // RB-REG-05: formal grade and Sakamoto grade may evolve independently after enrollment.
    // We still ensure formalSchoolGrade matches schoolLevel, bookLanguage matches schoolLevel,
    // and UPT fields remain internally consistent.
    const nextSchoolLevel = input.schoolLevel ?? current.schoolLevel;
    const nextFormalGrade = input.formalSchoolGrade ?? current.formalSchoolGrade;
    const nextBookLanguage = input.bookLanguage ?? current.bookLanguage;
    const nextIsUptExempt = input.isUptExempt ?? current.isUptExempt;
    const nextUptTestedAt =
      input.uptTestedAt !== undefined ? input.uptTestedAt : current.uptTestedAt;

    assertValidFormalGradeMatchesLevel(nextSchoolLevel, nextFormalGrade);
    assertValidBookLanguage(nextSchoolLevel, nextBookLanguage);
    assertValidUptPlacement({
      isUptExempt: nextIsUptExempt,
      uptTestedAt: nextUptTestedAt,
      now,
    });

    if (input.nis && input.nis !== current.nis) {
      const dupNis = await this.studentRepo.findByNis(actor, input.nis);
      if (dupNis && dupNis.id !== id) {
        throw new StudentNisAlreadyExistsError(input.nis);
      }
    }

    if (this.storageService && input.uptWorksheetUrl) {
      await this.storageService.assertValidReference(actor, input.uptWorksheetUrl, {
        expectedCategory: 'UPT_WORKSHEET',
        expectedBranchId: current.branchId,
      });
    }

    const updated = await this.studentRepo.update(actor, id, input);
    if (!updated) {
      throw new StudentNotFoundError(id);
    }

    const signedUrl = this.storageService
      ? await this.storageService.resolveSignedUrlForKey(updated.uptWorksheetUrl)
      : null;

    return mapStudentToDetailDto(updated, { uptWorksheetSignedUrl: signedUrl });
  }

  async softDelete(actor: ActorContext, id: string): Promise<void> {
    const current = await this.studentRepo.findById(actor, id, { includeDeleted: false });
    if (!current) {
      throw new StudentNotFoundError(id);
    }
    assertTenantBranchForWrite(actor, current.branchId);
    await this.studentRepo.softDelete(actor, id);
  }

  async restore(actor: ActorContext, id: string): Promise<StudentDetailDto> {
    const current = await this.studentRepo.findById(actor, id, { includeDeleted: true });
    if (!current) {
      throw new StudentNotFoundError(id);
    }
    assertTenantBranchForWrite(actor, current.branchId);
    const restored = await this.studentRepo.restore(actor, id);
    if (!restored) {
      throw new StudentNotFoundError(id);
    }
    const signedUrl = this.storageService
      ? await this.storageService.resolveSignedUrlForKey(restored.uptWorksheetUrl)
      : null;
    return mapStudentToDetailDto(restored, { uptWorksheetSignedUrl: signedUrl });
  }
}
