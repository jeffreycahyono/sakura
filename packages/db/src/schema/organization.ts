import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { schoolLevelEnum, userRoleEnum } from './enums.js';

export const branches = pgTable(
  'branches',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    code: varchar('code', { length: 20 }).notNull().unique(),
    name: varchar('name', { length: 120 }).notNull(),
    legalEntityName: varchar('legal_entity_name', { length: 150 }),
    bankName: varchar('bank_name', { length: 50 }),
    bankAccountNumber: varchar('bank_account_number', { length: 40 }),
    bankAccountHolder: varchar('bank_account_holder', { length: 150 }),
    address: text('address'),
    phoneWhatsapp: varchar('phone_whatsapp', { length: 30 }),
    logoUrl: text('logo_url'),
    directorName: varchar('director_name', { length: 120 }),
    directorSignatureUrl: text('director_signature_url'),
    defaultMaxSlotCapacity: smallint('default_max_slot_capacity').notNull().default(5),
    showEhbNumericScore: boolean('show_ehb_numeric_score').notNull().default(true),
    restrictTop3Predicates: boolean('restrict_top3_predicates').notNull().default(false),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check('chk_branches_default_max_slot_capacity_positive', sql`${table.defaultMaxSlotCapacity} > 0`),
    index('idx_branches_name_trgm').using('gin', sql`${table.name} gin_trgm_ops`),
  ],
);

export const rooms = pgTable(
  'rooms',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    branchId: uuid('branch_id')
      .notNull()
      .references(() => branches.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 60 }).notNull(),
    dedicatedLevel: schoolLevelEnum('dedicated_level'),
    capacity: smallint('capacity').notNull().default(5),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('uq_rooms_branch_name').on(table.branchId, table.name),
    check('chk_rooms_capacity_positive', sql`${table.capacity} > 0`),
    index('idx_rooms_branch_id').on(table.branchId),
  ],
);

export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    branchId: uuid('branch_id').references(() => branches.id),
    role: userRoleEnum('role').notNull(),
    email: varchar('email', { length: 150 }),
    emailVerified: boolean('email_verified').notNull().default(false),
    image: text('image'),
    phoneWhatsapp: varchar('phone_whatsapp', { length: 30 }).unique(),
    passwordHash: text('password_hash'),
    passwordChangedAt: timestamp('password_changed_at', { withTimezone: true }),
    fullName: varchar('full_name', { length: 150 }).notNull(),
    nickname: varchar('nickname', { length: 60 }),
    teacherSpecialization: varchar('teacher_specialization', { length: 100 }),
    signatureImageUrl: text('signature_image_url'),
    isActive: boolean('is_active').notNull().default(true),
    lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'chk_users_role_branch_assignment',
      sql`${table.role} IN ('SUPER_ADMIN', 'OWNER', 'PARENT') OR ${table.branchId} IS NOT NULL`,
    ),
    check(
      'chk_users_global_roles_no_branch',
      sql`${table.role} NOT IN ('SUPER_ADMIN', 'OWNER') OR ${table.branchId} IS NULL`,
    ),
    uniqueIndex('uq_users_email_lower')
      .on(sql`LOWER(${table.email})`)
      .where(sql`${table.email} IS NOT NULL`),
    index('idx_users_branch_id_role').on(table.branchId, table.role),
    index('idx_users_full_name_trgm').using('gin', sql`${table.fullName} gin_trgm_ops`),
    index('idx_users_nickname_trgm').using('gin', sql`${table.nickname} gin_trgm_ops`),
    index('idx_users_phone_whatsapp_trgm').using('gin', sql`${table.phoneWhatsapp} gin_trgm_ops`),
  ],
);

export const branchesRelations = relations(branches, ({ many }) => ({
  rooms: many(rooms),
  users: many(users),
}));

export const roomsRelations = relations(rooms, ({ one }) => ({
  branch: one(branches, {
    fields: [rooms.branchId],
    references: [branches.id],
  }),
}));

export const usersRelations = relations(users, ({ one }) => ({
  branch: one(branches, {
    fields: [users.branchId],
    references: [branches.id],
  }),
}));

export type BranchRow = typeof branches.$inferSelect;
export type NewBranchRow = typeof branches.$inferInsert;
export type RoomRow = typeof rooms.$inferSelect;
export type NewRoomRow = typeof rooms.$inferInsert;
export type UserRow = typeof users.$inferSelect;
export type NewUserRow = typeof users.$inferInsert;
