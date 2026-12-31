import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import {
  waConversationStatusEnum,
  waDeliveryStatusEnum,
  waMessageDirectionEnum,
  waMessageKindEnum,
  waSessionStatusEnum,
  waTemplateCategoryEnum,
  waTemplateLanguageEnum,
} from './enums.js';
import { branches, users } from './organization.js';
import { parents } from './students.js';

export const whatsappSessions = pgTable(
  'whatsapp_sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    branchId: uuid('branch_id')
      .notNull()
      .references(() => branches.id, { onDelete: 'cascade' }),
    sessionName: varchar('session_name', { length: 64 }).notNull(),
    engine: varchar('engine', { length: 20 }).notNull().default('WEBJS'),
    status: waSessionStatusEnum('status').notNull().default('NOT_CREATED'),
    connectedPhone: varchar('connected_phone', { length: 30 }),
    connectedPushName: varchar('connected_push_name', { length: 150 }),
    webhookConfigured: boolean('webhook_configured').notNull().default(false),
    lastConnectedAt: timestamp('last_connected_at', { withTimezone: true }),
    lastDisconnectedAt: timestamp('last_disconnected_at', { withTimezone: true }),
    lastError: text('last_error'),
    createdByUserId: uuid('created_by_user_id').references(() => users.id),
    updatedByUserId: uuid('updated_by_user_id').references(() => users.id),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('uq_whatsapp_sessions_branch').on(table.branchId),
    unique('uq_whatsapp_sessions_name').on(table.sessionName),
    index('idx_whatsapp_sessions_status').on(table.status),
  ],
);

export const whatsappTemplates = pgTable(
  'whatsapp_templates',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    branchId: uuid('branch_id').references(() => branches.id, { onDelete: 'cascade' }),
    code: varchar('code', { length: 64 }).notNull(),
    name: varchar('name', { length: 120 }).notNull(),
    category: waTemplateCategoryEnum('category').notNull().default('CUSTOM'),
    language: waTemplateLanguageEnum('language').notNull().default('ID'),
    body: text('body').notNull(),
    variables: jsonb('variables').$type<string[]>().notNull().default([]),
    isSystem: boolean('is_system').notNull().default(false),
    isActive: boolean('is_active').notNull().default(true),
    createdByUserId: uuid('created_by_user_id').references(() => users.id),
    updatedByUserId: uuid('updated_by_user_id').references(() => users.id),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_whatsapp_templates_global_code')
      .on(table.code)
      .where(sql`${table.branchId} IS NULL`),
    uniqueIndex('uq_whatsapp_templates_branch_code')
      .on(table.branchId, table.code)
      .where(sql`${table.branchId} IS NOT NULL`),
    index('idx_whatsapp_templates_branch_cat').on(table.branchId, table.category, table.isActive),
  ],
);

export const whatsappConversations = pgTable(
  'whatsapp_conversations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    branchId: uuid('branch_id')
      .notNull()
      .references(() => branches.id, { onDelete: 'cascade' }),
    sessionId: uuid('session_id')
      .notNull()
      .references(() => whatsappSessions.id, { onDelete: 'cascade' }),
    remoteJid: varchar('remote_jid', { length: 120 }).notNull(),
    remoteLid: varchar('remote_lid', { length: 120 }),
    contactPhone: varchar('contact_phone', { length: 30 }),
    contactPushName: varchar('contact_push_name', { length: 150 }),
    matchedUserId: uuid('matched_user_id').references(() => users.id, { onDelete: 'set null' }),
    matchedParentId: uuid('matched_parent_id').references(() => parents.id, {
      onDelete: 'set null',
    }),
    isRegisteredParent: boolean('is_registered_parent').notNull().default(false),
    lastMessagePreview: varchar('last_message_preview', { length: 200 }),
    lastMessageDirection: waMessageDirectionEnum('last_message_direction'),
    lastMessageAt: timestamp('last_message_at', { withTimezone: true }),
    unreadCount: integer('unread_count').notNull().default(0),
    status: waConversationStatusEnum('status').notNull().default('OPEN'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('uq_whatsapp_conversations_branch_jid').on(table.branchId, table.remoteJid),
    check('chk_whatsapp_conversations_unread_non_negative', sql`${table.unreadCount} >= 0`),
    index('idx_whatsapp_conversations_branch_last_msg').on(table.branchId, table.lastMessageAt),
    index('idx_whatsapp_conversations_branch_lid')
      .on(table.branchId, table.remoteLid)
      .where(sql`${table.remoteLid} IS NOT NULL`),
    index('idx_whatsapp_conversations_branch_phone')
      .on(table.branchId, table.contactPhone)
      .where(sql`${table.contactPhone} IS NOT NULL`),
    index('idx_whatsapp_conversations_branch_parent').on(table.branchId, table.isRegisteredParent),
    index('idx_whatsapp_conversations_phone_trgm').using(
      'gin',
      sql`${table.contactPhone} gin_trgm_ops`,
    ),
    index('idx_whatsapp_conversations_push_name_trgm').using(
      'gin',
      sql`${table.contactPushName} gin_trgm_ops`,
    ),
  ],
);

