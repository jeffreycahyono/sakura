import { relations, sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { userRoleEnum } from './enums.js';
import { branches, users } from './organization.js';

export const authSessions = pgTable(
  'auth_sessions',
  {
    id: text('id').default(sql`gen_random_uuid()::text`).primaryKey(),
    token: text('token').notNull().unique(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    impersonatedUserId: uuid('impersonated_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    impersonationAuditLogId: uuid('impersonation_audit_log_id'),
    impersonationExpiresAt: timestamp('impersonation_expires_at', { withTimezone: true }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    ipAddress: varchar('ip_address', { length: 45 }),
    userAgent: text('user_agent'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_auth_sessions_user_id').on(table.userId),
    index('idx_auth_sessions_expires_at').on(table.expiresAt),
  ],
);

export const authAccounts = pgTable(
  'auth_accounts',
  {
    id: text('id').default(sql`gen_random_uuid()::text`).primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    accountId: text('account_id').notNull(),
    providerId: varchar('provider_id', { length: 50 }).notNull(),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
    scope: text('scope'),
    password: text('password'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('uq_auth_accounts_provider_account').on(table.providerId, table.accountId),
    index('idx_auth_accounts_user_id').on(table.userId),
  ],
);

export const authVerifications = pgTable(
  'auth_verifications',
  {
    id: text('id').default(sql`gen_random_uuid()::text`).primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('idx_auth_verifications_identifier').on(table.identifier)],
);

export const impersonationAuditLogs = pgTable(
  'impersonation_audit_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sessionId: text('session_id').notNull(),
    impersonatorUserId: uuid('impersonator_user_id')
      .notNull()
      .references(() => users.id),
    impersonatorRole: userRoleEnum('impersonator_role').notNull(),
    impersonatorBranchId: uuid('impersonator_branch_id').references(() => branches.id),
    targetUserId: uuid('target_user_id')
      .notNull()
      .references(() => users.id),
    targetRole: userRoleEnum('target_role').notNull(),
    targetBranchId: uuid('target_branch_id').references(() => branches.id),
    reason: text('reason'),
    ipAddress: varchar('ip_address', { length: 45 }),
    userAgent: text('user_agent'),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    endedAt: timestamp('ended_at', { withTimezone: true }),
    endedReason: varchar('ended_reason', { length: 40 }),
  },
  (table) => [
    index('idx_impersonation_audit_impersonator').on(table.impersonatorUserId, table.startedAt),
    index('idx_impersonation_audit_target').on(table.targetUserId, table.startedAt),
    index('idx_impersonation_audit_session').on(table.sessionId),
  ],
);

export const securityAuditLogs = pgTable(
  'security_audit_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    eventType: varchar('event_type', { length: 60 }).notNull(),
    realUserId: uuid('real_user_id').references(() => users.id),
    effectiveUserId: uuid('effective_user_id').references(() => users.id),
    impersonationAuditLogId: uuid('impersonation_audit_log_id').references(
      () => impersonationAuditLogs.id,
    ),
    branchId: uuid('branch_id').references(() => branches.id),
    resourceType: varchar('resource_type', { length: 60 }),
    resourceId: text('resource_id'),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
    ipAddress: varchar('ip_address', { length: 45 }),
    requestId: varchar('request_id', { length: 64 }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_security_audit_created_at').on(table.createdAt),
    index('idx_security_audit_real_user').on(table.realUserId, table.createdAt),
    index('idx_security_audit_event_type').on(table.eventType, table.createdAt),
  ],
);

export const authSessionsRelations = relations(authSessions, ({ one }) => ({
  user: one(users, {
    fields: [authSessions.userId],
    references: [users.id],
  }),
  impersonatedUser: one(users, {
    fields: [authSessions.impersonatedUserId],
    references: [users.id],
  }),
}));

export const authAccountsRelations = relations(authAccounts, ({ one }) => ({
  user: one(users, {
    fields: [authAccounts.userId],
    references: [users.id],
  }),
}));

export type AuthSessionRow = typeof authSessions.$inferSelect;
export type AuthAccountRow = typeof authAccounts.$inferSelect;
export type AuthVerificationRow = typeof authVerifications.$inferSelect;
export type ImpersonationAuditLogRow = typeof impersonationAuditLogs.$inferSelect;
export type SecurityAuditLogRow = typeof securityAuditLogs.$inferSelect;
