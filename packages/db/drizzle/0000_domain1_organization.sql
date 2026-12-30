-- Extensions for UUID generation and fuzzy/trigram search
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Domain 1 ENUM types
CREATE TYPE user_role_enum AS ENUM ('OWNER', 'BRANCH_ADMIN', 'TEACHER', 'PARENT');
CREATE TYPE school_level_enum AS ENUM ('TK', 'SD', 'SMP');

-- 1. branches (Master Cabang Sakamoto Center)
CREATE TABLE branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  legal_entity_name VARCHAR(150),
  bank_name VARCHAR(50),
  bank_account_number VARCHAR(40),
  bank_account_holder VARCHAR(150),
  address TEXT,
  phone_whatsapp VARCHAR(30),
  logo_url TEXT,
  director_name VARCHAR(120),
  director_signature_url TEXT,
  default_max_slot_capacity SMALLINT NOT NULL DEFAULT 5,
  show_ehb_numeric_score BOOLEAN NOT NULL DEFAULT TRUE,
  restrict_top3_predicates BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_branches_default_max_slot_capacity_positive CHECK (default_max_slot_capacity > 0)
);

CREATE INDEX idx_branches_name_trgm ON branches USING GIN (name gin_trgm_ops);

-- 2. rooms (Master Ruangan Kelas Fisik - Opsional)
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  name VARCHAR(60) NOT NULL,
  dedicated_level school_level_enum,
  capacity SMALLINT NOT NULL DEFAULT 5,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_rooms_branch_name UNIQUE (branch_id, name),
  CONSTRAINT chk_rooms_capacity_positive CHECK (capacity > 0)
);

CREATE INDEX idx_rooms_branch_id ON rooms (branch_id);

-- 3. users (Akun Pengguna Terpadu: OWNER, BRANCH_ADMIN, TEACHER, PARENT)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID REFERENCES branches(id),
  role user_role_enum NOT NULL,
  email VARCHAR(150),
  phone_whatsapp VARCHAR(30) UNIQUE,
  password_hash TEXT,
  full_name VARCHAR(150) NOT NULL,
  nickname VARCHAR(60),
  teacher_specialization VARCHAR(100),
  signature_image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_users_role_branch_assignment CHECK (role IN ('OWNER', 'PARENT') OR branch_id IS NOT NULL),
  CONSTRAINT chk_users_owner_no_branch CHECK (role <> 'OWNER' OR branch_id IS NULL)
);

CREATE UNIQUE INDEX uq_users_email_lower ON users (LOWER(email)) WHERE email IS NOT NULL;
CREATE INDEX idx_users_branch_id_role ON users (branch_id, role);
CREATE INDEX idx_users_full_name_trgm ON users USING GIN (full_name gin_trgm_ops);
CREATE INDEX idx_users_nickname_trgm ON users USING GIN (nickname gin_trgm_ops);
CREATE INDEX idx_users_phone_whatsapp_trgm ON users USING GIN (phone_whatsapp gin_trgm_ops);

-- updated_at trigger helper
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_branches_set_updated_at
  BEFORE UPDATE ON branches
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_users_set_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- Grant runtime privileges to non-superuser app role when present
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sakura_app') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE branches, rooms, users TO sakura_app;
  END IF;
END
$$;

-- Row-Level Security (RLS) policies for strict multi-branch isolation (RB-ORG-01)
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- branches policies
CREATE POLICY branches_select_policy ON branches
  FOR SELECT
  USING (
    current_setting('app.current_user_role', true) = 'OWNER'
    OR id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
  );

CREATE POLICY branches_insert_policy ON branches
  FOR INSERT
  WITH CHECK (
    current_setting('app.current_user_role', true) = 'OWNER'
  );

CREATE POLICY branches_update_policy ON branches
  FOR UPDATE
  USING (
    current_setting('app.current_user_role', true) = 'OWNER'
  )
  WITH CHECK (
    current_setting('app.current_user_role', true) = 'OWNER'
  );

CREATE POLICY branches_delete_policy ON branches
  FOR DELETE
  USING (
    current_setting('app.current_user_role', true) = 'OWNER'
  );

-- rooms policies
CREATE POLICY rooms_select_policy ON rooms
  FOR SELECT
  USING (
    current_setting('app.current_user_role', true) = 'OWNER'
    OR branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
  );

CREATE POLICY rooms_insert_policy ON rooms
  FOR INSERT
  WITH CHECK (
    current_setting('app.current_user_role', true) = 'OWNER'
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY rooms_update_policy ON rooms
  FOR UPDATE
  USING (
    current_setting('app.current_user_role', true) = 'OWNER'
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  )
  WITH CHECK (
    current_setting('app.current_user_role', true) = 'OWNER'
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY rooms_delete_policy ON rooms
  FOR DELETE
  USING (
    current_setting('app.current_user_role', true) = 'OWNER'
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

-- users policies
CREATE POLICY users_select_policy ON users
  FOR SELECT
  USING (
    current_setting('app.current_user_role', true) = 'OWNER'
    OR branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    OR id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
  );

CREATE POLICY users_insert_policy ON users
  FOR INSERT
  WITH CHECK (
    current_setting('app.current_user_role', true) = 'OWNER'
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
      AND role IN ('BRANCH_ADMIN', 'TEACHER', 'PARENT')
    )
  );

CREATE POLICY users_update_policy ON users
  FOR UPDATE
  USING (
    current_setting('app.current_user_role', true) = 'OWNER'
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
      AND role IN ('BRANCH_ADMIN', 'TEACHER', 'PARENT')
    )
  )
  WITH CHECK (
    current_setting('app.current_user_role', true) = 'OWNER'
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
      AND role IN ('BRANCH_ADMIN', 'TEACHER', 'PARENT')
    )
  );

CREATE POLICY users_delete_policy ON users
  FOR DELETE
  USING (
    current_setting('app.current_user_role', true) = 'OWNER'
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
      AND role IN ('BRANCH_ADMIN', 'TEACHER', 'PARENT')
    )
  );
