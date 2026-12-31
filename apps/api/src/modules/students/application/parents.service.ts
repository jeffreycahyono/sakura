import { Inject, Injectable } from '@nestjs/common';
import type {
  CreateParentInput,
  ListParentsQuery,
  PaginatedParentsResponse,
  ParentDetailDto,
  ParentMeResponse,
  UpdateParentInput,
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
  assertTenantBranchForWrite,
  ParentNotFoundError,
} from '../domain/students.policies';
import { PARENT_REPOSITORY, type ParentRepository } from '../domain/students.repositories';
import {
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
    const parent = await this.parentRepo.findByUserId(actor, actor.userId);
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

    const created = await this.parentRepo.createWithUser(actor, {
      branchId,
      fullName: input.fullName,
      phoneWhatsapp: input.phoneWhatsapp,
      email: input.email ?? null,
      phoneSecondary: input.phoneSecondary ?? null,
      address: input.address ?? null,
      notes: input.notes ?? null,
      isActive: input.isActive,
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

    if (input.phoneWhatsapp && input.phoneWhatsapp !== current.phoneWhatsapp) {
      const existingPhone = await this.userRepo.findByPhoneWhatsapp(actor, input.phoneWhatsapp);
      if (existingPhone && existingPhone.id !== current.userId) {
        throw new UserContactAlreadyExistsError('phoneWhatsapp', input.phoneWhatsapp);
      }
    }

    if (input.email && input.email !== current.email) {
      const existingEmail = await this.userRepo.findByEmail(actor, input.email);
      if (existingEmail && existingEmail.id !== current.userId) {
        throw new UserContactAlreadyExistsError('email', input.email);
      }
    }

    const updated = await this.parentRepo.updateWithUser(actor, id, input);
    if (!updated) {
      throw new ParentNotFoundError(id);
    }
    return mapParentToDetailDto(updated);
  }
}
