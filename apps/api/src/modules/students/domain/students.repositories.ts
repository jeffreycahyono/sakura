import type {
  BookLanguage,
  ClassType,
  ListParentsQuery,
  ListStudentsQuery,
  SchoolLevel,
  StudentGender,
  StudentStatus,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';

export const CURRICULUM_GRADE_REPOSITORY = Symbol('CURRICULUM_GRADE_REPOSITORY');
export const PARENT_REPOSITORY = Symbol('PARENT_REPOSITORY');
export const STUDENT_REPOSITORY = Symbol('STUDENT_REPOSITORY');

export interface CurriculumGradeEntity {
  id: string;
  code: string;
  name: string;
  schoolLevel: SchoolLevel;
  gradeOrder: number;
  coverColorName: string | null;
  coverColorHex: string | null;
  targetBooksPerYear: number | null;
  hasOfficialCertificate: boolean;
  minCouponsForCert: number;
  minRegularBooksForCert: number;
  minStarBooksForCert: number;
  createdAt: Date;
}

export interface ParentChildSummaryEntity {
  id: string;
  nis: string | null;
  fullName: string;
  nickname: string | null;
  schoolLevel: SchoolLevel;
  formalSchoolGrade: string;
  activeSakamotoGradeId: string;
  activeSakamotoGradeCode: string;
  activeSakamotoGradeName: string;
  activeSakamotoGradeColorHex: string | null;
  bookLanguage: BookLanguage;
  classType: ClassType;
  status: StudentStatus;
  primaryTeacherId: string | null;
  primaryTeacherName: string | null;
  joinedDate: string;
  sessionCreditBalance: number;
  rewardPointBalance: number;
}

export interface ParentEntity {
  id: string;
  userId: string;
  branchId: string;
  branchCode: string;
  branchName: string;
  fullName: string;
  phoneWhatsapp: string | null;
  email: string | null;
  emailVerified: boolean;
  isActive: boolean;
  lastLoginAt: Date | null;
  phoneSecondary: string | null;
  address: string | null;
  notes: string | null;
  childrenCount: number;
  children?: ParentChildSummaryEntity[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ParentDetailEntity extends ParentEntity {
  children: ParentChildSummaryEntity[];
}

export interface CreateParentRepoInput {
  branchId: string;
  fullName: string;
  phoneWhatsapp: string;
  email: string | null;
  phoneSecondary: string | null;
  address: string | null;
  notes: string | null;
  isActive: boolean;
}

export interface UpdateParentRepoInput {
  fullName?: string;
  phoneWhatsapp?: string | null;
  email?: string | null;
  phoneSecondary?: string | null;
  address?: string | null;
  notes?: string | null;
  isActive?: boolean;
}

export interface StudentEntity {
  id: string;
  branchId: string;
  branchCode: string;
  branchName: string;
  parentId: string;
  parentName: string;
  parentPhoneWhatsapp: string | null;
  primaryTeacherId: string | null;
  primaryTeacherName: string | null;
  primaryTeacherNickname: string | null;
  nis: string | null;
  fullName: string;
  nickname: string | null;
  gender: StudentGender | null;
  birthDate: string | null;
  formalSchoolName: string | null;
  schoolLevel: SchoolLevel;
  formalSchoolGrade: string;
  activeSakamotoGradeId: string;
  activeSakamotoGradeCode: string;
  activeSakamotoGradeName: string;
  activeSakamotoGradeOrder: number;
  activeSakamotoGradeColorHex: string | null;
  bookLanguage: BookLanguage;
  classType: ClassType;
  status: StudentStatus;
  joinedDate: string;
  uptTestedAt: string | null;
  isUptExempt: boolean;
  uptNotes: string | null;
  uptWorksheetUrl: string | null;
  startingBookId: string | null;
  sessionCreditBalance: number;
  rewardPointBalance: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface StudentDetailEntity extends StudentEntity {
  parent: {
    id: string;
    userId: string;
    fullName: string;
    phoneWhatsapp: string | null;
    phoneSecondary: string | null;
    email: string | null;
    emailVerified: boolean;
    address: string | null;
  };
  siblings: ParentChildSummaryEntity[];
}

export interface CreateStudentRepoInput {
  branchId: string;
  parentId: string;
  primaryTeacherId: string | null;
  nis: string | null;
  fullName: string;
  nickname: string | null;
  gender: StudentGender | null;
  birthDate: string | null;
  formalSchoolName: string | null;
  schoolLevel: SchoolLevel;
  formalSchoolGrade: string;
  activeSakamotoGradeId: string;
  bookLanguage: BookLanguage;
  classType: ClassType;
  status: StudentStatus;
  joinedDate: string;
  uptTestedAt: string | null;
  isUptExempt: boolean;
  uptNotes: string | null;
  uptWorksheetUrl: string | null;
  startingBookId: string | null;
}

export interface UpdateStudentRepoInput {
  parentId?: string;
  primaryTeacherId?: string | null;
  nis?: string | null;
  fullName?: string;
  nickname?: string | null;
  gender?: StudentGender | null;
  birthDate?: string | null;
  formalSchoolName?: string | null;
  schoolLevel?: SchoolLevel;
  formalSchoolGrade?: string;
  activeSakamotoGradeId?: string;
  bookLanguage?: BookLanguage;
  classType?: ClassType;
  status?: StudentStatus;
  joinedDate?: string;
  uptTestedAt?: string | null;
  isUptExempt?: boolean;
  uptNotes?: string | null;
  uptWorksheetUrl?: string | null;
  startingBookId?: string | null;
}

export interface PaginatedRepoResult<T> {
  data: T[];
  total: number;
}

export interface CurriculumGradeRepository {
  findAll(actor: ActorContext): Promise<CurriculumGradeEntity[]>;
  findById(actor: ActorContext, id: string): Promise<CurriculumGradeEntity | null>;
}

export interface ParentRepository {
  findMany(actor: ActorContext, query: ListParentsQuery): Promise<PaginatedRepoResult<ParentEntity>>;
  findById(actor: ActorContext, id: string): Promise<ParentDetailEntity | null>;
  findByUserId(actor: ActorContext, userId: string): Promise<ParentDetailEntity | null>;
  createWithUser(actor: ActorContext, input: CreateParentRepoInput): Promise<ParentDetailEntity>;
  updateWithUser(
    actor: ActorContext,
    id: string,
    input: UpdateParentRepoInput,
  ): Promise<ParentDetailEntity | null>;
}

export interface StudentRepository {
  findMany(
    actor: ActorContext,
    query: ListStudentsQuery,
  ): Promise<PaginatedRepoResult<StudentEntity>>;
  findById(
    actor: ActorContext,
    id: string,
    options?: { includeDeleted?: boolean },
  ): Promise<StudentDetailEntity | null>;
  findByNis(actor: ActorContext, nis: string): Promise<{ id: string; nis: string } | null>;
  create(actor: ActorContext, input: CreateStudentRepoInput): Promise<StudentDetailEntity>;
  createWithNewParent(
    actor: ActorContext,
    newParent: CreateParentRepoInput,
    student: Omit<CreateStudentRepoInput, 'parentId'>,
  ): Promise<StudentDetailEntity>;
  update(
    actor: ActorContext,
    id: string,
    input: UpdateStudentRepoInput,
  ): Promise<StudentDetailEntity | null>;
  softDelete(actor: ActorContext, id: string): Promise<boolean>;
  restore(actor: ActorContext, id: string): Promise<StudentDetailEntity | null>;
}
