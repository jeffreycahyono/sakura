import { Inject, Injectable } from '@nestjs/common';
import type { CreateRoomInput, ListRoomsQuery, UpdateRoomInput } from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';
import {
  BranchNotFoundError,
  RoomNameAlreadyExistsError,
  RoomNotFoundError,
} from '../domain/organization.policies';
import {
  BRANCH_REPOSITORY,
  ROOM_REPOSITORY,
  type BranchRepository,
  type RoomEntity,
  type RoomRepository,
} from '../domain/repositories';

@Injectable()
export class RoomsService {
  constructor(
    @Inject(ROOM_REPOSITORY) private readonly roomRepo: RoomRepository,
    @Inject(BRANCH_REPOSITORY) private readonly branchRepo: BranchRepository,
  ) {}

  async listByBranch(
    actor: ActorContext,
    branchId: string,
    query: ListRoomsQuery,
  ): Promise<RoomEntity[]> {
    const branch = await this.branchRepo.findById(actor, branchId);
    if (!branch) {
      throw new BranchNotFoundError(branchId);
    }
    return this.roomRepo.findByBranch(actor, branchId, query);
  }

  async create(
    actor: ActorContext,
    branchId: string,
    input: CreateRoomInput,
  ): Promise<RoomEntity> {
    const branch = await this.branchRepo.findById(actor, branchId);
    if (!branch) {
      throw new BranchNotFoundError(branchId);
    }
    const existing = await this.roomRepo.findByBranchAndName(actor, branchId, input.name);
    if (existing) {
      throw new RoomNameAlreadyExistsError(input.name);
    }
    return this.roomRepo.create(actor, branchId, input);
  }

  async update(actor: ActorContext, id: string, input: UpdateRoomInput): Promise<RoomEntity> {
    const current = await this.roomRepo.findById(actor, id);
    if (!current) {
      throw new RoomNotFoundError(id);
    }

    if (input.name && input.name !== current.name) {
      const existing = await this.roomRepo.findByBranchAndName(actor, current.branchId, input.name);
      if (existing && existing.id !== id) {
        throw new RoomNameAlreadyExistsError(input.name);
      }
    }

    const updated = await this.roomRepo.update(actor, id, input);
    if (!updated) {
      throw new RoomNotFoundError(id);
    }
    return updated;
  }

  async delete(actor: ActorContext, id: string): Promise<void> {
    const deleted = await this.roomRepo.delete(actor, id);
    if (!deleted) {
      throw new RoomNotFoundError(id);
    }
  }
}
