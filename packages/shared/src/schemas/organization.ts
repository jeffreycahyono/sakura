import { z } from 'zod';
import {
  DEFAULT_MAX_SLOT_CAPACITY,
  SCHOOL_LEVELS,
  STAFF_ROLES,
  USER_ROLES,
} from '../enums.js';
import {
  normalizeBranchCode,
  normalizeEmail,
  normalizeWhatsappPhone,
  validateUserBranchAssignment,
} from '../domain/organization.js';
import { paginatedResponseSchema, paginationQuerySchema } from './common.js';
import { optionalStorageObjectKey } from './storage.js';

const optionalTrimmedString = (max: number) =>
  z.preprocess(
    (val) => {
      if (val === undefined || val === null) return val;
      if (typeof val !== 'string') return val;
      const trimmed = val.trim();
      return trimmed.length === 0 ? null : trimmed;
    },
    z.string().max(max).nullable().optional(),
  );

const optionalEmail = z.preprocess(
  (val) => {
    if (val === undefined) return undefined;
    if (val === null) return null;
    if (typeof val !== 'string') return val;
    return normalizeEmail(val);
  },
  z.string().email('Format email tidak valid.').max(150).nullable().optional(),
);

const e164PhoneRegex = /^\+[1-9]\d{7,15}$/;

const optionalWhatsappPhone = z.preprocess(
  (val) => {
    if (val === undefined) return undefined;
    if (val === null) return null;
    if (typeof val !== 'string') return val;
    return normalizeWhatsappPhone(val);
  },
  z
    .string()
    .max(30)
    .regex(e164PhoneRegex, 'Format nomor WhatsApp tidak valid (contoh: 081234567890 atau +6281234567890).')
    .nullable()
    .optional(),
);

const optionalUuid = z.preprocess(
  (val) => {
    if (val === undefined || val === null) return val;
    if (typeof val !== 'string') return val;
    const trimmed = val.trim();
    return trimmed.length === 0 ? null : trimmed;
  },
  z.string().uuid('ID cabang tidak valid.').nullable().optional(),
);

const booleanQueryParam = z.preprocess((val) => {
  if (val === undefined || val === '') return undefined;
  if (typeof val === 'boolean') return val;
  if (val === 'true' || val === '1') return true;
  if (val === 'false' || val === '0') return false;
  return val;
}, z.boolean().optional());

const branchCodeSchema = z.preprocess(
  (val) => (typeof val === 'string' ? normalizeBranchCode(val) : val),
  z
    .string()
    .min(2, 'Kode cabang minimal 2 karakter.')
    .max(20, 'Kode cabang maksimal 20 karakter.')
    .regex(/^[A-Z0-9_-]+$/, 'Kode cabang hanya boleh berisi huruf kapital, angka, tanda hubung (-), atau garis bawah (_).'),
);

