-- Domain 3 Revision: Scope books by (curriculum_grade_id, book_language, book_code),
-- Option B single `title` column on book_topics, plus topic_kind & notes.

CREATE TYPE book_topic_kind_enum AS ENUM ('MATERI', 'EHB', 'REVIEW', 'TES');

-- 1. Revise `books`: add book_language & notes, replace global book_code UNIQUE
ALTER TABLE books
  ADD COLUMN book_language book_language_enum NOT NULL DEFAULT 'ID',
  ADD COLUMN notes TEXT;

UPDATE books b
SET book_language = 'BILINGUAL'::book_language_enum
FROM curriculum_grades g
WHERE g.id = b.curriculum_grade_id
  AND g.school_level = 'TK';

ALTER TABLE books DROP CONSTRAINT IF EXISTS books_book_code_key;
DROP INDEX IF EXISTS uq_books_code_upper;
DROP INDEX IF EXISTS idx_books_grade_seq;

ALTER TABLE books
  ADD CONSTRAINT uq_books_grade_lang_code UNIQUE (curriculum_grade_id, book_language, book_code);

CREATE UNIQUE INDEX uq_books_grade_lang_code_upper
  ON books (curriculum_grade_id, book_language, UPPER(book_code));

CREATE INDEX idx_books_grade_lang_seq
  ON books (curriculum_grade_id, book_language, sequence_order);

-- 2. Revise `book_topics`: Option B (`title_id` -> `title`, drop `title_en`), add `topic_kind` & `notes`
DROP INDEX IF EXISTS idx_book_topics_title_id_trgm;
DROP INDEX IF EXISTS idx_book_topics_title_en_trgm;

ALTER TABLE book_topics RENAME COLUMN title_id TO title;
ALTER TABLE book_topics DROP COLUMN IF EXISTS title_en;

ALTER TABLE book_topics
  ADD COLUMN topic_kind book_topic_kind_enum NOT NULL DEFAULT 'MATERI',
  ADD COLUMN notes TEXT;

UPDATE book_topics
SET topic_kind = 'EHB'::book_topic_kind_enum
WHERE is_ehb_section = TRUE;

CREATE INDEX idx_book_topics_title_trgm ON book_topics USING GIN (title gin_trgm_ops);
