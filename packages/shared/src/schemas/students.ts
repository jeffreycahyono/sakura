import { z } from 'zod';
import {
  BOOK_LANGUAGES,
  CLASS_TYPES,
  FORMAL_SCHOOL_GRADES,
  PARENT_RELATIONSHIPS,
  SCHOOL_LEVELS,
  STUDENT_GENDERS,
  STUDENT_STATUSES,
} from '../enums.js';
import { normalizeEmail, normalizeWhatsappPhone } from '../domain/organization.js';
import {
  MAX_PARENT_MEMBERS_PER_HOUSEHOLD,
  normalizeNis,
  validateBookLanguageForLevel,
  validateFormalGradeMatchesLevel,
  validateParentMembersList,
} from '../domain/students.js';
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

const requiredWhatsappPhone = z.preprocess(
  (val) => {
    if (typeof val !== 'string') return val;
    return normalizeWhatsappPhone(val) ?? '';
  },
  z
    .string()
    .min(1, 'Nomor WhatsApp utama wajib diisi.')
    .max(30)
    .regex(
      e164PhoneRegex,
      'Format nomor WhatsApp tidak valid (contoh: 081234567890 atau +6281234567890).',
    ),
);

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
    .regex(
      e164PhoneRegex,
      'Format nomor WhatsApp tidak valid (contoh: 081234567890 atau +6281234567890).',
    )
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
  z.string().uuid('ID tidak valid (harus UUID).').nullable().optional(),
);

const optionalNis = z.preprocess(
  (val) => {
    if (val === undefined) return undefined;
    if (val === null) return null;
    if (typeof val !== 'string') return val;
    return normalizeNis(val);
  },
  z
    .string()
    .min(3, 'NIS minimal 3 karakter.')
    .max(30, 'NIS maksimal 30 karakter.')
    .regex(
      /^[A-Z0-9_-]+$/,
      'NIS hanya boleh berisi huruf, angka, tanda hubung (-), atau garis bawah (_).',
    )
    .nullable()
    .optional(),
);

const booleanQueryParam = z.preprocess((val) => {
  if (val === undefined || val === '') return undefined;
  if (typeof val === 'boolean') return val;
  if (val === 'true' || val === '1') return true;
  if (val === 'false' || val === '0') return false;
  return val;
}, z.boolean().optional());

const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

