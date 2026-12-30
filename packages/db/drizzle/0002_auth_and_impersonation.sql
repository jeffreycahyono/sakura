-- 1. Update users table for Better Auth compatibility & 5-role hierarchy
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS image TEXT,
  ADD COLUMN IF NOT EXISTS password_changed_at TIMESTAMPTZ;

ALTER TABLE users
  DROP CONSTRAINT IF EXISTS chk_users_role_branch_assignment,
  DROP CONSTRAINT IF EXISTS chk_users_owner_no_branch,
  DROP CONSTRAINT IF EXISTS chk_users_global_roles_no_branch;

ALTER TABLE users
  ADD CONSTRAINT chk_users_role_branch_assignment
    CHECK (role IN ('SUPER_ADMIN', 'OWNER', 'PARENT') OR branch_id IS NOT NULL),
  ADD CONSTRAINT chk_users_global_roles_no_branch
    CHECK (role NOT IN ('SUPER_ADMIN', 'OWNER') OR branch_id IS NULL);

-- 2. auth_sessions (Better Auth sessions + native impersonation columns)
CREATE TABLE auth_sessions (
  id TEXT PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  impersonated_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  impersonation_audit_log_id UUID,
  impersonation_expires_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_auth_sessions_user_id ON auth_sessions (user_id);
CREATE INDEX idx_auth_sessions_expires_at ON auth_sessions (expires_at);

-- 3. auth_accounts (Better Auth OAuth2 & credential accounts)
CREATE TABLE auth_accounts (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL,
  provider_id VARCHAR(50) NOT NULL,
  access_token TEXT,
  refresh_token TEXT,
  id_token TEXT,
  access_token_expires_at TIMESTAMPTZ,
  refresh_token_expires_at TIMESTAMPTZ,
  scope TEXT,
  password TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_auth_accounts_provider_account UNIQUE (provider_id, account_id)
);

CREATE INDEX idx_auth_accounts_user_id ON auth_accounts (user_id);

-- 4. auth_verifications (Better Auth OAuth state, tokens & verifications)
CREATE TABLE auth_verifications (
  id TEXT PRIMARY KEY,
  identifier TEXT NOT NULL,
  value TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_auth_verifications_identifier ON auth_verifications (identifier);

-- 5. impersonation_audit_logs (append-only session log; ended_at/ended_reason updated on close)
CREATE TABLE impersonation_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  impersonator_user_id UUID NOT NULL REFERENCES users(id),
  impersonator_role user_role_enum NOT NULL,
  impersonator_branch_id UUID REFERENCES branches(id),
  target_user_id UUID NOT NULL REFERENCES users(id),
  target_role user_role_enum NOT NULL,
  target_branch_id UUID REFERENCES branches(id),
  reason TEXT,
  ip_address VARCHAR(45),
  user_agent TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ,
  ended_reason VARCHAR(40)
);

CREATE INDEX idx_impersonation_audit_impersonator
  ON impersonation_audit_logs (impersonator_user_id, started_at DESC);
CREATE INDEX idx_impersonation_audit_target
  ON impersonation_audit_logs (target_user_id, started_at DESC);
CREATE INDEX idx_impersonation_audit_session
  ON impersonation_audit_logs (session_id);

-- 6. security_audit_logs (immutable security & impersonated mutation audit log)
CREATE TABLE security_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type VARCHAR(60) NOT NULL,
  real_user_id UUID REFERENCES users(id),
  effective_user_id UUID REFERENCES users(id),
  impersonation_audit_log_id UUID REFERENCES impersonation_audit_logs(id),
  branch_id UUID REFERENCES branches(id),
  resource_type VARCHAR(60),
  resource_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address VARCHAR(45),
  request_id VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_security_audit_created_at
  ON security_audit_logs (created_at DESC);
CREATE INDEX idx_security_audit_real_user
  ON security_audit_logs (real_user_id, created_at DESC);
CREATE INDEX idx_security_audit_event_type
  ON security_audit_logs (event_type, created_at DESC);

-- Triggers for updated_at
CREATE TRIGGER trg_auth_sessions_set_updated_at
  BEFORE UPDATE ON auth_sessions
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_auth_accounts_set_updated_at
  BEFORE UPDATE ON auth_accounts
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_auth_verifications_set_updated_at
  BEFORE UPDATE ON auth_verifications
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- Grant runtime privileges to non-superuser app role when present
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sakura_app') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE auth_sessions, auth_accounts, auth_verifications TO sakura_app;
    GRANT SELECT, INSERT, UPDATE ON TABLE impersonation_audit_logs TO sakura_app;
    GRANT SELECT, INSERT ON TABLE security_audit_logs TO sakura_app;
  END IF;
END
$$;

-- 7. Update RLS policies on branches, rooms, and users for 5-role hierarchy + SYSTEM_AUTH
DROP POLICY IF EXISTS branches_select_policy ON branches;
DROP POLICY IF EXISTS branches_insert_policy ON branches;
DROP POLICY IF EXISTS branches_update_policy ON branches;
DROP POLICY IF EXISTS branches_delete_policy ON branches;

CREATE POLICY branches_select_policy ON branches
  FOR SELECT
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
  );

