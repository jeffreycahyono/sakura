-- Revise Domain 2 so 1 student/household can have multiple parent login accounts (Mother, Father, Guardian)
-- via parent_members junction table, while keeping non-recursive PostgreSQL RLS.

CREATE TYPE parent_relationship_enum AS ENUM ('MOTHER', 'FATHER', 'GUARDIAN', 'OTHER');

-- 1. Evolve parents into Household entity with composite key (id, branch_id) for branch integrity
ALTER TABLE parents
  ADD COLUMN family_label VARCHAR(150);

ALTER TABLE parents
  ADD CONSTRAINT uq_parents_id_branch UNIQUE (id, branch_id);

CREATE INDEX idx_parents_family_label_trgm
  ON parents USING GIN (family_label gin_trgm_ops);

-- 2. Create parent_members (multiple login accounts linked to one household)
CREATE TABLE parent_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  branch_id UUID NOT NULL REFERENCES branches(id),
  relationship parent_relationship_enum NOT NULL DEFAULT 'GUARDIAN',
  is_primary_contact BOOLEAN NOT NULL DEFAULT FALSE,
  receive_wa_notifications BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT fk_parent_members_parent_branch
    FOREIGN KEY (parent_id, branch_id) REFERENCES parents(id, branch_id) ON DELETE CASCADE,
  CONSTRAINT uq_parent_members_parent_user UNIQUE (parent_id, user_id)
);

CREATE UNIQUE INDEX uq_parent_members_one_primary
  ON parent_members (parent_id)
  WHERE is_primary_contact = TRUE;

CREATE INDEX idx_parent_members_user_id ON parent_members (user_id);
CREATE INDEX idx_parent_members_branch_id ON parent_members (branch_id);

-- 3. Backfill existing 1:1 parents.user_id rows into parent_members without data loss
INSERT INTO parent_members (
  parent_id,
  user_id,
  branch_id,
  relationship,
  is_primary_contact,
  receive_wa_notifications
)
SELECT
  p.id,
  p.user_id,
  p.branch_id,
  'GUARDIAN'::parent_relationship_enum,
  TRUE,
  TRUE
FROM parents p
WHERE p.user_id IS NOT NULL
ON CONFLICT (parent_id, user_id) DO NOTHING;

-- 4. Drop old RLS policies that reference parents.user_id BEFORE dropping the column
DROP POLICY IF EXISTS parents_select_policy ON parents;
DROP POLICY IF EXISTS students_select_policy ON students;

-- 5. Remove legacy 1:1 user_id column from parents
ALTER TABLE parents
  DROP COLUMN user_id;

-- 6. updated_at trigger on parent_members
CREATE TRIGGER trg_parent_members_set_updated_at
  BEFORE UPDATE ON parent_members
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- 7. Grant runtime privileges to non-superuser app role when present
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sakura_app') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE parent_members TO sakura_app;
  END IF;
END
$$;

-- 8. Enable non-recursive Row-Level Security (RLS) on parent_members, parents, students
ALTER TABLE parent_members ENABLE ROW LEVEL SECURITY;

-- parent_members SELECT: intentionally does NOT query parents or students to avoid RLS recursion (42P17)
CREATE POLICY parent_members_select_policy ON parent_members
  FOR SELECT
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) IN ('BRANCH_ADMIN', 'TEACHER')
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
    OR (
      current_setting('app.current_user_role', true) = 'PARENT'
      AND user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
    )
  );

CREATE POLICY parent_members_insert_policy ON parent_members
  FOR INSERT
  WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY parent_members_update_policy ON parent_members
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

CREATE POLICY parent_members_delete_policy ON parent_members
  FOR DELETE
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

-- Recreate parents SELECT policy via parent_members
CREATE POLICY parents_select_policy ON parents
  FOR SELECT
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) IN ('BRANCH_ADMIN', 'TEACHER')
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
    OR (
      current_setting('app.current_user_role', true) = 'PARENT'
      AND EXISTS (
        SELECT 1
        FROM parent_members pm
        WHERE pm.parent_id = parents.id
          AND pm.user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
      )
    )
  );

-- Recreate students SELECT policy via parent_members (any linked guardian login sees all siblings)
CREATE POLICY students_select_policy ON students
  FOR SELECT
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) IN ('BRANCH_ADMIN', 'TEACHER')
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
    OR (
      current_setting('app.current_user_role', true) = 'PARENT'
      AND EXISTS (
        SELECT 1
        FROM parent_members pm
        WHERE pm.parent_id = students.parent_id
          AND pm.user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
      )
    )
  );
