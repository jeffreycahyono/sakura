import { pgEnum } from 'drizzle-orm/pg-core';
import {
  SCHOOL_LEVELS,
  STORAGE_CATEGORIES,
  STORAGE_OBJECT_STATUSES,
  USER_ROLES,
} from '@sakura/shared';

export const userRoleEnum = pgEnum('user_role_enum', USER_ROLES);
export const schoolLevelEnum = pgEnum('school_level_enum', SCHOOL_LEVELS);
export const storageCategoryEnum = pgEnum('storage_category_enum', STORAGE_CATEGORIES);
export const storageObjectStatusEnum = pgEnum(
  'storage_object_status_enum',
  STORAGE_OBJECT_STATUSES,
);