function isValidIsoCalendarDate(value: string): boolean {
  const match = ISO_DATE_REGEX.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export const isoDateSchema = z
  .string()
  .regex(ISO_DATE_REGEX, 'Format tanggal harus YYYY-MM-DD.')
  .refine(isValidIsoCalendarDate, 'Tanggal kalender tidak valid.');

const optionalIsoDate = z.preprocess(
  (val) => {
    if (val === undefined || val === null) return val;
    if (typeof val !== 'string') return val;
    const trimmed = val.trim();
    return trimmed.length === 0 ? null : trimmed;
  },
  isoDateSchema.nullable().optional(),
);

// ---------------------------------------------------------------------------
// Curriculum Grades (bootstrap reference for Domain 2 -> Domain 3 FK seam)
// ---------------------------------------------------------------------------

export const curriculumGradeSchema = z.object({
  id: z.string().uuid(),
  code: z.string(),
  name: z.string(),
  schoolLevel: z.enum(SCHOOL_LEVELS),
  gradeOrder: z.number().int().min(0),
  coverColorName: z.string().nullable(),
  coverColorHex: z.string().nullable(),
  targetBooksPerYear: z.number().int().nullable(),
  hasOfficialCertificate: z.boolean(),
  minCouponsForCert: z.number().int().min(0),
  minRegularBooksForCert: z.number().int().min(0),
  minStarBooksForCert: z.number().int().min(0),
  createdAt: z.string(),
});
export type CurriculumGradeDto = z.infer<typeof curriculumGradeSchema>;

export const curriculumGradeListResponseSchema = z.array(curriculumGradeSchema);

// ---------------------------------------------------------------------------
// Shared child summary (used inside Parent detail & Student siblings)
// ---------------------------------------------------------------------------

export const parentChildSummarySchema = z.object({
  id: z.string().uuid(),
  nis: z.string().nullable(),
  fullName: z.string(),
  nickname: z.string().nullable(),
  schoolLevel: z.enum(SCHOOL_LEVELS),
  formalSchoolGrade: z.string(),
  activeSakamotoGradeId: z.string().uuid(),
  activeSakamotoGradeCode: z.string(),
  activeSakamotoGradeName: z.string(),
  activeSakamotoGradeColorHex: z.string().nullable(),
  bookLanguage: z.enum(BOOK_LANGUAGES),
  classType: z.enum(CLASS_TYPES),
  status: z.enum(STUDENT_STATUSES),
  primaryTeacherId: z.string().uuid().nullable(),
  primaryTeacherName: z.string().nullable(),
  joinedDate: z.string(),
});
export type ParentChildSummaryDto = z.infer<typeof parentChildSummarySchema>;

// ---------------------------------------------------------------------------
// Parent Members (multiple login accounts per household: Mother, Father, etc.)
// ---------------------------------------------------------------------------

export const parentMemberSchema = z.object({
  id: z.string().uuid(),
  parentId: z.string().uuid(),
  userId: z.string().uuid(),
  fullName: z.string(),
  phoneWhatsapp: z.string().nullable(),
  email: z.string().nullable(),
  emailVerified: z.boolean(),
  isActive: z.boolean(),
  lastLoginAt: z.string().nullable(),
  relationship: z.enum(PARENT_RELATIONSHIPS),
  isPrimaryContact: z.boolean(),
  receiveWaNotifications: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type ParentMemberDto = z.infer<typeof parentMemberSchema>;

export const createParentMemberSchema = z.object({
  fullName: z.string().trim().min(2, 'Nama lengkap wali minimal 2 karakter.').max(150),
  phoneWhatsapp: requiredWhatsappPhone,
  email: optionalEmail,
  relationship: z.enum(PARENT_RELATIONSHIPS).default('GUARDIAN'),
  isPrimaryContact: z.boolean().default(false),
  receiveWaNotifications: z.boolean().default(true),
  isActive: z.boolean().default(true),
});
export type CreateParentMemberInput = z.infer<typeof createParentMemberSchema>;
export type CreateParentMemberFormInput = z.input<typeof createParentMemberSchema>;

export const updateParentMemberSchema = z.object({
  fullName: z.string().trim().min(2, 'Nama lengkap wali minimal 2 karakter.').max(150).optional(),
  phoneWhatsapp: optionalWhatsappPhone,
  email: optionalEmail,
  relationship: z.enum(PARENT_RELATIONSHIPS).optional(),
  isPrimaryContact: z.boolean().optional(),
  receiveWaNotifications: z.boolean().optional(),
  isActive: z.boolean().optional(),
});
export type UpdateParentMemberInput = z.infer<typeof updateParentMemberSchema>;
export type UpdateParentMemberFormInput = z.input<typeof updateParentMemberSchema>;

// ---------------------------------------------------------------------------
// Parents (Household)
// ---------------------------------------------------------------------------

export const parentListChildSchema = z.object({
  id: z.string().uuid(),
  fullName: z.string(),
  nickname: z.string().nullable(),
  status: z.enum(STUDENT_STATUSES),
});
export type ParentListChildDto = z.infer<typeof parentListChildSchema>;

export const parentSchema = z.object({
  id: z.string().uuid(),
  branchId: z.string().uuid(),
  branchCode: z.string(),
  branchName: z.string(),
  familyLabel: z.string().nullable(),
  displayName: z.string(),
  phoneSecondary: z.string().nullable(),
  address: z.string().nullable(),
  notes: z.string().nullable(),
  childrenCount: z.number().int().min(0),
  children: z.array(parentListChildSchema),
  membersCount: z.number().int().min(1),
  primaryMember: parentMemberSchema,
  members: z.array(parentMemberSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type ParentDto = z.infer<typeof parentSchema>;

export const parentDetailSchema = parentSchema.extend({
  children: z.array(parentChildSummarySchema),
});
export type ParentDetailDto = z.infer<typeof parentDetailSchema>;

export const removeParentMemberResponseSchema = z.object({
  parent: parentDetailSchema,
  promotedPrimaryMember: parentMemberSchema.nullable(),
});
export type RemoveParentMemberResponse = z.infer<typeof removeParentMemberResponseSchema>;

export const paginatedParentsResponseSchema = paginatedResponseSchema(parentSchema);
export type PaginatedParentsResponse = z.infer<typeof paginatedParentsResponseSchema>;

export const parentPortalChildSchema = parentChildSummarySchema.extend({
  sessionCreditBalance: z.number().int(),
  rewardPointBalance: z.number().int(),
});
export type ParentPortalChildDto = z.infer<typeof parentPortalChildSchema>;

export const parentCoGuardianSchema = z.object({
  fullName: z.string(),
  relationship: z.enum(PARENT_RELATIONSHIPS),
  isPrimaryContact: z.boolean(),
});
export type ParentCoGuardianDto = z.infer<typeof parentCoGuardianSchema>;

export const parentMeResponseSchema = z.object({
  id: z.string().uuid(),
  branchId: z.string().uuid(),
  branchCode: z.string(),
  branchName: z.string(),
  familyLabel: z.string().nullable(),
  displayName: z.string(),
  phoneSecondary: z.string().nullable(),
  address: z.string().nullable(),
  currentMember: z.object({
    id: z.string().uuid(),
    userId: z.string().uuid(),
    fullName: z.string(),
    phoneWhatsapp: z.string().nullable(),
    email: z.string().nullable(),
    emailVerified: z.boolean(),
    relationship: z.enum(PARENT_RELATIONSHIPS),
    isPrimaryContact: z.boolean(),
    receiveWaNotifications: z.boolean(),
  }),
  coGuardians: z.array(parentCoGuardianSchema),
  children: z.array(parentPortalChildSchema),
});
export type ParentMeResponse = z.infer<typeof parentMeResponseSchema>;

const membersArraySchema = z
  .array(createParentMemberSchema)
  .min(1, 'Minimal 1 akun login orang tua/wali wajib diisi.')
  .max(MAX_PARENT_MEMBERS_PER_HOUSEHOLD);

export const createParentSchema = z
  .object({
    branchId: optionalUuid,
    familyLabel: optionalTrimmedString(150),
    phoneSecondary: optionalTrimmedString(50),
    address: optionalTrimmedString(1000),
    notes: optionalTrimmedString(2000),
    members: membersArraySchema,
  })
  .superRefine((data, ctx) => {
    const check = validateParentMembersList(data.members);
    if (!check.ok) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['members'],
        message: check.message,
      });
    }
  });
export type CreateParentInput = z.infer<typeof createParentSchema>;
export type CreateParentFormInput = z.input<typeof createParentSchema>;

export const updateParentSchema = z.object({
  familyLabel: optionalTrimmedString(150),
  phoneSecondary: optionalTrimmedString(50),
  address: optionalTrimmedString(1000),
  notes: optionalTrimmedString(2000),
});
export type UpdateParentInput = z.infer<typeof updateParentSchema>;
export type UpdateParentFormInput = z.input<typeof updateParentSchema>;

export const listParentsQuerySchema = paginationQuerySchema.extend({
  branchId: z.string().uuid().optional(),
  isActive: booleanQueryParam,
  search: z.string().trim().optional(),
});
export type ListParentsQuery = z.infer<typeof listParentsQuerySchema>;

export const inlineNewParentSchema = z
  .object({
    familyLabel: optionalTrimmedString(150),
    phoneSecondary: optionalTrimmedString(50),
    address: optionalTrimmedString(1000),
    notes: optionalTrimmedString(2000),
    members: membersArraySchema,
  })
  .superRefine((data, ctx) => {
    const check = validateParentMembersList(data.members);
    if (!check.ok) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['members'],
        message: check.message,
      });
    }
  });
