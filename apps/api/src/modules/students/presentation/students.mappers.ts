import type {
  CurriculumGradeDto,
  ParentChildSummaryDto,
  ParentDetailDto,
  ParentDto,
  ParentMemberDto,
  ParentMeResponse,
  ParentPortalChildDto,
  StudentDetailDto,
  StudentDto,
} from '@sakura/shared';
import type {
  CurriculumGradeEntity,
  ParentChildSummaryEntity,
  ParentDetailEntity,
  ParentEntity,
  ParentMemberEntity,
  ParentMeEntity,
  StudentDetailEntity,
  StudentEntity,
} from '../domain/students.repositories';

export function mapCurriculumGradeToDto(entity: CurriculumGradeEntity): CurriculumGradeDto {
  return {
    id: entity.id,
    code: entity.code,
    name: entity.name,
    schoolLevel: entity.schoolLevel,
    gradeOrder: Number(entity.gradeOrder),
    coverColorName: entity.coverColorName,
    coverColorHex: entity.coverColorHex,
    targetBooksPerYear: entity.targetBooksPerYear === null ? null : Number(entity.targetBooksPerYear),
    hasOfficialCertificate: entity.hasOfficialCertificate,
    minCouponsForCert: Number(entity.minCouponsForCert),
    minRegularBooksForCert: Number(entity.minRegularBooksForCert),
    minStarBooksForCert: Number(entity.minStarBooksForCert),
    createdAt: entity.createdAt.toISOString(),
  };
}

export function mapChildSummaryToDto(child: ParentChildSummaryEntity): ParentChildSummaryDto {
  return {
    id: child.id,
    nis: child.nis,
    fullName: child.fullName,
    nickname: child.nickname,
    schoolLevel: child.schoolLevel,
    formalSchoolGrade: child.formalSchoolGrade,
    activeSakamotoGradeId: child.activeSakamotoGradeId,
    activeSakamotoGradeCode: child.activeSakamotoGradeCode,
    activeSakamotoGradeName: child.activeSakamotoGradeName,
    activeSakamotoGradeColorHex: child.activeSakamotoGradeColorHex,
    bookLanguage: child.bookLanguage,
    classType: child.classType,
    status: child.status,
    primaryTeacherId: child.primaryTeacherId,
    primaryTeacherName: child.primaryTeacherName,
    joinedDate: child.joinedDate,
  };
}

export function mapChildSummaryToPortalDto(
  child: ParentChildSummaryEntity,
): ParentPortalChildDto {
  return {
    ...mapChildSummaryToDto(child),
    sessionCreditBalance: child.sessionCreditBalance,
    rewardPointBalance: child.rewardPointBalance,
  };
}

export function mapParentMemberToDto(entity: ParentMemberEntity): ParentMemberDto {
  return {
    id: entity.id,
    parentId: entity.parentId,
    userId: entity.userId,
    fullName: entity.fullName,
    phoneWhatsapp: entity.phoneWhatsapp,
    email: entity.email,
    emailVerified: entity.emailVerified,
    isActive: entity.isActive,
    lastLoginAt: entity.lastLoginAt ? entity.lastLoginAt.toISOString() : null,
    relationship: entity.relationship,
    isPrimaryContact: entity.isPrimaryContact,
    receiveWaNotifications: entity.receiveWaNotifications,
    createdAt: entity.createdAt.toISOString(),
    updatedAt: entity.updatedAt.toISOString(),
  };
}

export function mapParentToDto(entity: ParentEntity): ParentDto {
  return {
    id: entity.id,
    branchId: entity.branchId,
    branchCode: entity.branchCode,
    branchName: entity.branchName,
    familyLabel: entity.familyLabel,
    displayName: entity.displayName,
    phoneSecondary: entity.phoneSecondary,
    address: entity.address,
    notes: entity.notes,
    childrenCount: entity.childrenCount,
    children: entity.children.map((child) => ({
      id: child.id,
      fullName: child.fullName,
      nickname: child.nickname,
      status: child.status,
    })),
    membersCount: entity.membersCount,
    primaryMember: mapParentMemberToDto(entity.primaryMember),
    members: entity.members.map(mapParentMemberToDto),
    createdAt: entity.createdAt.toISOString(),
    updatedAt: entity.updatedAt.toISOString(),
  };
}

export function mapParentToDetailDto(entity: ParentDetailEntity): ParentDetailDto {
  return {
    ...mapParentToDto(entity),
    children: entity.children.map(mapChildSummaryToDto),
  };
}

/** Parent-safe projection — strictly omits internal staff `notes`. */
export function mapParentToMeDto(entity: ParentMeEntity): ParentMeResponse {
  return {
    id: entity.id,
    branchId: entity.branchId,
    branchCode: entity.branchCode,
    branchName: entity.branchName,
    familyLabel: entity.familyLabel,
    displayName: entity.displayName,
    phoneSecondary: entity.phoneSecondary,
    address: entity.address,
    currentMember: entity.currentMember,
    coGuardians: entity.coGuardians,
    children: entity.children.map(mapChildSummaryToPortalDto),
  };
}

export function mapStudentToDto(
  entity: StudentEntity,
  options?: { uptWorksheetSignedUrl?: string | null; redactInternalNotes?: boolean },
): StudentDto {
  const redact = options?.redactInternalNotes === true;
  return {
    id: entity.id,
    branchId: entity.branchId,
    branchCode: entity.branchCode,
    branchName: entity.branchName,
    parentId: entity.parentId,
    parentName: entity.parentName,
    parentPhoneWhatsapp: entity.parentPhoneWhatsapp,
    parentMembersCount: entity.parentMembersCount,
    primaryTeacherId: entity.primaryTeacherId,
    primaryTeacherName: entity.primaryTeacherName,
    primaryTeacherNickname: entity.primaryTeacherNickname,
    nis: entity.nis,
    fullName: entity.fullName,
    nickname: entity.nickname,
    gender: entity.gender,
    birthDate: entity.birthDate,
    formalSchoolName: entity.formalSchoolName,
    schoolLevel: entity.schoolLevel,
    formalSchoolGrade: entity.formalSchoolGrade,
    activeSakamotoGradeId: entity.activeSakamotoGradeId,
    activeSakamotoGradeCode: entity.activeSakamotoGradeCode,
    activeSakamotoGradeName: entity.activeSakamotoGradeName,
    activeSakamotoGradeOrder: entity.activeSakamotoGradeOrder,
    activeSakamotoGradeColorHex: entity.activeSakamotoGradeColorHex,
    bookLanguage: entity.bookLanguage,
    classType: entity.classType,
    status: entity.status,
    joinedDate: entity.joinedDate,
    uptTestedAt: entity.uptTestedAt,
    isUptExempt: entity.isUptExempt,
    uptNotes: redact ? null : entity.uptNotes,
    uptWorksheetUrl: redact ? null : entity.uptWorksheetUrl,
    ...(options && 'uptWorksheetSignedUrl' in options && !redact
      ? { uptWorksheetSignedUrl: options.uptWorksheetSignedUrl ?? null }
      : {}),
    startingBookId: entity.startingBookId,
    startingBookCode: entity.startingBookCode ?? null,
    startingBookTitle: entity.startingBookTitle ?? null,
    sessionCreditBalance: entity.sessionCreditBalance,
    rewardPointBalance: entity.rewardPointBalance,
    createdAt: entity.createdAt.toISOString(),
    updatedAt: entity.updatedAt.toISOString(),
    deletedAt: entity.deletedAt ? entity.deletedAt.toISOString() : null,
  };
}

export function mapStudentToDetailDto(
  entity: StudentDetailEntity,
  options?: { uptWorksheetSignedUrl?: string | null; redactInternalNotes?: boolean },
): StudentDetailDto {
  return {
    ...mapStudentToDto(entity, options),
    parent: {
      id: entity.parent.id,
      familyLabel: entity.parent.familyLabel,
      displayName: entity.parent.displayName,
      phoneSecondary: entity.parent.phoneSecondary,
      address: entity.parent.address,
      members: entity.parent.members.map(mapParentMemberToDto),
    },
    siblings: entity.siblings.map(mapChildSummaryToDto),
  };
}
