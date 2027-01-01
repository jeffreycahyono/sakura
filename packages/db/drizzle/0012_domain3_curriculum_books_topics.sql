-- Domain 3: Master Kurikulum, Katalog Buku & Daftar Isi Submateri
-- Global Sakamoto Pusat reference tables (RB-ORG-02) + close Domain 2 students.starting_book_id FK seam

CREATE TYPE book_category_enum AS ENUM (
  'REGULAR',
  'STAR_BOOK',
  'FUN_BOOK',
  'SERIOUS_BOOK',
  'BASIC',
  'STANDARD',
  'REVIEW'
);

-- 8. books (Master Katalog Buku Modul Sakamoto)
CREATE TABLE books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  curriculum_grade_id UUID NOT NULL REFERENCES curriculum_grades(id),
  book_code VARCHAR(30) NOT NULL UNIQUE,
  subject_prefix VARCHAR(15) NOT NULL,
  serial_number SMALLINT,
  title VARCHAR(200) NOT NULL,
  category book_category_enum NOT NULL DEFAULT 'REGULAR',
  is_star_book BOOLEAN NOT NULL DEFAULT FALSE,
  has_ehb_test BOOLEAN NOT NULL DEFAULT TRUE,
  total_pages SMALLINT,
  sequence_order SMALLINT NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_books_serial_non_negative CHECK (serial_number IS NULL OR serial_number >= 0),
  CONSTRAINT chk_books_total_pages_positive CHECK (total_pages IS NULL OR total_pages > 0),
  CONSTRAINT chk_books_sequence_order_positive CHECK (sequence_order >= 1),
  CONSTRAINT chk_books_star_flag_matches_category CHECK (is_star_book = (category = 'STAR_BOOK'))
);

CREATE UNIQUE INDEX uq_books_code_upper ON books (UPPER(book_code));
CREATE INDEX idx_books_grade_seq ON books (curriculum_grade_id, sequence_order);
CREATE INDEX idx_books_category ON books (category);
CREATE INDEX idx_books_code_trgm ON books USING GIN (book_code gin_trgm_ops);
CREATE INDEX idx_books_title_trgm ON books USING GIN (title gin_trgm_ops);
CREATE INDEX idx_books_prefix_trgm ON books USING GIN (subject_prefix gin_trgm_ops);

CREATE TRIGGER trg_books_set_updated_at
  BEFORE UPDATE ON books
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- 9. book_topics (Master Daftar Isi / Submateri Halaman Buku)
CREATE TABLE book_topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  topic_number SMALLINT NOT NULL,
  title_id TEXT NOT NULL,
  title_en TEXT,
  start_page SMALLINT NOT NULL,
  end_page SMALLINT,
  is_ehb_section BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_book_topics_book_number UNIQUE (book_id, topic_number),
  CONSTRAINT chk_book_topics_number_positive CHECK (topic_number > 0),
  CONSTRAINT chk_book_topics_start_page_positive CHECK (start_page > 0),
  CONSTRAINT chk_book_topics_end_page_valid CHECK (end_page IS NULL OR end_page >= start_page)
);

-- Fast page-range lookup index for Daily Session Progress Log (ERD §11 #1)
CREATE INDEX idx_book_topics_page_lookup ON book_topics (book_id, start_page, end_page);
CREATE INDEX idx_book_topics_title_id_trgm ON book_topics USING GIN (title_id gin_trgm_ops);
CREATE INDEX idx_book_topics_title_en_trgm ON book_topics USING GIN (title_en gin_trgm_ops);

-- Close Domain 2 seam: FK students.starting_book_id -> books(id)
-- Clear any dangling dev UUIDs defensively before adding constraint.
UPDATE students
SET starting_book_id = NULL
WHERE starting_book_id IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM books b WHERE b.id = students.starting_book_id
  );

ALTER TABLE students
  ADD CONSTRAINT fk_students_starting_book
  FOREIGN KEY (starting_book_id) REFERENCES books(id) ON DELETE SET NULL;

CREATE INDEX idx_students_starting_book
  ON students (starting_book_id)
  WHERE starting_book_id IS NOT NULL;

-- Grant runtime privileges to non-superuser app role when present
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sakura_app') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
      books,
      book_topics
    TO sakura_app;
  END IF;
END
$$;

-- Row-Level Security (RLS) policies: global read, SUPER_ADMIN/OWNER write
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE book_topics ENABLE ROW LEVEL SECURITY;

CREATE POLICY books_select_policy ON books
  FOR SELECT
  USING (TRUE);

CREATE POLICY books_insert_policy ON books
  FOR INSERT
  WITH CHECK (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'));

CREATE POLICY books_update_policy ON books
  FOR UPDATE
  USING (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'))
  WITH CHECK (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'));

CREATE POLICY books_delete_policy ON books
  FOR DELETE
  USING (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'));

CREATE POLICY book_topics_select_policy ON book_topics
  FOR SELECT
  USING (TRUE);

CREATE POLICY book_topics_insert_policy ON book_topics
  FOR INSERT
  WITH CHECK (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'));

CREATE POLICY book_topics_update_policy ON book_topics
  FOR UPDATE
  USING (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'))
  WITH CHECK (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'));

CREATE POLICY book_topics_delete_policy ON book_topics
  FOR DELETE
  USING (current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER'));
