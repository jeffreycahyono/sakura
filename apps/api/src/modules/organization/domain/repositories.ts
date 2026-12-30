import type {
  CreateBranchInput,
  CreateRoomInput,
  ListBranchesQuery,
  ListRoomsQuery,
  ListUsersQuery,
  SchoolLevel,
  UpdateBranchInput,
  UpdateRoomInput,
  UpdateUserInput,
  UserRole,
} from '@sakura/shared';
import type { ActorContext } from '../../../common/auth/actor-context';

export interface BranchEntity {
  id: string;
  code: string;
  name: string;
  legalEntityName: string | null;
  bankName: string | null;
  bankAccountNumber: string | null;
  bankAccountHolder: string | null;
  address: string | null;
  phoneWhatsapp: string | null;
  logoUrl: string | null;
  directorName: string | null;
  directorSignatureUrl: string | null;
  defaultMaxSlotCapacity: number;
  showEhbNumericScore: boolean;
  restrictTop3Predicates: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface BranchWithCountsEntity extends BranchEntity {
  activeStaffCount: number;
  activeRoomsCount: number;
}

export interface RoomEntity {
  id: string;
  branchId: string;
  name: string;
  dedicatedLevel: SchoolLevel | null;
  capacity: number;
  isActive: boolean;
  createdAt: Date;
}

export interface UserEntity {
  id: string;
  branchId: string | null;
  branchCode: string | null;
  branchName: string | null;
  role: UserRole;
  email: string | null;
  phoneWhatsapp: string | null;
  fullName: string;
  nickname: string | null;
  teacherSpecialization: string | null;
  signatureImageUrl: string | null;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
}

export const BRANCH_REPOSITORY = Symbol('BRANCH_REPOSITORY');
export const ROOM_REPOSITORY = Symbol('ROOM_REPOSITORY');
export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface BranchRepository {
  findMany(actor: ActorContext, query: ListBranchesQuery): Promise<BranchWithCountsEntity[]>;
  findById(actor: ActorContext, id: string): Promise<BranchWithCountsEntity | null>;
  findByCode(actor: ActorContext, code: string): Promise<BranchEntity | null>;
  create(actor: ActorContext, input: CreateBranchInput): Promise<BranchWithCountsEntity>;
  update(
    actor: ActorContext,
    id: string,
    input: UpdateBranchInput,
  ): Promise<BranchWithCountsEntity | null>;
}

export interface RoomRepository {
  findByBranch(
    actor: ActorContext,
    branchId: string,
    query: ListRoomsQuery,
  ): Promise<RoomEntity[]>;
  findById(actor: ActorContext, id: string): Promise<RoomEntity | null>;
  findByBranchAndName(
    actor: ActorContext,
    branchId: string,
    name: string,
  ): Promise<RoomEntity | null>;
  create(actor: ActorContext, branchId: string, input: CreateRoomInput): Promise<RoomEntity>;
  update(actor: ActorContext, id: string, input: UpdateRoomInput): Promise<RoomEntity | null>;
  delete(actor: ActorContext, id: string): Promise<boolean>;
}

export interface CreateUserRepoInput {
  role: UserRole;
  branchId: string | null;
  fullName: string;
  nickname: string | null;
  email: string | null;
  phoneWhatsapp: string | null;
  teacherSpecialization: string | null;
  signatureImageUrl: string | null;
  isActive: boolean;
  passwordHash?: string | null;
}

export interface UserRepository {
  findMany(actor: ActorContext, query: ListUsersQuery): Promise<PaginatedResult<UserEntity>>;
  findById(actor: ActorContext, id: string): Promise<UserEntity | null>;
  findByEmail(actor: ActorContext, email: string): Promise<UserEntity | null>;
  findByPhoneWhatsapp(actor: ActorContext, phoneWhatsapp: string): Promise<UserEntity | null>;
  countActiveOwners(actor: ActorContext): Promise<number>;
  countActiveByRole?(actor: ActorContext, role: UserRole): Promise<number>;
  create(actor: ActorContext, input: CreateUserRepoInput): Promise<UserEntity>;
  update(actor: ActorContext, id: string, input: UpdateUserInput): Promise<UserEntity | null>;
}
