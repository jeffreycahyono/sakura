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
  'WA_MAGIC_LINK_ISSUED',
  'WA_MAGIC_LINK_VERIFIED',
  'OAUTH_LINKED',
  'IMPERSONATION_STARTED',
  'IMPERSONATION_STOPPED',
  'IMPERSONATED_MUTATION',
  'ROLE_CHANGED',
  'WA_SESSION_INITIALIZED',
  'WA_SESSION_LOGOUT',
  'WA_MESSAGE_SENT',
  'WA_TEST_OTP_SENT',
] as const;
export type SecurityAuditEventType = (typeof SECURITY_AUDIT_EVENT_TYPES)[number];

export const SCHOOL_LEVELS = ['TK', 'SD', 'SMP'] as const;
export type SchoolLevel = (typeof SCHOOL_LEVELS)[number];

export const BOOK_LANGUAGES = ['ID', 'EN', 'BILINGUAL'] as const;
export type BookLanguage = (typeof BOOK_LANGUAGES)[number];

export const CLASS_TYPES = ['REGULAR', 'HAPPY_HOUR'] as const;
export type ClassType = (typeof CLASS_TYPES)[number];

export const STUDENT_STATUSES = ['ACTIVE', 'ON_LEAVE', 'INACTIVE', 'GRADUATED'] as const;
export type StudentStatus = (typeof STUDENT_STATUSES)[number];

export const STUDENT_GENDERS = ['L', 'P'] as const;
export type StudentGender = (typeof STUDENT_GENDERS)[number];

export const PARENT_RELATIONSHIPS = ['MOTHER', 'FATHER', 'GUARDIAN', 'OTHER'] as const;
export type ParentRelationship = (typeof PARENT_RELATIONSHIPS)[number];

export const FORMAL_SCHOOL_GRADES = [
  'TK',
  'Grade 1',
  'Grade 2',
  'Grade 3',
  'Grade 4',
  'Grade 5',
  'Grade 6',
  'Grade 7',
  'Grade 8',
  'Grade 9',
] as const;
export type FormalSchoolGrade = (typeof FORMAL_SCHOOL_GRADES)[number];

export const DEFAULT_MAX_SLOT_CAPACITY = 5;
export const DEFAULT_STAR_BOOK_MIN_REGULAR_BOOKS = 10;

export const BOOK_CATEGORIES = [
  'REGULAR',
  'STAR_BOOK',
  'FUN_BOOK',
  'SERIOUS_BOOK',
  'BASIC',
  'STANDARD',
  'REVIEW',
] as const;
export type BookCategory = (typeof BOOK_CATEGORIES)[number];

export const BOOK_TOPIC_KINDS = ['MATERI', 'EHB', 'REVIEW', 'TES'] as const;
export type BookTopicKind = (typeof BOOK_TOPIC_KINDS)[number];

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

export const WA_SESSION_STATUSES = [
  'NOT_CREATED',
  'STOPPED',
  'STARTING',
  'SCAN_QR_CODE',
  'WORKING',
  'FAILED',
] as const;
export type WaSessionStatus = (typeof WA_SESSION_STATUSES)[number];

export const WA_TEMPLATE_CATEGORIES = [
  'ONBOARDING',
  'AUTH_OTP',
  'ACADEMIC',
  'BILLING',
  'CUSTOM',
] as const;
export type WaTemplateCategory = (typeof WA_TEMPLATE_CATEGORIES)[number];

export const WA_TEMPLATE_LANGUAGES = ['ID', 'EN'] as const;
export type WaTemplateLanguage = (typeof WA_TEMPLATE_LANGUAGES)[number];

export const WA_MESSAGE_DIRECTIONS = ['INBOUND', 'OUTBOUND'] as const;
export type WaMessageDirection = (typeof WA_MESSAGE_DIRECTIONS)[number];

export const WA_MESSAGE_KINDS = ['TEXT', 'TEMPLATE', 'OTP', 'MAGIC_LINK', 'MEDIA', 'SYSTEM'] as const;
export type WaMessageKind = (typeof WA_MESSAGE_KINDS)[number];

export const WA_DELIVERY_STATUSES = [
  'QUEUED',
  'SENT',
  'DELIVERED',
  'READ',
  'FAILED',
  'RECEIVED',
] as const;
export type WaDeliveryStatus = (typeof WA_DELIVERY_STATUSES)[number];

export const WA_CONVERSATION_STATUSES = ['OPEN', 'RESOLVED', 'ARCHIVED'] as const;
export type WaConversationStatus = (typeof WA_CONVERSATION_STATUSES)[number];

export const WA_CONVERSATION_FILTERS = [
  'ALL',
  'REGISTERED_PARENT',
  'UNKNOWN',
  'UNREAD',
] as const;
export type WaConversationFilter = (typeof WA_CONVERSATION_FILTERS)[number];

export const STAFF_NOTIFICATION_TYPES = [
  'WA_INBOUND_PARENT',
  'WA_INBOUND_UNKNOWN',
  'WA_SESSION_DISCONNECTED',
] as const;
export type StaffNotificationType = (typeof STAFF_NOTIFICATION_TYPES)[number];

export const SAKURA_DEFAULT_TIMEZONE = 'Asia/Jakarta';
export const SAKURA_DEFAULT_TZ_LABEL = 'WIB';
