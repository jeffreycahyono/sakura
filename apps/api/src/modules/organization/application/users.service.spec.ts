import { describe, expect, it, vi } from 'vitest';
import type { ActorContext } from '../../../common/auth/actor-context';
import {
  BranchNotFoundError,
  InvalidBranchAssignmentError,
  LastActiveOwnerError,
  LastActiveSuperAdminError,
  ParentCreationForbiddenError,
  UserContactAlreadyExistsError,
  UserManagementForbiddenError,
} from '../domain/organization.policies';
import type { BranchRepository, UserEntity, UserRepository } from '../domain/repositories';
import { UsersService } from './users.service';

const superAdminActor: ActorContext = { userId: null, role: 'SUPER_ADMIN', branchId: null };
const ownerActor: ActorContext = { userId: null, role: 'OWNER', branchId: null };
const tkiId = '11111111-1111-4111-8111-111111111111';

function makeUser(overrides: Partial<UserEntity> = {}): UserEntity {
  const now = new Date('2026-12-19T00:00:00.000Z');
  return {
    id: '33333333-3333-4333-8333-333333333333',
    branchId: null,
    branchCode: null,
    branchName: null,
    role: 'OWNER',
    email: 'vanny@sakamoto-center.id',
    phoneWhatsapp: '+6281100000001',
    fullName: 'Vanny',
    nickname: 'Ms. Vanny',
    teacherSpecialization: null,
    signatureImageUrl: null,
    isActive: true,
    lastLoginAt: null,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

function makeBranchRepo(exists = true): BranchRepository {
  return {
    findMany: vi.fn(),
    findById: vi.fn().mockResolvedValue(exists ? { id: tkiId } : null),
    findByCode: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  };
}

function makeUserRepo(overrides: Partial<UserRepository> = {}): UserRepository {
  return {
    findMany: vi.fn().mockResolvedValue({ data: [makeUser()], total: 1 }),
    findById: vi.fn().mockResolvedValue(makeUser()),
    findByEmail: vi.fn().mockResolvedValue(null),
    findByPhoneWhatsapp: vi.fn().mockResolvedValue(null),
    countActiveOwners: vi.fn().mockResolvedValue(1),
    create: vi.fn().mockImplementation(async (_actor, input) => makeUser({ ...input })),
    update: vi.fn().mockImplementation(async (_actor, _id, input) => makeUser({ ...input })),
    ...overrides,
  };
}

describe('UsersService', () => {
  it('blocks creating bare PARENT account in Domain 1', async () => {
    const service = new UsersService(makeUserRepo(), makeBranchRepo());
    await expect(
      service.create(ownerActor, {
        role: 'PARENT' as 'TEACHER',
        branchId: null,
        fullName: 'Parent',
        isActive: true,
      }),
    ).rejects.toBeInstanceOf(ParentCreationForbiddenError);
  });

  it('rejects TEACHER without valid branchId (RB-ORG-01)', async () => {
    const service = new UsersService(makeUserRepo(), makeBranchRepo());
    await expect(
      service.create(ownerActor, {
        role: 'TEACHER',
        branchId: null,
        fullName: 'Teacher',
        isActive: true,
      }),
    ).rejects.toBeInstanceOf(InvalidBranchAssignmentError);
  });

  it('rejects TEACHER assigned to non-existent branch', async () => {
    const service = new UsersService(makeUserRepo(), makeBranchRepo(false));
    await expect(
      service.create(ownerActor, {
        role: 'TEACHER',
        branchId: tkiId,
        fullName: 'Teacher',
        isActive: true,
      }),
    ).rejects.toBeInstanceOf(BranchNotFoundError);
  });

  it('rejects duplicate email or phoneWhatsapp', async () => {
    const emailConflict = new UsersService(
      makeUserRepo({ findByEmail: vi.fn().mockResolvedValue(makeUser()) }),
      makeBranchRepo(),
    );
    await expect(
      emailConflict.create(ownerActor, {
        role: 'TEACHER',
        branchId: tkiId,
        fullName: 'Dup Email',
        email: 'vanny@sakamoto-center.id',
        isActive: true,
      }),
    ).rejects.toBeInstanceOf(UserContactAlreadyExistsError);

    const phoneConflict = new UsersService(
      makeUserRepo({ findByPhoneWhatsapp: vi.fn().mockResolvedValue(makeUser()) }),
      makeBranchRepo(),
    );
    await expect(
      phoneConflict.create(ownerActor, {
        role: 'TEACHER',
        branchId: tkiId,
        fullName: 'Dup Phone',
        phoneWhatsapp: '+6281100000001',
        isActive: true,
      }),
    ).rejects.toBeInstanceOf(UserContactAlreadyExistsError);
  });

  it('prevents deactivating or demoting the last active OWNER (even by SUPER_ADMIN)', async () => {
    const userRepo = makeUserRepo({
      findById: vi.fn().mockResolvedValue(makeUser({ role: 'OWNER', isActive: true })),
      countActiveOwners: vi.fn().mockResolvedValue(1),
    });
    const service = new UsersService(userRepo, makeBranchRepo());

    await expect(
      service.update(superAdminActor, '33333333-3333-4333-8333-333333333333', { isActive: false }),
    ).rejects.toBeInstanceOf(LastActiveOwnerError);

    await expect(
      service.update(superAdminActor, '33333333-3333-4333-8333-333333333333', {
        role: 'BRANCH_ADMIN',
        branchId: tkiId,
      }),
    ).rejects.toBeInstanceOf(LastActiveOwnerError);
  });

  it('prevents OWNER from deactivating or modifying OWNER or SUPER_ADMIN accounts', async () => {
    const userRepo = makeUserRepo({
      findById: vi.fn().mockResolvedValue(makeUser({ role: 'OWNER', isActive: true })),
      countActiveOwners: vi.fn().mockResolvedValue(2),
    });
    const service = new UsersService(userRepo, makeBranchRepo());

    await expect(
      service.update(ownerActor, '33333333-3333-4333-8333-333333333333', { isActive: false }),
    ).rejects.toBeInstanceOf(UserManagementForbiddenError);
  });

  it('prevents deactivating the last active SUPER_ADMIN', async () => {
    const userRepo = makeUserRepo({
      findById: vi.fn().mockResolvedValue(makeUser({ role: 'SUPER_ADMIN', isActive: true })),
      countActiveByRole: vi.fn().mockResolvedValue(1),
    });
    const service = new UsersService(userRepo, makeBranchRepo());

    await expect(
      service.update(superAdminActor, '33333333-3333-4333-8333-333333333333', { isActive: false }),
    ).rejects.toBeInstanceOf(LastActiveSuperAdminError);
  });

  it('allows SUPER_ADMIN to deactivate an OWNER when another active OWNER exists', async () => {
    const userRepo = makeUserRepo({
      findById: vi.fn().mockResolvedValue(makeUser({ role: 'OWNER', isActive: true })),
      countActiveOwners: vi.fn().mockResolvedValue(2),
    });
    const service = new UsersService(userRepo, makeBranchRepo());

    const updated = await service.update(superAdminActor, '33333333-3333-4333-8333-333333333333', {
      isActive: false,
    });
    expect(updated.isActive).toBe(false);
  });
});
