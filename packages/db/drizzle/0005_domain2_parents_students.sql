-- Domain 2: Master Orang Tua, Siswa, UPT & Mutasi Cabang
-- Plus canonical curriculum_grades reference bootstrap (Domain 3 FK seam)

CREATE TYPE book_language_enum AS ENUM ('ID', 'EN', 'BILINGUAL');
CREATE TYPE class_type_enum AS ENUM ('REGULAR', 'HAPPY_HOUR');
CREATE TYPE student_status_enum AS ENUM ('ACTIVE', 'ON_LEAVE', 'INACTIVE', 'GRADUATED');

-- 7. curriculum_grades (Master Tingkat Kurikulum Sakamoto — global reference)
CREATE TABLE curriculum_grades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(60) NOT NULL,
  school_level school_level_enum NOT NULL,
  grade_order SMALLINT NOT NULL UNIQUE,
  cover_color_name VARCHAR(40),
  cover_color_hex VARCHAR(7),
  target_books_per_year SMALLINT DEFAULT 15,
  has_official_certificate BOOLEAN NOT NULL DEFAULT TRUE,
  min_coupons_for_cert SMALLINT NOT NULL DEFAULT 8,
  min_regular_books_for_cert SMALLINT NOT NULL DEFAULT 10,
  min_star_books_for_cert SMALLINT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_curriculum_grades_order_non_negative CHECK (grade_order >= 0),
  CONSTRAINT chk_curriculum_grades_cert_thresholds_non_negative CHECK (
    min_coupons_for_cert >= 0
    AND min_regular_books_for_cert >= 0
    AND min_star_books_for_cert >= 0
  )
);

-- Seed 10 canonical Sakamoto Pusat curriculum grades
INSERT INTO curriculum_grades (
  code,
  name,
  school_level,
  grade_order,
  cover_color_name,
  cover_color_hex,
  target_books_per_year,
  has_official_certificate,
  min_coupons_for_cert,
  min_regular_books_for_cert,
  min_star_books_for_cert
) VALUES
  ('TK', 'TK', 'TK', 0, 'Biru Muda', '#60A5FA', 35, FALSE, 8, 10, 1),
  ('SD_G1', 'Grade 1', 'SD', 1, 'Hijau', '#22C55E', 15, TRUE, 8, 10, 1),
  ('SD_G2', 'Grade 2', 'SD', 2, 'Biru', '#3B82F6', 15, TRUE, 8, 10, 1),
  ('SD_G3', 'Grade 3', 'SD', 3, 'Merah', '#EF4444', 15, TRUE, 8, 10, 1),
  ('SD_G4', 'Grade 4', 'SD', 4, 'Kuning', '#EAB308', 15, TRUE, 8, 10, 1),
  ('SD_G5', 'Grade 5', 'SD', 5, 'Ungu', '#A855F7', 15, TRUE, 8, 10, 1),
  ('SD_G6', 'Grade 6', 'SD', 6, 'Oranye', '#F97316', 15, TRUE, 8, 10, 1),
  ('SMP_G7', 'SMP - Grade 7', 'SMP', 7, 'Slate', '#64748B', 15, FALSE, 0, 0, 0),
  ('SMP_G8', 'SMP - Grade 8', 'SMP', 8, 'Indigo', '#6366F1', 15, FALSE, 0, 0, 0),
  ('SMP_G9', 'SMP - Grade 9', 'SMP', 9, 'Teal', '#14B8A6', 15, FALSE, 0, 0, 0)
ON CONFLICT (code) DO NOTHING;

-- 4. parents (Profil Orang Tua / Wali Murid — Single Source of Truth contact fields stay in users)
CREATE TABLE parents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE RESTRICT,
  branch_id UUID NOT NULL REFERENCES branches(id),
  phone_secondary VARCHAR(50),
  address TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_parents_branch_id ON parents (branch_id);
CREATE INDEX idx_parents_phone_secondary_trgm ON parents USING GIN (phone_secondary gin_trgm_ops);

-- 5. students (Master Data Siswa Sakamoto)
-- starting_book_id remains a nullable UUID without FK until Domain 3 creates books table.
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID NOT NULL REFERENCES branches(id),
  parent_id UUID NOT NULL REFERENCES parents(id),
  primary_teacher_id UUID REFERENCES users(id),
  nis VARCHAR(30),
  full_name VARCHAR(150) NOT NULL,
  nickname VARCHAR(60),
  gender CHAR(1),
  birth_date DATE,
  formal_school_name VARCHAR(150),
  school_level school_level_enum NOT NULL,
  formal_school_grade VARCHAR(20) NOT NULL,
  active_sakamoto_grade_id UUID NOT NULL REFERENCES curriculum_grades(id),
  book_language book_language_enum NOT NULL DEFAULT 'ID',
  class_type class_type_enum NOT NULL DEFAULT 'REGULAR',
  status student_status_enum NOT NULL DEFAULT 'ACTIVE',
  joined_date DATE NOT NULL DEFAULT CURRENT_DATE,
  upt_tested_at DATE,
  is_upt_exempt BOOLEAN NOT NULL DEFAULT FALSE,
  upt_notes TEXT,
  upt_worksheet_url TEXT,
  starting_book_id UUID,
  session_credit_balance INTEGER NOT NULL DEFAULT 0,
  reward_point_balance INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT chk_students_gender CHECK (gender IS NULL OR gender IN ('L', 'P'))
);

