import { relations, sql } from 'drizzle-orm';
import {
  bigint,
  check,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { storageCategoryEnum, storageObjectStatusEnum } from './enums.js';
import { branches, users } from './organization.js';

export const storageObjects = pgTable(
  'storage_objects',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    branchId: uuid('branch_id').references(() => branches.id, { onDelete: 'set null' }),
    uploadedByUserId: uuid('uploaded_by_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    category: storageCategoryEnum('category').notNull(),
    bucket: varchar('bucket', { length: 120 }).notNull(),
    objectKey: text('object_key').notNull().unique(),
    originalFilename: varchar('original_filename', { length: 255 }).notNull(),
    contentType: varchar('content_type', { length: 120 }).notNull(),
    sizeBytes: bigint('size_bytes', { mode: 'number' }).notNull(),
    sha256: varchar('sha256', { length: 64 }).notNull(),
    status: storageObjectStatusEnum('status').notNull().default('UPLOADED'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
  },
  (table) => [
    check('chk_storage_objects_size_positive', sql`${table.sizeBytes} > 0`),
    index('idx_storage_objects_branch_category').on(table.branchId, table.category),
    index('idx_storage_objects_uploader').on(table.uploadedByUserId, table.createdAt.desc()),
    index('idx_storage_objects_status').on(table.status),
  ],
);

export const storageObjectsRelations = relations(storageObjects, ({ one }) => ({
  branch: one(branches, {
    fields: [storageObjects.branchId],
    references: [branches.id],
  }),
  uploadedBy: one(users, {
    fields: [storageObjects.uploadedByUserId],
    references: [users.id],
  }),
}));

export type StorageObjectRow = typeof storageObjects.$inferSelect;
export type NewStorageObjectRow = typeof storageObjects.$inferInsert;
