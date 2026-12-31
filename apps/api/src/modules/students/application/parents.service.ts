import { Inject, Injectable } from '@nestjs/common';
import {
  normalizeParentMembersPrimary,
  type CreateParentInput,
  type CreateParentMemberInput,
  type ListParentsQuery,
  type PaginatedParentsResponse,
  type ParentDetailDto,
  type ParentMeResponse,
  type RemoveParentMemberResponse,
  type UpdateParentInput,
  type UpdateParentMemberInput,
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
import {
  assertCanRemoveParentMember,
  assertTenantBranchForWrite,
  assertValidParentMembers,
  ParentMemberNotFoundError,
  ParentNotFoundError,
} from '../domain/students.policies';
import { PARENT_REPOSITORY, type ParentRepository } from '../domain/students.repositories';
import {
  mapParentMemberToDto,
  mapParentToDetailDto,
  mapParentToDto,
  mapParentToMeDto,
} from '../presentation/students.mappers';

@Injectable()
export class ParentsService {
  constructor(
    @Inject(PARENT_REPOSITORY) private readonly parentRepo: ParentRepository,
    @Inject(BRANCH_REPOSITORY) private readonly branchRepo: BranchRepository,
    @Inject(USER_REPOSITORY) private readonly userRepo: UserRepository,
  ) {}

  async list(actor: ActorContext, query: ListParentsQuery): Promise<PaginatedParentsResponse> {
    const { data, total } = await this.parentRepo.findMany(actor, query);
    return {
      data: data.map(mapParentToDto),
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / query.pageSize),
      },
    };
  }

  async getMe(actor: ActorContext): Promise<ParentMeResponse> {
    if (!actor.userId) {
      throw new ParentNotFoundError();
    }
    const parent = await this.parentRepo.findMeByUserId(actor, actor.userId);
    if (!parent) {
      throw new ParentNotFoundError();
    }
    return mapParentToMeDto(parent);
  }

  async getById(actor: ActorContext, id: string): Promise<ParentDetailDto> {
    const parent = await this.parentRepo.findById(actor, id);
    if (!parent) {
      throw new ParentNotFoundError(id);
    }
    return mapParentToDetailDto(parent);
  }

  async create(actor: ActorContext, input: CreateParentInput): Promise<ParentDetailDto> {
    const branchId = assertTenantBranchForWrite(actor, input.branchId ?? null);

    const branch = await this.branchRepo.findById(actor, branchId);
    if (!branch) {
      throw new BranchNotFoundError(branchId);
    }

    assertValidParentMembers(input.members);
    const normalizedMembers = normalizeParentMembersPrimary(input.members);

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

    const created = await this.parentRepo.createWithUsers(actor, {
      branchId,
      familyLabel: input.familyLabel ?? null,
      phoneSecondary: input.phoneSecondary ?? null,
      address: input.address ?? null,
      notes: input.notes ?? null,
      members: normalizedMembers.map((m) => ({
        fullName: m.fullName,
        phoneWhatsapp: m.phoneWhatsapp,
        email: m.email ?? null,
        relationship: m.relationship,
        isPrimaryContact: m.isPrimaryContact,
        receiveWaNotifications: m.receiveWaNotifications,
        isActive: m.isActive,
      })),
    });

    return mapParentToDetailDto(created);
  }

  async update(
    actor: ActorContext,
    id: string,
    input: UpdateParentInput,
  ): Promise<ParentDetailDto> {
    const current = await this.parentRepo.findById(actor, id);
    if (!current) {
      throw new ParentNotFoundError(id);
    }

    assertTenantBranchForWrite(actor, current.branchId);

    const updated = await this.parentRepo.updateHousehold(actor, id, input);
    if (!updated) {
      throw new ParentNotFoundError(id);
    }
    return mapParentToDetailDto(updated);
  }

  async addMember(
    actor: ActorContext,
    parentId: string,
    input: CreateParentMemberInput,
  ): Promise<ParentDetailDto> {
    const household = await this.parentRepo.findById(actor, parentId);
    if (!household) {
      throw new ParentNotFoundError(parentId);
    }
    assertTenantBranchForWrite(actor, household.branchId);

    const existingPhone = await this.userRepo.findByPhoneWhatsapp(actor, input.phoneWhatsapp);
    if (existingPhone) {
      throw new UserContactAlreadyExistsError('phoneWhatsapp', input.phoneWhatsapp);
    }
    if (input.email) {
      const existingEmail = await this.userRepo.findByEmail(actor, input.email);
      if (existingEmail) {
        throw new UserContactAlreadyExistsError('email', input.email);
      }
    }

    const updated = await this.parentRepo.addMember(actor, parentId, household.branchId, {
      fullName: input.fullName,
      phoneWhatsapp: input.phoneWhatsapp,
      email: input.email ?? null,
      relationship: input.relationship,
      isPrimaryContact: input.isPrimaryContact,
      receiveWaNotifications: input.receiveWaNotifications,
      isActive: input.isActive,
    });

    return mapParentToDetailDto(updated);
  }

  async updateMember(
    actor: ActorContext,
    parentId: string,
    memberId: string,
    input: UpdateParentMemberInput,
  ): Promise<ParentDetailDto> {
    const household = await this.parentRepo.findById(actor, parentId);
    if (!household) {
      throw new ParentNotFoundError(parentId);
    }
    assertTenantBranchForWrite(actor, household.branchId);

    const existingMember = household.members.find((m) => m.id === memberId);
    if (!existingMember) {
      throw new ParentMemberNotFoundError(memberId);
    }

    if (input.phoneWhatsapp && input.phoneWhatsapp !== existingMember.phoneWhatsapp) {
      const dupPhone = await this.userRepo.findByPhoneWhatsapp(actor, input.phoneWhatsapp);
      if (dupPhone && dupPhone.id !== existingMember.userId) {
        throw new UserContactAlreadyExistsError('phoneWhatsapp', input.phoneWhatsapp);
      }
    }

    if (input.email && input.email !== existingMember.email) {
      const dupEmail = await this.userRepo.findByEmail(actor, input.email);
      if (dupEmail && dupEmail.id !== existingMember.userId) {
        throw new UserContactAlreadyExistsError('email', input.email);
      }
    }

    const updated = await this.parentRepo.updateMember(actor, parentId, memberId, input);
    if (!updated) {
      throw new ParentMemberNotFoundError(memberId);
    }
    return mapParentToDetailDto(updated);
  }

  async removeMember(
    actor: ActorContext,
    parentId: string,
    memberId: string,
  ): Promise<RemoveParentMemberResponse> {
    const household = await this.parentRepo.findById(actor, parentId);
    if (!household) {
      throw new ParentNotFoundError(parentId);
    }
    assertTenantBranchForWrite(actor, household.branchId);

    const exists = household.members.some((m) => m.id === memberId);
    if (!exists) {
      throw new ParentMemberNotFoundError(memberId);
    }

    assertCanRemoveParentMember(household.members.length);

    const result = await this.parentRepo.removeMember(actor, parentId, memberId);
    if (!result) {
      throw new ParentMemberNotFoundError(memberId);
    }

    return {
      parent: mapParentToDetailDto(result.parent),
      promotedPrimaryMember: result.promotedPrimaryMember
        ? mapParentMemberToDto(result.promotedPrimaryMember)
        : null,
    };
  }
}