export type InlineNewParentInput = z.infer<typeof inlineNewParentSchema>;

export const parentMemberParamsSchema = z.object({
  id: z.string().uuid('ID keluarga tidak valid.'),
  memberId: z.string().uuid('ID anggota wali tidak valid.'),
});
export type ParentMemberParams = z.infer<typeof parentMemberParamsSchema>;

// ---------------------------------------------------------------------------
// Students
// ---------------------------------------------------------------------------

export const studentSchema = z.object({
  id: z.string().uuid(),
  branchId: z.string().uuid(),
  branchCode: z.string(),
  branchName: z.string(),
  parentId: z.string().uuid(),
  parentName: z.string(),
  parentPhoneWhatsapp: z.string().nullable(),
  parentMembersCount: z.number().int().min(1),
  primaryTeacherId: z.string().uuid().nullable(),
  primaryTeacherName: z.string().nullable(),
  primaryTeacherNickname: z.string().nullable(),
  nis: z.string().nullable(),
  fullName: z.string(),
  nickname: z.string().nullable(),
  gender: z.enum(STUDENT_GENDERS).nullable(),
  birthDate: z.string().nullable(),
  formalSchoolName: z.string().nullable(),
  schoolLevel: z.enum(SCHOOL_LEVELS),
  formalSchoolGrade: z.string(),
  activeSakamotoGradeId: z.string().uuid(),
  activeSakamotoGradeCode: z.string(),
  activeSakamotoGradeName: z.string(),
  activeSakamotoGradeOrder: z.number().int().min(0),
  activeSakamotoGradeColorHex: z.string().nullable(),
  bookLanguage: z.enum(BOOK_LANGUAGES),
  classType: z.enum(CLASS_TYPES),
  status: z.enum(STUDENT_STATUSES),
  joinedDate: z.string(),
  uptTestedAt: z.string().nullable(),
  isUptExempt: z.boolean(),
  uptNotes: z.string().nullable(),
  uptWorksheetUrl: z.string().nullable(),
  uptWorksheetSignedUrl: z.string().nullable().optional(),
  startingBookId: z.string().uuid().nullable(),
  sessionCreditBalance: z.number().int(),
  rewardPointBalance: z.number().int(),
  createdAt: z.string(),
  updatedAt: z.string(),
  deletedAt: z.string().nullable(),
});
export type StudentDto = z.infer<typeof studentSchema>;

