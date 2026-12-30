import { describe, expect, it, vi } from 'vitest';
import type { ActorContext } from '../../../common/auth/actor-context';
import {
  BranchNotFoundError,
  RoomNameAlreadyExistsError,
  RoomNotFoundError,
} from '../domain/organization.policies';
import type { BranchRepository, RoomEntity, RoomRepository } from '../domain/repositories';
import { RoomsService } from './rooms.service';

const ownerActor: ActorContext = { userId: null, role: 'OWNER', branchId: null };
const tkiId = '11111111-1111-4111-8111-111111111111';

function makeRoom(overrides: Partial<RoomEntity> = {}): RoomEntity {
  return {
    id: '44444444-4444-4444-8444-444444444444',
    branchId: tkiId,
    name: 'Ruang TK',
    dedicatedLevel: 'TK',
    capacity: 5,
    isActive: true,
    createdAt: new Date('2026-12-19T00:00:00.000Z'),
    ...overrides,
  };
}

describe('RoomsService', () => {
  const branchRepo = (exists = true): BranchRepository => ({
    findMany: vi.fn(),
    findById: vi.fn().mockResolvedValue(exists ? { id: tkiId } : null),
    findByCode: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  });

  const roomRepo = (overrides: Partial<RoomRepository> = {}): RoomRepository => ({
    findByBranch: vi.fn().mockResolvedValue([makeRoom()]),
    findById: vi.fn().mockResolvedValue(makeRoom()),
    findByBranchAndName: vi.fn().mockResolvedValue(null),
    create: vi.fn().mockImplementation(async (_actor, branchId, input) =>
      makeRoom({ branchId, ...input }),
    ),
    update: vi.fn().mockImplementation(async (_actor, _id, input) => makeRoom({ ...input })),
    delete: vi.fn().mockResolvedValue(true),
    ...overrides,
  });

  it('throws BranchNotFoundError when listing or creating rooms for missing branch', async () => {
    const service = new RoomsService(roomRepo(), branchRepo(false));
    await expect(service.listByBranch(ownerActor, tkiId, {})).rejects.toBeInstanceOf(
      BranchNotFoundError,
    );
    await expect(
      service.create(ownerActor, tkiId, { name: 'Ruang A', capacity: 5, isActive: true }),
    ).rejects.toBeInstanceOf(BranchNotFoundError);
  });

  it('rejects duplicate room name in the same branch', async () => {
    const service = new RoomsService(
      roomRepo({ findByBranchAndName: vi.fn().mockResolvedValue(makeRoom()) }),
      branchRepo(true),
    );
    await expect(
      service.create(ownerActor, tkiId, { name: 'Ruang TK', capacity: 5, isActive: true }),
    ).rejects.toBeInstanceOf(RoomNameAlreadyExistsError);
  });

  it('throws RoomNotFoundError on update or delete of missing room', async () => {
    const service = new RoomsService(
      roomRepo({ findById: vi.fn().mockResolvedValue(null), delete: vi.fn().mockResolvedValue(false) }),
      branchRepo(true),
    );
    await expect(service.update(ownerActor, 'missing', { name: 'X' })).rejects.toBeInstanceOf(
      RoomNotFoundError,
    );
    await expect(service.delete(ownerActor, 'missing')).rejects.toBeInstanceOf(RoomNotFoundError);
  });
});