CREATE POLICY branches_insert_policy ON branches
  FOR INSERT
  WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
  );

CREATE POLICY branches_update_policy ON branches
  FOR UPDATE
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
  )
  WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
  );

CREATE POLICY branches_delete_policy ON branches
  FOR DELETE
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
  );

DROP POLICY IF EXISTS rooms_select_policy ON rooms;
DROP POLICY IF EXISTS rooms_insert_policy ON rooms;
DROP POLICY IF EXISTS rooms_update_policy ON rooms;
DROP POLICY IF EXISTS rooms_delete_policy ON rooms;

CREATE POLICY rooms_select_policy ON rooms
  FOR SELECT
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
    OR branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
  );

CREATE POLICY rooms_insert_policy ON rooms
  FOR INSERT
  WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY rooms_update_policy ON rooms
  FOR UPDATE
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  )
  WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY rooms_delete_policy ON rooms
  FOR DELETE
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

DROP POLICY IF EXISTS users_select_policy ON users;
DROP POLICY IF EXISTS users_insert_policy ON users;
DROP POLICY IF EXISTS users_update_policy ON users;
DROP POLICY IF EXISTS users_delete_policy ON users;

CREATE POLICY users_select_policy ON users
  FOR SELECT
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    OR id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
  );

CREATE POLICY users_insert_policy ON users
  FOR INSERT
  WITH CHECK (
    current_setting('app.current_user_role', true) = 'SUPER_ADMIN'
    OR (
      current_setting('app.current_user_role', true) = 'OWNER'
      AND role IN ('BRANCH_ADMIN', 'TEACHER', 'PARENT')
    )
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
      AND role IN ('TEACHER', 'PARENT')
    )
  );

CREATE POLICY users_update_policy ON users
  FOR UPDATE
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'OWNER'
      AND role IN ('BRANCH_ADMIN', 'TEACHER', 'PARENT')
    )
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
      AND role IN ('TEACHER', 'PARENT')
    )
  )
  WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'OWNER'
      AND role IN ('BRANCH_ADMIN', 'TEACHER', 'PARENT')
    )
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
      AND role IN ('TEACHER', 'PARENT')
    )
  );

CREATE POLICY users_delete_policy ON users
  FOR DELETE
  USING (
    current_setting('app.current_user_role', true) = 'SUPER_ADMIN'
  );

-- 8. Enable RLS on audit tables (append-only protection)
ALTER TABLE impersonation_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY impersonation_audit_select_policy ON impersonation_audit_logs
  FOR SELECT
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'SYSTEM_AUTH')
  );

CREATE POLICY impersonation_audit_insert_policy ON impersonation_audit_logs
  FOR INSERT
  WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'SYSTEM_AUTH')
  );

CREATE POLICY impersonation_audit_update_policy ON impersonation_audit_logs
  FOR UPDATE
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'SYSTEM_AUTH')
  )
  WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN', 'SYSTEM_AUTH')
  );

CREATE POLICY security_audit_select_policy ON security_audit_logs
  FOR SELECT
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'SYSTEM_AUTH')
  );

CREATE POLICY security_audit_insert_policy ON security_audit_logs
  FOR INSERT
  WITH CHECK (
    current_setting('app.current_user_role', true) IN (
      'SUPER_ADMIN',
      'OWNER',
      'BRANCH_ADMIN',
      'TEACHER',
      'PARENT',
      'SYSTEM_AUTH'
    )
  );
