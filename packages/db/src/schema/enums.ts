import { pgEnum } from 'drizzle-orm/pg-core';
import {
  BOOK_CATEGORIES,
  BOOK_LANGUAGES,
  BOOK_TOPIC_KINDS,
  CLASS_TYPES,
  PARENT_RELATIONSHIPS,
  SCHOOL_LEVELS,
  STORAGE_CATEGORIES,
  STORAGE_OBJECT_STATUSES,
  STUDENT_STATUSES,
  USER_ROLES,
  WA_CONVERSATION_STATUSES,
  WA_DELIVERY_STATUSES,
  WA_MESSAGE_DIRECTIONS,
  WA_MESSAGE_KINDS,
  WA_SESSION_STATUSES,
  WA_TEMPLATE_CATEGORIES,
  WA_TEMPLATE_LANGUAGES,
} from '@sakura/shared';

export const userRoleEnum = pgEnum('user_role_enum', USER_ROLES);
export const schoolLevelEnum = pgEnum('school_level_enum', SCHOOL_LEVELS);
export const bookLanguageEnum = pgEnum('book_language_enum', BOOK_LANGUAGES);
export const bookCategoryEnum = pgEnum('book_category_enum', BOOK_CATEGORIES);
export const bookTopicKindEnum = pgEnum('book_topic_kind_enum', BOOK_TOPIC_KINDS);
export const classTypeEnum = pgEnum('class_type_enum', CLASS_TYPES);
export const studentStatusEnum = pgEnum('student_status_enum', STUDENT_STATUSES);
export const parentRelationshipEnum = pgEnum('parent_relationship_enum', PARENT_RELATIONSHIPS);
export const storageCategoryEnum = pgEnum('storage_category_enum', STORAGE_CATEGORIES);
export const storageObjectStatusEnum = pgEnum(
  'storage_object_status_enum',
  STORAGE_OBJECT_STATUSES,
);
export const waSessionStatusEnum = pgEnum('wa_session_status_enum', WA_SESSION_STATUSES);
export const waTemplateCategoryEnum = pgEnum('wa_template_category_enum', WA_TEMPLATE_CATEGORIES);
export const waTemplateLanguageEnum = pgEnum('wa_template_language_enum', WA_TEMPLATE_LANGUAGES);
export const waMessageDirectionEnum = pgEnum('wa_message_direction_enum', WA_MESSAGE_DIRECTIONS);
export const waMessageKindEnum = pgEnum('wa_message_kind_enum', WA_MESSAGE_KINDS);
export const waDeliveryStatusEnum = pgEnum('wa_delivery_status_enum', WA_DELIVERY_STATUSES);
export const waConversationStatusEnum = pgEnum(
  'wa_conversation_status_enum',
  WA_CONVERSATION_STATUSES,
);
