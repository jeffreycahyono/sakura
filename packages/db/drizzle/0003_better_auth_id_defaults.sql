-- Better Auth v1.7+ with `advanced.database.generateId: 'uuid'` delegates ID generation
-- to PostgreSQL by inserting `VALUES (default, ...)`. Ensure all Better Auth tables
-- provide a default UUID text value so OAuth2 state, accounts, and sessions insert cleanly.
ALTER TABLE auth_sessions
  ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;

ALTER TABLE auth_accounts
  ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;

ALTER TABLE auth_verifications
  ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;