export const whatsappMessages = pgTable(
  'whatsapp_messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    branchId: uuid('branch_id')
      .notNull()
      .references(() => branches.id, { onDelete: 'cascade' }),
    conversationId: uuid('conversation_id')
      .notNull()
      .references(() => whatsappConversations.id, { onDelete: 'cascade' }),
    sessionId: uuid('session_id')
      .notNull()
      .references(() => whatsappSessions.id, { onDelete: 'cascade' }),
    wahaMessageId: varchar('waha_message_id', { length: 200 }),
    direction: waMessageDirectionEnum('direction').notNull(),
    messageKind: waMessageKindEnum('message_kind').notNull().default('TEXT'),
    templateId: uuid('template_id').references(() => whatsappTemplates.id, {
      onDelete: 'set null',
    }),
    body: text('body').notNull(),
    hasMedia: boolean('has_media').notNull().default(false),
    mediaMimeType: varchar('media_mime_type', { length: 100 }),
    mediaCaption: text('media_caption'),
    deliveryStatus: waDeliveryStatusEnum('delivery_status').notNull().default('SENT'),
    ackLevel: smallint('ack_level'),
    errorMessage: text('error_message'),
    sentByUserId: uuid('sent_by_user_id').references(() => users.id, { onDelete: 'set null' }),
    idempotencyKey: varchar('idempotency_key', { length: 128 }),
    sentAt: timestamp('sent_at', { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_whatsapp_messages_session_waha_id')
      .on(table.sessionId, table.wahaMessageId)
      .where(sql`${table.wahaMessageId} IS NOT NULL`),
    uniqueIndex('uq_whatsapp_messages_branch_idempotency')
      .on(table.branchId, table.idempotencyKey)
      .where(sql`${table.idempotencyKey} IS NOT NULL`),
    index('idx_whatsapp_messages_conversation_sent').on(
      table.conversationId,
      table.sentAt,
      table.createdAt,
    ),
  ],
);

export const staffNotifications = pgTable(
  'staff_notifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    recipientUserId: uuid('recipient_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    branchId: uuid('branch_id').references(() => branches.id, { onDelete: 'cascade' }),
    type: varchar('type', { length: 60 }).notNull(),
    title: varchar('title', { length: 180 }).notNull(),
    body: text('body').notNull(),
    linkUrl: varchar('link_url', { length: 255 }),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
    readAt: timestamp('read_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_staff_notifications_recipient_created').on(table.recipientUserId, table.createdAt),
    index('idx_staff_notifications_recipient_unread')
      .on(table.recipientUserId)
      .where(sql`${table.readAt} IS NULL`),
  ],
);

export type WhatsappSessionRow = typeof whatsappSessions.$inferSelect;
export type NewWhatsappSessionRow = typeof whatsappSessions.$inferInsert;
export type WhatsappTemplateRow = typeof whatsappTemplates.$inferSelect;
export type NewWhatsappTemplateRow = typeof whatsappTemplates.$inferInsert;
export type WhatsappConversationRow = typeof whatsappConversations.$inferSelect;
export type NewWhatsappConversationRow = typeof whatsappConversations.$inferInsert;
export type WhatsappMessageRow = typeof whatsappMessages.$inferSelect;
export type NewWhatsappMessageRow = typeof whatsappMessages.$inferInsert;
export type StaffNotificationRow = typeof staffNotifications.$inferSelect;
export type NewStaffNotificationRow = typeof staffNotifications.$inferInsert;
