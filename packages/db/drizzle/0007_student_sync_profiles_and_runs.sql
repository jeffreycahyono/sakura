-- Student Sync profiles (per-branch saved Google Sheet / mapping config)
-- and immutable sync run audit logs, with PostgreSQL RLS isolation.

CREATE TABLE student_sync_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL DEFAULT 'Default',
  source_type VARCHAR(30) NOT NULL DEFAULT 'GOOGLE_SHEET',
  google_sheet_url TEXT,
  google_spreadsheet_id VARCHAR(120),
  google_sheet_name VARCHAR(120),
  google_sheet_gid VARCHAR(40),
  header_row_index SMALLINT NOT NULL DEFAULT 1,
  column_mapping JSONB NOT NULL DEFAULT '{}'::jsonb,
  only_active_and_leave BOOLEAN NOT NULL DEFAULT TRUE,
  last_synced_at TIMESTAMPTZ,
  updated_by_user_id UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_student_sync_profiles_source_type
    CHECK (source_type IN ('GOOGLE_SHEET', 'FILE_UPLOAD', 'PASTE')),
  CONSTRAINT chk_student_sync_profiles_header_row
    CHECK (header_row_index >= 1),
  CONSTRAINT uq_student_sync_profiles_branch_name
    UNIQUE (branch_id, name)
);

CREATE INDEX idx_student_sync_profiles_branch_id
  ON student_sync_profiles (branch_id);

CREATE TRIGGER trg_student_sync_profiles_set_updated_at
  BEFORE UPDATE ON student_sync_profiles
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TABLE student_sync_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES student_sync_profiles(id) ON DELETE SET NULL,
  executed_by_user_id UUID NOT NULL REFERENCES users(id),
  source_type VARCHAR(30) NOT NULL,
  source_label VARCHAR(255),
  used_ai_assist BOOLEAN NOT NULL DEFAULT FALSE,
  total_rows INTEGER NOT NULL DEFAULT 0,
  created_count INTEGER NOT NULL DEFAULT 0,
  updated_count INTEGER NOT NULL DEFAULT 0,
  unchanged_count INTEGER NOT NULL DEFAULT 0,
  skipped_count INTEGER NOT NULL DEFAULT 0,
  failed_count INTEGER NOT NULL DEFAULT 0,
  auto_fixed_count INTEGER NOT NULL DEFAULT 0,
  warnings_confirmed_count INTEGER NOT NULL DEFAULT 0,
  summary_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_student_sync_runs_source_type
    CHECK (source_type IN ('GOOGLE_SHEET', 'FILE_UPLOAD', 'PASTE'))
);

CREATE INDEX idx_student_sync_runs_branch_created
  ON student_sync_runs (branch_id, created_at DESC);

-- Grant runtime privileges to non-superuser app role when present
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sakura_app') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE student_sync_profiles, student_sync_runs TO sakura_app;
  END IF;
END
$$;

-- Enable Row-Level Security (RLS) on both sync tables
-- Only SUPER_ADMIN, OWNER (all branches), and BRANCH_ADMIN (own branch) may access.
ALTER TABLE student_sync_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_sync_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY student_sync_profiles_select_policy ON student_sync_profiles
  FOR SELECT
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY student_sync_profiles_insert_policy ON student_sync_profiles
  FOR INSERT
  WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY student_sync_profiles_update_policy ON student_sync_profiles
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

CREATE POLICY student_sync_profiles_delete_policy ON student_sync_profiles
  FOR DELETE
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY student_sync_runs_select_policy ON student_sync_runs
  FOR SELECT
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY student_sync_runs_insert_policy ON student_sync_runs
  FOR INSERT
  WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );
