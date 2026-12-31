import { pgEnum } from 'drizzle-orm/pg-core';
import {
  BOOK_LANGUAGES,
  CLASS_TYPES,
  PARENT_RELATIONSHIPS,
  SCHOOL_LEVELS,
  STORAGE_CATEGORIES,
  STORAGE_OBJECT_STATUSES,
  STUDENT_STATUSES,
  USER_ROLES,
} from '@sakura/shared';

export const userRoleEnum = pgEnum('user_role_enum', USER_ROLES);
export const schoolLevelEnum = pgEnum('school_level_enum', SCHOOL_LEVELS);
export const bookLanguageEnum = pgEnum('book_language_enum', BOOK_LANGUAGES);
export const classTypeEnum = pgEnum('class_type_enum', CLASS_TYPES);
export const studentStatusEnum = pgEnum('student_status_enum', STUDENT_STATUSES);
export const parentRelationshipEnum = pgEnum('parent_relationship_enum', PARENT_RELATIONSHIPS);
export const storageCategoryEnum = pgEnum('storage_category_enum', STORAGE_CATEGORIES);
export const storageObjectStatusEnum = pgEnum(
  'storage_object_status_enum',
  STORAGE_OBJECT_STATUSES,
);
