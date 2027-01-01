import type {
  BookLanguage,
  ClassType,
  ListParentsQuery,
  ListStudentsQuery,
  ParentRelationship,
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

export interface ParentMemberEntity {
  id: string;
  parentId: string;
  userId: string;
  fullName: string;
  phoneWhatsapp: string | null;
  email: string | null;
  emailVerified: boolean;
  isActive: boolean;
  lastLoginAt: Date | null;
  relationship: ParentRelationship;
  isPrimaryContact: boolean;
  receiveWaNotifications: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ParentListChildEntity {
  id: string;
  fullName: string;
  nickname: string | null;
  status: StudentStatus;
}

export interface ParentEntity {
  id: string;
  branchId: string;
  branchCode: string;
  branchName: string;
  familyLabel: string | null;
  displayName: string;
  phoneSecondary: string | null;
  address: string | null;
  notes: string | null;
  childrenCount: number;
  children: ParentListChildEntity[];
  membersCount: number;
  primaryMember: ParentMemberEntity;
  members: ParentMemberEntity[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ParentDetailEntity extends ParentEntity {
  children: ParentChildSummaryEntity[];
}

export interface ParentMeEntity {
  id: string;
  branchId: string;
  branchCode: string;
  branchName: string;
  familyLabel: string | null;
  displayName: string;
  phoneSecondary: string | null;
  address: string | null;
  currentMember: {
    id: string;
    userId: string;
    fullName: string;
    phoneWhatsapp: string | null;
    email: string | null;
    emailVerified: boolean;
    relationship: ParentRelationship;
    isPrimaryContact: boolean;
    receiveWaNotifications: boolean;
  };
  coGuardians: Array<{
    fullName: string;
    relationship: ParentRelationship;
    isPrimaryContact: boolean;
  }>;
  children: ParentChildSummaryEntity[];
}

export interface CreateParentMemberRepoInput {
  fullName: string;
  phoneWhatsapp: string;
  email: string | null;
  relationship: ParentRelationship;
  isPrimaryContact: boolean;
  receiveWaNotifications: boolean;
  isActive: boolean;
}

export interface UpdateParentMemberRepoInput {
  fullName?: string;
  phoneWhatsapp?: string | null;
  email?: string | null;
  relationship?: ParentRelationship;
  isPrimaryContact?: boolean;
  receiveWaNotifications?: boolean;
  isActive?: boolean;
}

export interface CreateParentRepoInput {
  branchId: string;
  familyLabel: string | null;
  phoneSecondary: string | null;
  address: string | null;
  notes: string | null;
  members: CreateParentMemberRepoInput[];
}

export interface UpdateParentRepoInput {
  familyLabel?: string | null;
  phoneSecondary?: string | null;
  address?: string | null;
  notes?: string | null;
}

export interface RemoveParentMemberRepoResult {
  parent: ParentDetailEntity;
  promotedPrimaryMember: ParentMemberEntity | null;
}

export interface StudentEntity {
  id: string;
  branchId: string;
  branchCode: string;
  branchName: string;
  parentId: string;
  parentName: string;
  parentPhoneWhatsapp: string | null;
  parentMembersCount: number;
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
  startingBookCode?: string | null;
  startingBookTitle?: string | null;
  sessionCreditBalance: number;
  rewardPointBalance: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface StudentDetailEntity extends StudentEntity {
  parent: {
    id: string;
    familyLabel: string | null;
    displayName: string;
    phoneSecondary: string | null;
    address: string | null;
    members: ParentMemberEntity[];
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
  findMeByUserId(actor: ActorContext, userId: string): Promise<ParentMeEntity | null>;
  createWithUsers(actor: ActorContext, input: CreateParentRepoInput): Promise<ParentDetailEntity>;
  updateHousehold(
    actor: ActorContext,
    id: string,
    input: UpdateParentRepoInput,
  ): Promise<ParentDetailEntity | null>;
  addMember(
    actor: ActorContext,
    parentId: string,
    branchId: string,
    input: CreateParentMemberRepoInput,
  ): Promise<ParentDetailEntity>;
  updateMember(
    actor: ActorContext,
    parentId: string,
    memberId: string,
    input: UpdateParentMemberRepoInput,
  ): Promise<ParentDetailEntity | null>;
  removeMember(
    actor: ActorContext,
    parentId: string,
    memberId: string,
  ): Promise<RemoveParentMemberRepoResult | null>;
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
