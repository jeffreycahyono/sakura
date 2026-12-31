import { describe, expect, it, vi } from 'vitest';
import type { ActorContext } from '../../../common/auth/actor-context';
import { UserContactAlreadyExistsError } from '../../organization/domain/organization.policies';
import type { BranchRepository, UserRepository } from '../../organization/domain/repositories';
import type { ParentDetailEntity, ParentRepository } from '../domain/students.repositories';
import { ParentsService } from './parents.service';

const TKI_ID = '11111111-1111-4111-8111-111111111111';
const KBP_ID = '22222222-2222-4222-8222-222222222222';
const PARENT_ID = '33333333-3333-4333-8333-333333333333';
const USER_ID = '44444444-4444-4444-8444-444444444444';

function makeActor(overrides?: Partial<ActorContext>): ActorContext {
  return {
    userId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    role: 'BRANCH_ADMIN',
    branchId: TKI_ID,
    ...overrides,
  };
}

function makeParentDetail(overrides?: Partial<ParentDetailEntity>): ParentDetailEntity {
  return {
    id: PARENT_ID,
    userId: USER_ID,
    branchId: TKI_ID,
    branchCode: 'TKI',
    branchName: 'Sakamoto TKI',
    fullName: 'Ibu Rara',
    phoneWhatsapp: '+6281234567890',
    email: 'ibu.rara@example.com',
    emailVerified: true,
    isActive: true,
    lastLoginAt: null,
    phoneSecondary: '081234567891 (Ayah)',
    address: 'TKI Blok I No. 37',
    notes: 'Catatan internal admin',
    childrenCount: 1,
    children: [],
    createdAt: new Date('2026-10-01T00:00:00Z'),
    updatedAt: new Date('2026-10-01T00:00:00Z'),
    ...overrides,
  };
}

describe('ParentsService', () => {
  function setup() {
    const parentRepo = {
      findMany: vi.fn(),
      findById: vi.fn(),
      findByUserId: vi.fn(),
      createWithUser: vi.fn(),
      updateWithUser: vi.fn(),
    } as unknown as ParentRepository;

    const branchRepo = {
      findById: vi.fn().mockResolvedValue({ id: TKI_ID, code: 'TKI', name: 'Sakamoto TKI' }),
    } as unknown as BranchRepository;

    const userRepo = {
      findByPhoneWhatsapp: vi.fn().mockResolvedValue(null),
      findByEmail: vi.fn().mockResolvedValue(null),
    } as unknown as UserRepository;

    const service = new ParentsService(parentRepo, branchRepo, userRepo);
    return { service, parentRepo, branchRepo, userRepo };
  }

  it('locks BRANCH_ADMIN to own branch and creates parent via Eager User Creation', async () => {
    const { service, parentRepo } = setup();
    vi.mocked(parentRepo.createWithUser).mockResolvedValue(makeParentDetail());

    const result = await service.create(makeActor(), {
      fullName: 'Ibu Rara',
      phoneWhatsapp: '+6281234567890',
      email: 'ibu.rara@example.com',
      phoneSecondary: '081234567891 (Ayah)',
      address: 'TKI Blok I No. 37',
      notes: 'Catatan internal admin',
      isActive: true,
    });

    expect(parentRepo.createWithUser).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ branchId: TKI_ID, email: 'ibu.rara@example.com' }),
    );
    expect(result.emailVerified).toBe(true);
  });

  it('rejects duplicate phoneWhatsapp or email before persisting', async () => {
    const { service, userRepo } = setup();
    vi.mocked(userRepo.findByPhoneWhatsapp).mockResolvedValue({ id: USER_ID } as never);

    await expect(
      service.create(makeActor(), {
        fullName: 'Ibu Rara',
        phoneWhatsapp: '+6281234567890',
        isActive: true,
      }),
    ).rejects.toThrow(UserContactAlreadyExistsError);
  });

  it('omits internal staff notes from /parents/me payload', async () => {
    const { service, parentRepo } = setup();
    vi.mocked(parentRepo.findByUserId).mockResolvedValue(makeParentDetail());

    const me = await service.getMe(makeActor({ role: 'PARENT', userId: USER_ID }));
    expect('notes' in me).toBe(false);
    expect(me.fullName).toBe('Ibu Rara');
  });

  it('blocks BRANCH_ADMIN from updating a parent belonging to another branch', async () => {
    const { service, parentRepo } = setup();
    vi.mocked(parentRepo.findById).mockResolvedValue(makeParentDetail({ branchId: KBP_ID }));

    await expect(
      service.update(makeActor({ branchId: TKI_ID }), PARENT_ID, { fullName: 'Edited' }),
    ).rejects.toThrow('cabangnya sendiri');
  });
});