export const studentDetailSchema = studentSchema.extend({
  parent: z.object({
    id: z.string().uuid(),
    familyLabel: z.string().nullable(),
    displayName: z.string(),
    phoneSecondary: z.string().nullable(),
    address: z.string().nullable(),
    members: z.array(parentMemberSchema),
  }),
  siblings: z.array(parentChildSummarySchema),
});
export type StudentDetailDto = z.infer<typeof studentDetailSchema>;

export const paginatedStudentsResponseSchema = paginatedResponseSchema(studentSchema);
export type PaginatedStudentsResponse = z.infer<typeof paginatedStudentsResponseSchema>;

export const createStudentSchema = z
  .object({
    branchId: optionalUuid,
    parentId: optionalUuid,
    newParent: inlineNewParentSchema.optional(),
    primaryTeacherId: optionalUuid,
    nis: optionalNis,
    fullName: z.string().trim().min(2, 'Nama lengkap siswa minimal 2 karakter.').max(150),
    nickname: optionalTrimmedString(60),
    gender: z.enum(STUDENT_GENDERS).nullable().optional(),
    birthDate: optionalIsoDate,
    formalSchoolName: optionalTrimmedString(150),
    schoolLevel: z.enum(SCHOOL_LEVELS),
    formalSchoolGrade: z.enum(FORMAL_SCHOOL_GRADES),
    activeSakamotoGradeId: z.string().uuid('Tingkat kurikulum Sakamoto wajib dipilih.'),
    bookLanguage: z.enum(BOOK_LANGUAGES).default('ID'),
    classType: z.enum(CLASS_TYPES).default('REGULAR'),
    status: z.enum(STUDENT_STATUSES).default('ACTIVE'),
    joinedDate: optionalIsoDate,
    uptTestedAt: optionalIsoDate,
    isUptExempt: z.boolean().default(false),
    uptNotes: optionalTrimmedString(2000),
    uptWorksheetUrl: optionalStorageObjectKey,
    startingBookId: optionalUuid,
  })
  .superRefine((data, ctx) => {
    const hasParentId = Boolean(data.parentId);
    const hasNewParent = Boolean(data.newParent);
    if (hasParentId === hasNewParent) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['parentId'],
        message: 'Pilih satu keluarga terdaftar atau isi data keluarga baru (salah satu wajib).',
      });
    }

    const gradeCheck = validateFormalGradeMatchesLevel(data.schoolLevel, data.formalSchoolGrade);
    if (!gradeCheck.ok) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['formalSchoolGrade'],
        message: gradeCheck.message,
      });
    }

    const langCheck = validateBookLanguageForLevel(data.schoolLevel, data.bookLanguage);
    if (!langCheck.ok) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['bookLanguage'],
        message: langCheck.message,
      });
    }

    if (data.isUptExempt && data.uptTestedAt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['uptTestedAt'],
        message: 'Siswa yang dibebaskan dari UPT tidak boleh memiliki tanggal tes UPT.',
      });
    }
  });