export const branchSchema = z.object({
  id: z.string().uuid(),
  code: z.string(),
  name: z.string(),
  legalEntityName: z.string().nullable(),
  bankName: z.string().nullable(),
  bankAccountNumber: z.string().nullable(),
  bankAccountHolder: z.string().nullable(),
  address: z.string().nullable(),
  phoneWhatsapp: z.string().nullable(),
  logoUrl: z.string().nullable(),
  logoSignedUrl: z.string().nullable().optional(),
  directorName: z.string().nullable(),
  directorSignatureUrl: z.string().nullable(),
  directorSignatureSignedUrl: z.string().nullable().optional(),
  defaultMaxSlotCapacity: z.number().int().min(1),
  showEhbNumericScore: z.boolean(),
  restrictTop3Predicates: z.boolean(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type BranchDto = z.infer<typeof branchSchema>;

export const branchWithCountsSchema = branchSchema.extend({
  activeStaffCount: z.number().int().min(0),
  activeRoomsCount: z.number().int().min(0),
});

export type BranchWithCountsDto = z.infer<typeof branchWithCountsSchema>;

export const createBranchSchema = z.object({
  code: branchCodeSchema,
  name: z.string().trim().min(2, 'Nama cabang minimal 2 karakter.').max(120),
  legalEntityName: optionalTrimmedString(150),
  bankName: optionalTrimmedString(50),
  bankAccountNumber: optionalTrimmedString(40),
  bankAccountHolder: optionalTrimmedString(150),
  address: optionalTrimmedString(1000),
  phoneWhatsapp: optionalWhatsappPhone,
  logoUrl: optionalStorageObjectKey,
  directorName: optionalTrimmedString(120),
  directorSignatureUrl: optionalStorageObjectKey,
  defaultMaxSlotCapacity: z.coerce
    .number()
    .int()
    .min(1, 'Kapasitas slot minimal 1.')
    .max(50, 'Kapasitas slot maksimal 50.')
    .default(DEFAULT_MAX_SLOT_CAPACITY),
  showEhbNumericScore: z.boolean().default(true),
  restrictTop3Predicates: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export type CreateBranchInput = z.infer<typeof createBranchSchema>;
export type CreateBranchFormInput = z.input<typeof createBranchSchema>;

export const updateBranchSchema = createBranchSchema.partial();
export type UpdateBranchInput = z.infer<typeof updateBranchSchema>;
export type UpdateBranchFormInput = z.input<typeof updateBranchSchema>;

export const listBranchesQuerySchema = z.object({
  search: z.string().trim().optional(),
  isActive: booleanQueryParam,
});

export type ListBranchesQuery = z.infer<typeof listBranchesQuerySchema>;

export const roomSchema = z.object({
  id: z.string().uuid(),
  branchId: z.string().uuid(),
  name: z.string(),
  dedicatedLevel: z.enum(SCHOOL_LEVELS).nullable(),
  capacity: z.number().int().min(1),
  isActive: z.boolean(),
  createdAt: z.string(),
});

export type RoomDto = z.infer<typeof roomSchema>;

export const createRoomSchema = z.object({
  name: z.string().trim().min(1, 'Nama ruangan wajib diisi.').max(60),
  dedicatedLevel: z.enum(SCHOOL_LEVELS).nullable().optional(),
  capacity: z.coerce
    .number()
    .int()
    .min(1, 'Kapasitas ruangan minimal 1.')
    .max(50, 'Kapasitas ruangan maksimal 50.')
    .default(DEFAULT_MAX_SLOT_CAPACITY),
  isActive: z.boolean().default(true),
});

export type CreateRoomInput = z.infer<typeof createRoomSchema>;
export type CreateRoomFormInput = z.input<typeof createRoomSchema>;

export const updateRoomSchema = createRoomSchema.partial();
export type UpdateRoomInput = z.infer<typeof updateRoomSchema>;

export const listRoomsQuerySchema = z.object({
  isActive: booleanQueryParam,
  dedicatedLevel: z.enum(SCHOOL_LEVELS).optional(),
});

export type ListRoomsQuery = z.infer<typeof listRoomsQuerySchema>;

export const userSchema = z.object({
  id: z.string().uuid(),
  branchId: z.string().uuid().nullable(),
  branchCode: z.string().nullable().optional(),
  branchName: z.string().nullable().optional(),
  role: z.enum(USER_ROLES),
  email: z.string().nullable(),
  phoneWhatsapp: z.string().nullable(),
  fullName: z.string(),
  nickname: z.string().nullable(),
  teacherSpecialization: z.string().nullable(),
  signatureImageUrl: z.string().nullable(),
  signatureImageSignedUrl: z.string().nullable().optional(),
  isActive: z.boolean(),
  lastLoginAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type UserDto = z.infer<typeof userSchema>;

export const createStaffUserSchema = z
  .object({
    role: z.enum(STAFF_ROLES, {
      errorMap: () => ({
        message: 'Peran yang diizinkan untuk staf: SUPER_ADMIN, OWNER, BRANCH_ADMIN, atau TEACHER.',
      }),
    }),
    branchId: optionalUuid,
    fullName: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter.').max(150),
    nickname: optionalTrimmedString(60),
    email: optionalEmail,
    phoneWhatsapp: optionalWhatsappPhone,
    teacherSpecialization: optionalTrimmedString(100),
    signatureImageUrl: optionalStorageObjectKey,
    password: z.preprocess(
      (val) => {
        if (val === undefined || val === null) return undefined;
        if (typeof val === 'string' && val.trim().length === 0) return undefined;
        return val;
      },
      z
        .string()
        .min(8, 'Kata sandi minimal 8 karakter.')
        .max(128, 'Kata sandi maksimal 128 karakter.')
        .optional(),
    ),
    isActive: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    const result = validateUserBranchAssignment(data.role, data.branchId ?? null);
    if (!result.ok) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['branchId'],
        message: result.message,
      });
    }
  });

export type CreateStaffUserInput = z.infer<typeof createStaffUserSchema>;
export type CreateStaffUserFormInput = z.input<typeof createStaffUserSchema>;

export const updateUserSchema = z.object({
  role: z.enum(USER_ROLES).optional(),
  branchId: optionalUuid,
  fullName: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter.').max(150).optional(),
  nickname: optionalTrimmedString(60),
  email: optionalEmail,
  phoneWhatsapp: optionalWhatsappPhone,
  teacherSpecialization: optionalTrimmedString(100),
  signatureImageUrl: optionalStorageObjectKey,
  isActive: z.boolean().optional(),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UpdateUserFormInput = z.input<typeof updateUserSchema>;

export const listUsersQuerySchema = paginationQuerySchema.extend({
  branchId: z.string().uuid().optional(),
  role: z.enum(USER_ROLES).optional(),
  isActive: booleanQueryParam,
  search: z.string().trim().optional(),
});

export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;

export const paginatedUsersResponseSchema = paginatedResponseSchema(userSchema);
export type PaginatedUsersResponse = z.infer<typeof paginatedUsersResponseSchema>;

export const branchListResponseSchema = z.array(branchWithCountsSchema);
export const roomListResponseSchema = z.array(roomSchema);
