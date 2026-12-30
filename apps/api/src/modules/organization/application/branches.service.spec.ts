import { describe, expect, it, vi } from 'vitest';
import type { ActorContext } from '../../../common/auth/actor-context';
import {
  BranchCodeAlreadyExistsError,
  BranchNotFoundError,
} from '../domain/organization.policies';
import type { BranchRepository, BranchWithCountsEntity } from '../domain/repositories';
import { BranchesService } from './branches.service';

const ownerActor: ActorContext = { userId: null, role: 'OWNER', branchId: null };

function makeBranch(overrides: Partial<BranchWithCountsEntity> = {}): BranchWithCountsEntity {
  const now = new Date('2026-12-19T00:00:00.000Z');
  return {
    id: '11111111-1111-4111-8111-111111111111',
    code: 'TKI',
    name: 'Sakamoto Center JMC Kopo TKI',
    legalEntityName: 'CV Kreatif Tangkas Logika',
    bankName: 'BCA',
    bankAccountNumber: '5151386688',
    bankAccountHolder: 'CV Kreatif Tangkas Logika',
    address: 'Taman Kopo Indah, Bandung',
    phoneWhatsapp: '+6281122334401',
    logoUrl: null,
    directorName: 'Vanny',
    directorSignatureUrl: null,
    defaultMaxSlotCapacity: 5,
    showEhbNumericScore: true,
    restrictTop3Predicates: false,
    isActive: true,
    createdAt: now,
    updatedAt: now,
    activeStaffCount: 2,
    activeRoomsCount: 5,
    ...overrides,
  };
}

function makeMockRepo(overrides: Partial<BranchRepository> = {}): BranchRepository {
  return {
    findMany: vi.fn().mockResolvedValue([makeBranch()]),
    findById: vi.fn().mockResolvedValue(makeBranch()),
    findByCode: vi.fn().mockResolvedValue(null),
    create: vi.fn().mockImplementation(async (_actor, input) => makeBranch({ ...input })),
    update: vi.fn().mockImplementation(async (_actor, _id, input) => makeBranch({ ...input })),
    ...overrides,
  };
}

describe('BranchesService', () => {
  it('lists branches', async () => {
    const repo = makeMockRepo();
    const service = new BranchesService(repo);
    const result = await service.list(ownerActor, {});
    expect(result).toHaveLength(1);
    expect(result[0]?.code).toBe('TKI');
  });

  it('throws BranchNotFoundError when branch does not exist', async () => {
    const repo = makeMockRepo({ findById: vi.fn().mockResolvedValue(null) });
    const service = new BranchesService(repo);
    await expect(service.getById(ownerActor, 'missing-id')).rejects.toBeInstanceOf(
      BranchNotFoundError,
    );
  });

  it('rejects duplicate branch code on create', async () => {
    const repo = makeMockRepo({ findByCode: vi.fn().mockResolvedValue(makeBranch()) });
    const service = new BranchesService(repo);
    await expect(
      service.create(ownerActor, {
        code: 'TKI',
        name: 'Duplicate',
        defaultMaxSlotCapacity: 5,
        showEhbNumericScore: true,
        restrictTop3Predicates: false,
        isActive: true,
      }),
    ).rejects.toBeInstanceOf(BranchCodeAlreadyExistsError);
  });

  it('rejects updating branch code to another existing branch code', async () => {
    const tki = makeBranch({ id: '11111111-1111-4111-8111-111111111111', code: 'TKI' });
    const kbp = makeBranch({ id: '22222222-2222-4222-8222-222222222222', code: 'KBP' });
    const repo = makeMockRepo({
      findById: vi.fn().mockResolvedValue(tki),
      findByCode: vi.fn().mockResolvedValue(kbp),
    });
    const service = new BranchesService(repo);
    await expect(service.update(ownerActor, tki.id, { code: 'KBP' })).rejects.toBeInstanceOf(
      BranchCodeAlreadyExistsError,
    );
  });
});