CREATE UNIQUE INDEX uq_students_nis_upper ON students (UPPER(nis)) WHERE nis IS NOT NULL;
CREATE INDEX idx_students_branch_status ON students (branch_id, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_students_parent_id ON students (parent_id);
CREATE INDEX idx_students_primary_teacher ON students (primary_teacher_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_students_active_grade ON students (active_sakamoto_grade_id);
CREATE INDEX idx_students_full_name_trgm ON students USING GIN (full_name gin_trgm_ops);
CREATE INDEX idx_students_nickname_trgm ON students USING GIN (nickname gin_trgm_ops);
CREATE INDEX idx_students_nis_trgm ON students USING GIN (nis gin_trgm_ops);

-- 6. student_branch_transfers (Log Mutasi Siswa Antar-Cabang; UI/API deferred per qa.md §3)
CREATE TABLE student_branch_transfers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id),
  from_branch_id UUID NOT NULL REFERENCES branches(id),
  to_branch_id UUID NOT NULL REFERENCES branches(id),
  transfer_date DATE NOT NULL DEFAULT CURRENT_DATE,
  remaining_packages_verified_zero BOOLEAN NOT NULL DEFAULT TRUE,
  approved_by_user_id UUID NOT NULL REFERENCES users(id),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_student_branch_transfers_diff CHECK (from_branch_id <> to_branch_id),
  CONSTRAINT chk_student_branch_transfers_verified CHECK (remaining_packages_verified_zero = TRUE)
);

CREATE INDEX idx_student_branch_transfers_student
  ON student_branch_transfers (student_id, transfer_date DESC);

-- Triggers for updated_at
CREATE TRIGGER trg_parents_set_updated_at
  BEFORE UPDATE ON parents
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_students_set_updated_at
  BEFORE UPDATE ON students
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- Grant runtime privileges to non-superuser app role when present
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sakura_app') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
      curriculum_grades,
      parents,
      students,
      student_branch_transfers
    TO sakura_app;
  END IF;
END
$$;

-- Row-Level Security (RLS) policies for strict multi-branch isolation (RB-ORG-01)
ALTER TABLE curriculum_grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE parents ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_branch_transfers ENABLE ROW LEVEL SECURITY;

-- curriculum_grades (global read; global-admin write)
CREATE POLICY curriculum_grades_select_policy ON curriculum_grades
  FOR SELECT
  USING (TRUE);

CREATE POLICY curriculum_grades_insert_policy ON curriculum_grades
  FOR INSERT
  WITH CHECK (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'));

CREATE POLICY curriculum_grades_update_policy ON curriculum_grades
  FOR UPDATE
  USING (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'))
  WITH CHECK (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'));

CREATE POLICY curriculum_grades_delete_policy ON curriculum_grades
  FOR DELETE
  USING (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'));

-- parents policies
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
      AND user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
    )
  );

CREATE POLICY parents_insert_policy ON parents
  FOR INSERT
  WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY parents_update_policy ON parents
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

CREATE POLICY parents_delete_policy ON parents
  FOR DELETE
  USING (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'));

-- students policies (TEACHER can read all students in own branch for Backup Mode)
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
        FROM parents p
        WHERE p.id = students.parent_id
          AND p.user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
      )
    )
  );

CREATE POLICY students_insert_policy ON students
  FOR INSERT
  WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY students_update_policy ON students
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

CREATE POLICY students_delete_policy ON students
  FOR DELETE
  USING (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'));

-- student_branch_transfers policies
CREATE POLICY student_branch_transfers_select_policy ON student_branch_transfers
  FOR SELECT
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND (
        from_branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
        OR to_branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
      )
    )
  );

CREATE POLICY student_branch_transfers_insert_policy ON student_branch_transfers
  FOR INSERT
  WITH CHECK (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'));

CREATE POLICY student_branch_transfers_update_policy ON student_branch_transfers
  FOR UPDATE
  USING (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'))
  WITH CHECK (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'));

CREATE POLICY student_branch_transfers_delete_policy ON student_branch_transfers
  FOR DELETE
  USING (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'));
