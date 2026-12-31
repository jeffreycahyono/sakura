import { describe, expect, it, vi } from 'vitest';
import type { ActorContext } from '../../../common/auth/actor-context';
import { UserContactAlreadyExistsError } from '../../organization/domain/organization.policies';
import type { BranchRepository, UserRepository } from '../../organization/domain/repositories';
import { CannotRemoveLastParentMemberError } from '../domain/students.policies';
import type {
  ParentDetailEntity,
  ParentMemberEntity,
  ParentMeEntity,
  ParentRepository,
} from '../domain/students.repositories';
import { ParentsService } from './parents.service';

const TKI_ID = '11111111-1111-4111-8111-111111111111';
const KBP_ID = '22222222-2222-4222-8222-222222222222';
const PARENT_ID = '33333333-3333-4333-8333-333333333333';
const USER_1_ID = '44444444-4444-4444-8444-444444444444';
const USER_2_ID = '55555555-5555-4555-8555-555555555555';
const MEMBER_1_ID = '66666666-6666-4666-8666-666666666666';
const MEMBER_2_ID = '77777777-7777-4777-8777-777777777777';

function makeActor(overrides?: Partial<ActorContext>): ActorContext {
  return {
    userId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    role: 'BRANCH_ADMIN',
    branchId: TKI_ID,
    ...overrides,
  };
}

function makeMember(overrides?: Partial<ParentMemberEntity>): ParentMemberEntity {
  return {
    id: MEMBER_1_ID,
    parentId: PARENT_ID,
    userId: USER_1_ID,
    fullName: 'Ibu Rara',
    phoneWhatsapp: '+6281234567890',
    email: 'ibu.rara@example.com',
    emailVerified: true,
    isActive: true,
    lastLoginAt: null,
    relationship: 'MOTHER',
    isPrimaryContact: true,
    receiveWaNotifications: true,
    createdAt: new Date('2026-10-01T00:00:00Z'),
    updatedAt: new Date('2026-10-01T00:00:00Z'),
    ...overrides,
  };
}

function makeParentDetail(overrides?: Partial<ParentDetailEntity>): ParentDetailEntity {
  const mother = makeMember();
  return {
    id: PARENT_ID,
    branchId: TKI_ID,
    branchCode: 'TKI',
    branchName: 'Sakamoto TKI',
    familyLabel: 'Keluarga Kaurrany',
    displayName: 'Keluarga Kaurrany',
    phoneSecondary: null,
    address: 'TKI Blok I No. 37',
    notes: 'Catatan internal admin',
    childrenCount: 1,
    membersCount: 1,
    primaryMember: mother,
    members: [mother],
    children: [],
    createdAt: new Date('2026-10-01T00:00:00Z'),
    updatedAt: new Date('2026-10-01T00:00:00Z'),
    ...overrides,
  };
}

describe('ParentsService (multi-parent household)', () => {
  function setup() {
    const parentRepo = {
      findMany: vi.fn(),
      findById: vi.fn(),
      findMeByUserId: vi.fn(),
      createWithUsers: vi.fn(),
      updateHousehold: vi.fn(),
      addMember: vi.fn(),
      updateMember: vi.fn(),
      removeMember: vi.fn(),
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

  it('creates household with Mother + Father and normalizes primary contact', async () => {
    const { service, parentRepo } = setup();
    const mother = makeMember();
    const father = makeMember({
      id: MEMBER_2_ID,
      userId: USER_2_ID,
      fullName: 'Ayah Rara',
      phoneWhatsapp: '+6281234567891',
      email: 'ayah.rara@example.com',
      relationship: 'FATHER',
      isPrimaryContact: false,
    });
    vi.mocked(parentRepo.createWithUsers).mockResolvedValue(
      makeParentDetail({ membersCount: 2, members: [mother, father] }),
    );

    const result = await service.create(makeActor(), {
      familyLabel: 'Keluarga Kaurrany',
      members: [
        {
          fullName: 'Ibu Rara',
          phoneWhatsapp: '+6281234567890',
          email: 'ibu.rara@example.com',
          relationship: 'MOTHER',
          isPrimaryContact: false,
          receiveWaNotifications: true,
          isActive: true,
        },
        {
          fullName: 'Ayah Rara',
          phoneWhatsapp: '+6281234567891',
          email: 'ayah.rara@example.com',
          relationship: 'FATHER',
          isPrimaryContact: false,
          receiveWaNotifications: true,
          isActive: true,
        },
      ],
    });

    expect(parentRepo.createWithUsers).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        branchId: TKI_ID,
        members: expect.arrayContaining([
          expect.objectContaining({ phoneWhatsapp: '+6281234567890', isPrimaryContact: true }),
          expect.objectContaining({ phoneWhatsapp: '+6281234567891', isPrimaryContact: false }),
        ]),
      }),
    );
    expect(result.membersCount).toBe(2);
  });

  it('rejects duplicate phoneWhatsapp before creating household', async () => {
    const { service, userRepo } = setup();
    vi.mocked(userRepo.findByPhoneWhatsapp).mockResolvedValue({ id: USER_1_ID } as never);

    await expect(
      service.create(makeActor(), {
        members: [
          {
            fullName: 'Ibu Rara',
            phoneWhatsapp: '+6281234567890',
            relationship: 'MOTHER',
            isPrimaryContact: true,
            receiveWaNotifications: true,
            isActive: true,
          },
        ],
      }),
    ).rejects.toThrow(UserContactAlreadyExistsError);
  });

  it('rejects removing the last remaining member', async () => {
    const { service, parentRepo } = setup();
    vi.mocked(parentRepo.findById).mockResolvedValue(makeParentDetail({ membersCount: 1 }));

    await expect(
      service.removeMember(makeActor(), PARENT_ID, MEMBER_1_ID),
    ).rejects.toThrow(CannotRemoveLastParentMemberError);
  });

  it('returns promotedPrimaryMember when removing primary contact from a multi-member household', async () => {
    const { service, parentRepo } = setup();
    const mother = makeMember();
    const father = makeMember({
      id: MEMBER_2_ID,
      userId: USER_2_ID,
      fullName: 'Ayah Rara',
      relationship: 'FATHER',
      isPrimaryContact: false,
    });
    const promotedFather = { ...father, isPrimaryContact: true };

    vi.mocked(parentRepo.findById).mockResolvedValue(
      makeParentDetail({ membersCount: 2, members: [mother, father] }),
    );
    vi.mocked(parentRepo.removeMember).mockResolvedValue({
      parent: makeParentDetail({
        membersCount: 1,
        primaryMember: promotedFather,
        members: [promotedFather],
      }),
      promotedPrimaryMember: promotedFather,
    });

    const res = await service.removeMember(makeActor(), PARENT_ID, MEMBER_1_ID);
    expect(res.promotedPrimaryMember?.fullName).toBe('Ayah Rara');
    expect(res.promotedPrimaryMember?.isPrimaryContact).toBe(true);
  });

  it('omits internal staff notes from /parents/me payload', async () => {
    const { service, parentRepo } = setup();
    const meEntity: ParentMeEntity = {
      id: PARENT_ID,
      branchId: TKI_ID,
      branchCode: 'TKI',
      branchName: 'Sakamoto TKI',
      familyLabel: 'Keluarga Kaurrany',
      displayName: 'Keluarga Kaurrany',
      phoneSecondary: null,
      address: 'TKI',
      currentMember: {
        id: MEMBER_1_ID,
        userId: USER_1_ID,
        fullName: 'Ibu Rara',
        phoneWhatsapp: '+6281234567890',
        email: 'ibu.rara@example.com',
        emailVerified: true,
        relationship: 'MOTHER',
        isPrimaryContact: true,
        receiveWaNotifications: true,
      },
      coGuardians: [{ fullName: 'Ayah Rara', relationship: 'FATHER', isPrimaryContact: false }],
      children: [],
    };
    vi.mocked(parentRepo.findMeByUserId).mockResolvedValue(meEntity);

    const me = await service.getMe(makeActor({ role: 'PARENT', userId: USER_1_ID }));
    expect('notes' in me).toBe(false);
    expect(me.coGuardians).toHaveLength(1);
    expect(me.currentMember.relationship).toBe('MOTHER');
  });

  it('blocks BRANCH_ADMIN from updating a household belonging to another branch', async () => {
    const { service, parentRepo } = setup();
    vi.mocked(parentRepo.findById).mockResolvedValue(makeParentDetail({ branchId: KBP_ID }));

    await expect(
      service.update(makeActor({ branchId: TKI_ID }), PARENT_ID, { familyLabel: 'Edited' }),
    ).rejects.toThrow('cabangnya sendiri');
  });
});
