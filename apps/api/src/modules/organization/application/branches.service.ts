import { Inject, Injectable, Optional } from '@nestjs/common';
import type {
  CreateBranchInput,
  ListBranchesQuery,
  UpdateBranchInput,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import { StorageService } from '../../storage/application/storage.service';
import {
  BranchCodeAlreadyExistsError,
  BranchNotFoundError,
} from '../domain/organization.policies';
import {
  BRANCH_REPOSITORY,
  type BranchRepository,
  type BranchWithCountsEntity,
} from '../domain/repositories';

@Injectable()
export class BranchesService {
  constructor(
    @Inject(BRANCH_REPOSITORY) private readonly branchRepo: BranchRepository,
    @Optional() @Inject(StorageService) private readonly storageService?: StorageService,
  ) {}

  async list(
    actor: ActorContext,
    query: ListBranchesQuery,
  ): Promise<BranchWithCountsEntity[]> {
    return this.branchRepo.findMany(actor, query);
  }

  async getById(actor: ActorContext, id: string): Promise<BranchWithCountsEntity> {
    const branch = await this.branchRepo.findById(actor, id);
    if (!branch) {
      throw new BranchNotFoundError(id);
    }
    return branch;
  }

  async create(
    actor: ActorContext,
    input: CreateBranchInput,
  ): Promise<BranchWithCountsEntity> {
    const existing = await this.branchRepo.findByCode(actor, input.code);
    if (existing) {
      throw new BranchCodeAlreadyExistsError(input.code);
    }

    if (this.storageService) {
      await this.storageService.assertValidReference(actor, input.logoUrl, {
        expectedCategory: 'BRANCH_LOGO',
      });
      await this.storageService.assertValidReference(actor, input.directorSignatureUrl, {
        expectedCategory: 'DIRECTOR_SIGNATURE',
      });
    }

    return this.branchRepo.create(actor, input);
  }

  async update(
    actor: ActorContext,
    id: string,
    input: UpdateBranchInput,
  ): Promise<BranchWithCountsEntity> {
    const current = await this.branchRepo.findById(actor, id);
    if (!current) {
      throw new BranchNotFoundError(id);
    }

    if (input.code && input.code !== current.code) {
      const existing = await this.branchRepo.findByCode(actor, input.code);
      if (existing && existing.id !== id) {
        throw new BranchCodeAlreadyExistsError(input.code);
      }
    }

    if (this.storageService) {
      await this.storageService.assertValidReference(actor, input.logoUrl, {
        expectedCategory: 'BRANCH_LOGO',
        expectedBranchId: id,
      });
      await this.storageService.assertValidReference(actor, input.directorSignatureUrl, {
        expectedCategory: 'DIRECTOR_SIGNATURE',
        expectedBranchId: id,
      });
    }

    const updated = await this.branchRepo.update(actor, id, input);
    if (!updated) {
      throw new BranchNotFoundError(id);
    }
    return updated;
  }
}
