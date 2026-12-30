export const USER_ROLES = ['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER', 'PARENT'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const STAFF_ROLES = ['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'TEACHER'] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const GLOBAL_ROLES = ['SUPER_ADMIN', 'OWNER'] as const;
export type GlobalRole = (typeof GLOBAL_ROLES)[number];

export const IMPERSONATOR_ROLES = ['SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN'] as const;
export type ImpersonatorRole = (typeof IMPERSONATOR_ROLES)[number];

export const IMPERSONATION_END_REASONS = [
  'MANUAL_EXIT',
  'SWITCHED_TARGET',
  'EXPIRED',
  'LOGOUT',
  'TARGET_INACTIVE',
  'REVOKED',
] as const;
export type ImpersonationEndReason = (typeof IMPERSONATION_END_REASONS)[number];

export const SECURITY_AUDIT_EVENT_TYPES = [
  'LOGIN_SUCCESS',
  'LOGIN_FAILED',
  'LOGOUT',
  'PASSWORD_CHANGED',
  'WA_OTP_REQUESTED',
  'WA_OTP_VERIFIED',
  'OAUTH_LINKED',
  'IMPERSONATION_STARTED',
  'IMPERSONATION_STOPPED',
  'IMPERSONATED_MUTATION',
  'ROLE_CHANGED',
] as const;
export type SecurityAuditEventType = (typeof SECURITY_AUDIT_EVENT_TYPES)[number];

export const SCHOOL_LEVELS = ['TK', 'SD', 'SMP'] as const;
export type SchoolLevel = (typeof SCHOOL_LEVELS)[number];

export const DEFAULT_MAX_SLOT_CAPACITY = 5;

export const STORAGE_CATEGORIES = [
  'BRANCH_LOGO',
  'DIRECTOR_SIGNATURE',
  'TEACHER_SIGNATURE',
  'USER_AVATAR',
  'UPT_WORKSHEET',
  'MONTHLY_REPORT_PDF',
  'PAYMENT_PROOF',
  'REWARD_PRIZE_IMAGE',
] as const;
export type StorageCategory = (typeof STORAGE_CATEGORIES)[number];

export const STORAGE_OBJECT_STATUSES = ['UPLOADED', 'DELETED'] as const;
export type StorageObjectStatus = (typeof STORAGE_OBJECT_STATUSES)[number];
