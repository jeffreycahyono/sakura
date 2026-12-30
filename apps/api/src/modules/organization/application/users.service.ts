import { Inject, Injectable, Optional } from '@nestjs/common';
import {
  isGlobalRole,
  type CreateStaffUserInput,
  type ListUsersQuery,
  type PaginatedUsersResponse,
  type UpdateUserInput,
} from '@sakura/shared';
import { hashPassword } from 'better-auth/crypto';
import type { ActorContext } from '../../../common/auth/actor-context';
import { StorageService } from '../../storage/application/storage.service';
import {
  assertCanLeaveOwnerState,
  assertCanLeaveSuperAdminState,
  assertCanManageUser,
  assertStaffRoleAllowed,
  assertValidUserBranchAssignment,
  BranchNotFoundError,
  UserContactAlreadyExistsError,
  UserNotFoundError,
} from '../domain/organization.policies';
import {
  BRANCH_REPOSITORY,
  USER_REPOSITORY,
  type BranchRepository,
  type UserEntity,
  type UserRepository,
} from '../domain/repositories';
import { mapUserToDto } from '../presentation/organization.mappers';

@Injectable()
export class UsersService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: UserRepository,
    @Inject(BRANCH_REPOSITORY) private readonly branchRepo: BranchRepository,
    @Optional() @Inject(StorageService) private readonly storageService?: StorageService,
  ) {}

  async list(actor: ActorContext, query: ListUsersQuery): Promise<PaginatedUsersResponse> {
    const { data, total } = await this.userRepo.findMany(actor, query);
    const mapped = await Promise.all(
      data.map(async (user) =>
        mapUserToDto(user, {
          signatureImageSignedUrl: this.storageService
            ? await this.storageService.resolveSignedUrlForKey(user.signatureImageUrl)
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

  async getById(actor: ActorContext, id: string): Promise<UserEntity> {
    const user = await this.userRepo.findById(actor, id);
    if (!user) {
      throw new UserNotFoundError(id);
    }
    return user;
  }

  async create(actor: ActorContext, input: CreateStaffUserInput): Promise<UserEntity> {
    assertStaffRoleAllowed(input.role);
    const branchId = isGlobalRole(input.role) ? null : (input.branchId ?? null);
    assertValidUserBranchAssignment(input.role, branchId);
    assertCanManageUser(actor, { role: input.role, branchId });

    if (branchId) {
      const branch = await this.branchRepo.findById(actor, branchId);
      if (!branch) {
        throw new BranchNotFoundError(branchId);
      }
    }

    if (input.email) {
      const existingEmail = await this.userRepo.findByEmail(actor, input.email);
      if (existingEmail) {
        throw new UserContactAlreadyExistsError('email', input.email);
      }
    }

    if (input.phoneWhatsapp) {
      const existingPhone = await this.userRepo.findByPhoneWhatsapp(actor, input.phoneWhatsapp);
      if (existingPhone) {
        throw new UserContactAlreadyExistsError('phoneWhatsapp', input.phoneWhatsapp);
      }
    }

    if (this.storageService) {
      await this.storageService.assertValidReference(actor, input.signatureImageUrl, {
        expectedCategory: 'TEACHER_SIGNATURE',
        expectedBranchId: branchId,
      });
    }

    const passwordHash = input.password ? await hashPassword(input.password) : null;

    return this.userRepo.create(actor, {
      role: input.role,
      branchId,
      fullName: input.fullName,
      nickname: input.nickname ?? null,
      email: input.email ?? null,
      phoneWhatsapp: input.phoneWhatsapp ?? null,
      teacherSpecialization: input.teacherSpecialization ?? null,
      signatureImageUrl: input.signatureImageUrl ?? null,
      isActive: input.isActive,
      passwordHash,
    });
  }

  async update(actor: ActorContext, id: string, input: UpdateUserInput): Promise<UserEntity> {
    const current = await this.userRepo.findById(actor, id);
    if (!current) {
      throw new UserNotFoundError(id);
    }

    const nextRole = input.role ?? current.role;
    const nextIsActive = input.isActive ?? current.isActive;
    const nextBranchId =
      input.branchId !== undefined
        ? input.branchId
        : isGlobalRole(nextRole)
          ? null
          : current.branchId;

    assertValidUserBranchAssignment(nextRole, nextBranchId);
    assertCanManageUser(
      actor,
      { id: current.id, role: current.role, branchId: current.branchId },
      { role: nextRole, branchId: nextBranchId },
    );

    const isTargetCurrentlyActiveSuperAdmin =
      current.role === 'SUPER_ADMIN' && current.isActive;
    if (isTargetCurrentlyActiveSuperAdmin && !(nextRole === 'SUPER_ADMIN' && nextIsActive)) {
      const activeSuperAdminCount = this.userRepo.countActiveByRole
        ? await this.userRepo.countActiveByRole(actor, 'SUPER_ADMIN')
        : 0;
      assertCanLeaveSuperAdminState({
        activeSuperAdminCount,
        isTargetCurrentlyActiveSuperAdmin,
        nextRole,
        nextIsActive,
      });
    }

    const isTargetCurrentlyActiveOwner = current.role === 'OWNER' && current.isActive;
    if (isTargetCurrentlyActiveOwner && !(nextRole === 'OWNER' && nextIsActive)) {
      const activeOwnerCount = await this.userRepo.countActiveOwners(actor);
      assertCanLeaveOwnerState({
        activeOwnerCount,
        isTargetCurrentlyActiveOwner,
        nextRole,
        nextIsActive,
      });
    }

    if (nextBranchId && nextBranchId !== current.branchId) {
      const branch = await this.branchRepo.findById(actor, nextBranchId);
      if (!branch) {
        throw new BranchNotFoundError(nextBranchId);
      }
    }

    if (input.email && input.email !== current.email) {
      const existingEmail = await this.userRepo.findByEmail(actor, input.email);
      if (existingEmail && existingEmail.id !== id) {
        throw new UserContactAlreadyExistsError('email', input.email);
      }
    }

    if (input.phoneWhatsapp && input.phoneWhatsapp !== current.phoneWhatsapp) {
      const existingPhone = await this.userRepo.findByPhoneWhatsapp(actor, input.phoneWhatsapp);
      if (existingPhone && existingPhone.id !== id) {
        throw new UserContactAlreadyExistsError('phoneWhatsapp', input.phoneWhatsapp);
      }
    }

    if (this.storageService) {
      await this.storageService.assertValidReference(actor, input.signatureImageUrl, {
        expectedCategory: 'TEACHER_SIGNATURE',
        expectedBranchId: nextBranchId,
      });
    }

    const normalizedUpdate: UpdateUserInput = {
      ...input,
      branchId: isGlobalRole(nextRole) ? null : input.branchId,
    };

    const updated = await this.userRepo.update(actor, id, normalizedUpdate);
    if (!updated) {
      throw new UserNotFoundError(id);
    }
    return updated;
  }
}