export type CreateStudentInput = z.infer<typeof createStudentSchema>;
export type CreateStudentFormInput = z.input<typeof createStudentSchema>;

export const updateStudentSchema = z
  .object({
    parentId: z.string().uuid('ID keluarga tidak valid.').optional(),
    primaryTeacherId: optionalUuid,
    nis: optionalNis,
    fullName: z.string().trim().min(2, 'Nama lengkap siswa minimal 2 karakter.').max(150).optional(),
    nickname: optionalTrimmedString(60),
    gender: z.enum(STUDENT_GENDERS).nullable().optional(),
    birthDate: optionalIsoDate,
    formalSchoolName: optionalTrimmedString(150),
    schoolLevel: z.enum(SCHOOL_LEVELS).optional(),
    formalSchoolGrade: z.enum(FORMAL_SCHOOL_GRADES).optional(),
    activeSakamotoGradeId: z.string().uuid('Tingkat kurikulum Sakamoto tidak valid.').optional(),
    bookLanguage: z.enum(BOOK_LANGUAGES).optional(),
    classType: z.enum(CLASS_TYPES).optional(),
    status: z.enum(STUDENT_STATUSES).optional(),
    joinedDate: isoDateSchema.optional(),
    uptTestedAt: optionalIsoDate,
    isUptExempt: z.boolean().optional(),
    uptNotes: optionalTrimmedString(2000),
    uptWorksheetUrl: optionalStorageObjectKey,
    startingBookId: optionalUuid,
  })
  .superRefine((data, ctx) => {
    if (data.schoolLevel && data.formalSchoolGrade) {
      const gradeCheck = validateFormalGradeMatchesLevel(data.schoolLevel, data.formalSchoolGrade);
      if (!gradeCheck.ok) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['formalSchoolGrade'],
          message: gradeCheck.message,
        });
      }
    }

    if (data.schoolLevel && data.bookLanguage) {
      const langCheck = validateBookLanguageForLevel(data.schoolLevel, data.bookLanguage);
      if (!langCheck.ok) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['bookLanguage'],
          message: langCheck.message,
        });
      }
    }

    if (data.isUptExempt === true && data.uptTestedAt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['uptTestedAt'],
        message: 'Siswa yang dibebaskan dari UPT tidak boleh memiliki tanggal tes UPT.',
      });
    }
  });
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>;
export type UpdateStudentFormInput = z.input<typeof updateStudentSchema>;

export const listStudentsQuerySchema = paginationQuerySchema.extend({
  branchId: z.string().uuid().optional(),
  parentId: z.string().uuid().optional(),
  primaryTeacherId: z.string().uuid().optional(),
  onlyMyStudents: booleanQueryParam,
  status: z.enum(STUDENT_STATUSES).optional(),
  schoolLevel: z.enum(SCHOOL_LEVELS).optional(),
  activeSakamotoGradeId: z.string().uuid().optional(),
  bookLanguage: z.enum(BOOK_LANGUAGES).optional(),
  classType: z.enum(CLASS_TYPES).optional(),
  includeDeleted: booleanQueryParam.default(false),
  search: z.string().trim().optional(),
});
export type ListStudentsQuery = z.infer<typeof listStudentsQuerySchema>;
