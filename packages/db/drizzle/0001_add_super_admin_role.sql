-- Split into a standalone migration because PostgreSQL forbids using a newly added
-- enum value inside CHECK constraints or RLS policies within the same transaction.
ALTER TYPE user_role_enum ADD VALUE IF NOT EXISTS 'SUPER_ADMIN' BEFORE 'OWNER';
