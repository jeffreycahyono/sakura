-- Idempotent repair migration ensuring storage_objects (originally written in 0003_storage_objects.sql)
-- exists on both fresh databases and existing dev databases after _journal.json replaced idx 3.

DO $$
BEGIN
  CREATE TYPE storage_category_enum AS ENUM (
    'BRANCH_LOGO',
    'DIRECTOR_SIGNATURE',
    'TEACHER_SIGNATURE',
    'USER_AVATAR',
    'UPT_WORKSHEET',
    'MONTHLY_REPORT_PDF',
    'PAYMENT_PROOF',
    'REWARD_PRIZE_IMAGE'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;

DO $$
BEGIN
  CREATE TYPE storage_object_status_enum AS ENUM (
    'UPLOADED',
    'DELETED'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;

CREATE TABLE IF NOT EXISTS storage_objects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
  uploaded_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  category storage_category_enum NOT NULL,
  bucket VARCHAR(120) NOT NULL,
  object_key TEXT NOT NULL UNIQUE,
  original_filename VARCHAR(255) NOT NULL,
  content_type VARCHAR(120) NOT NULL,
  size_bytes BIGINT NOT NULL,
  sha256 VARCHAR(64) NOT NULL,
  status storage_object_status_enum NOT NULL DEFAULT 'UPLOADED',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT chk_storage_objects_size_positive CHECK (size_bytes > 0)
);

CREATE INDEX IF NOT EXISTS idx_storage_objects_branch_category
  ON storage_objects (branch_id, category);
CREATE INDEX IF NOT EXISTS idx_storage_objects_uploader
  ON storage_objects (uploaded_by_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_storage_objects_status
  ON storage_objects (status);

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sakura_app') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE storage_objects TO sakura_app;
  END IF;
END
$$;

ALTER TABLE storage_objects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS storage_objects_select_policy ON storage_objects;
DROP POLICY IF EXISTS storage_objects_insert_policy ON storage_objects;
DROP POLICY IF EXISTS storage_objects_update_policy ON storage_objects;
DROP POLICY IF EXISTS storage_objects_delete_policy ON storage_objects;

CREATE POLICY storage_objects_select_policy ON storage_objects
  FOR SELECT
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) IN ('BRANCH_ADMIN', 'TEACHER')
      AND (
        branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
        OR uploaded_by_user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
      )
    )
    OR (
      current_setting('app.current_user_role', true) = 'PARENT'
      AND (
        uploaded_by_user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
        OR (
          branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
          AND category IN ('BRANCH_LOGO', 'REWARD_PRIZE_IMAGE')
        )
      )
    )
  );

CREATE POLICY storage_objects_insert_policy ON storage_objects
  FOR INSERT
  WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) IN ('BRANCH_ADMIN', 'TEACHER')
      AND (
        branch_id IS NULL
        OR branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
      )
    )
    OR (
      current_setting('app.current_user_role', true) = 'PARENT'
      AND uploaded_by_user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
      AND category IN ('PAYMENT_PROOF', 'USER_AVATAR')
    )
  );

CREATE POLICY storage_objects_update_policy ON storage_objects
  FOR UPDATE
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
    OR uploaded_by_user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
  )
  WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
    OR uploaded_by_user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
  );

CREATE POLICY storage_objects_delete_policy ON storage_objects
  FOR DELETE
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
    OR uploaded_by_user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
  );
