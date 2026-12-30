import type { BranchWithCountsDto, RoomDto, UserDto } from '@sakura/shared';
import type {
  BranchWithCountsEntity,
  RoomEntity,
  UserEntity,
} from '../domain/repositories';

export interface BranchSignedUrls {
  logoSignedUrl?: string | null;
  directorSignatureSignedUrl?: string | null;
}

export interface UserSignedUrls {
  signatureImageSignedUrl?: string | null;
}

export function mapBranchToDto(
  branch: BranchWithCountsEntity,
  signedUrls: BranchSignedUrls = {},
): BranchWithCountsDto {
  return {
    id: branch.id,
    code: branch.code,
    name: branch.name,
    legalEntityName: branch.legalEntityName,
    bankName: branch.bankName,
    bankAccountNumber: branch.bankAccountNumber,
    bankAccountHolder: branch.bankAccountHolder,
    address: branch.address,
    phoneWhatsapp: branch.phoneWhatsapp,
    logoUrl: branch.logoUrl,
    logoSignedUrl: signedUrls.logoSignedUrl ?? null,
    directorName: branch.directorName,
    directorSignatureUrl: branch.directorSignatureUrl,
    directorSignatureSignedUrl: signedUrls.directorSignatureSignedUrl ?? null,
    defaultMaxSlotCapacity: branch.defaultMaxSlotCapacity,
    showEhbNumericScore: branch.showEhbNumericScore,
    restrictTop3Predicates: branch.restrictTop3Predicates,
    isActive: branch.isActive,
    createdAt: branch.createdAt.toISOString(),
    updatedAt: branch.updatedAt.toISOString(),
    activeStaffCount: branch.activeStaffCount,
    activeRoomsCount: branch.activeRoomsCount,
  };
}

export function mapRoomToDto(room: RoomEntity): RoomDto {
  return {
    id: room.id,
    branchId: room.branchId,
    name: room.name,
    dedicatedLevel: room.dedicatedLevel,
    capacity: room.capacity,
    isActive: room.isActive,
    createdAt: room.createdAt.toISOString(),
  };
}

export function mapUserToDto(user: UserEntity, signedUrls: UserSignedUrls = {}): UserDto {
  return {
    id: user.id,
    branchId: user.branchId,
    branchCode: user.branchCode,
    branchName: user.branchName,
    role: user.role,
    email: user.email,
    phoneWhatsapp: user.phoneWhatsapp,
    fullName: user.fullName,
    nickname: user.nickname,
    teacherSpecialization: user.teacherSpecialization,
    signatureImageUrl: user.signatureImageUrl,
    signatureImageSignedUrl: signedUrls.signatureImageSignedUrl ?? null,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}
