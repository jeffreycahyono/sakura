-- Domain 3 Revision: Canonical Master Curriculum Catalog from Google Sheet MASTER BUKU & MASTER MATERI
-- 329 books & 1,813 topics across TK, SD G1-G6, SMP G7-G9 (ID/EN/BILINGUAL)
-- Idempotent & preserves UUIDs for any book referenced by students.starting_book_id.

INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-01', 'WHN', 1, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-02', 'WHN', 2, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-03', 'WHN', 3, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-04', 'WHN', 4, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-05', 'WHN', 5, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-06', 'WHN', 6, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-07', 'WHN', 7, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'MSR-01', 'MSR', 1, 'Measurement – Time, Weight', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'MSR-02', 'MSR', 2, 'Measurement – Length, Pattern, Area', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'SHP-01', 'SHP', 1, 'Shapes – Capacity , Shapes', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-08', 'WHN', 8, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-09', 'WHN', 9, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 33, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-10', 'WHN', 10, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 13, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-11', 'WHN', 11, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 14, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-12', 'WHN', 12, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 15, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'SHP-02', 'SHP', 2, 'Shapes', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 36, 16, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-13', 'WHN', 13, 'Whole Numbers', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 34, 17, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-14', 'WHN', 14, 'Whole Numbers', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 36, 18, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-15', 'WHN', 15, 'Whole Numbers', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 32, 19, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-16', 'WHN', 16, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-17', 'WHN', 17, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-18', 'WHN', 18, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-19', 'WHN', 19, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-20', 'WHN', 20, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-21', 'WHN', 21, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'TIM-01', 'TIM', 1, 'Time', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'LNG-01', 'LNG', 1, 'Length', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WGT-01', 'WGT', 1, 'Weight', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-22', 'WHN', 22, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-23', 'WHN', 23, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-24', 'WHN', 24, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'SHP-03', 'SHP', 3, 'Shapes', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 13, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'MNY-01', 'MNY', 1, 'Money', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 14, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'FRC-01', 'FRC', 1, 'Fractions', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 15, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-25', 'WHN', 25, 'Whole Numbers', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 36, 16, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'GRP-01', 'GRP', 1, 'Graphs', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 35, 17, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-26', 'WHN', 26, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-27', 'WHN', 27, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-28', 'WHN', 28, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-29', 'WHN', 29, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-30', 'WHN', 30, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-31', 'WHN', 31, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'MNY-02', 'MNY', 2, 'Money', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'TIM-02', 'TIM', 2, 'Time', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'LNG-02', 'LNG', 2, 'Length', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WGT-02', 'WGT', 2, 'Weight', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'CAP-02', 'CAP', 2, 'Capacity', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'FRC-02', 'FRC', 2, 'Fractions', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'AGL-01', 'AGL', 1, 'Angles', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 13, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'ARA-01', 'ARA', 1, 'Area & Perimeter', 'REGULAR'::book_category_enum, FALSE, TRUE, 33, 14, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-32', 'WHN', 32, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 15, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-33', 'WHN', 33, 'Whole Numbers', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 35, 16, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'GRP-02', 'GRP', 2, 'Graphs', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 35, 17, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-34', 'WHN', 34, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'MNY-03', 'MNY', 3, 'Money', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'HCF-01', 'HCF', 1, 'Factors', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'LCM-01', 'LCM', 1, 'Multiples', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'AGE-01', 'AGE', 1, 'Age', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'S&D-01', 'S&D', 1, 'Sum & Difference Maths', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'AGL-02', 'AGL', 2, 'Angles', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'UCV-01', 'UCV', 1, 'Unit Conversion', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'TIM-03', 'TIM', 3, 'Time', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'SHR-01', 'SHR', 1, 'Sharing Maths', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-35', 'WHN', 35, 'Whole Numbers', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'FRC-03', 'FRC', 3, 'Fractions', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'DEC-01', 'DEC', 1, 'Decimals', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 13, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'ARA-02', 'ARA', 2, 'Area & Perimeter', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 14, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'CAP-03', 'CAP', 3, 'Capacity', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 15, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'MLD-01', 'MLD', 1, 'Multiple Diagram Maths', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 31, 16, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'MLD-02', 'MLD', 2, 'Multiple Diagram Maths', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 31, 17, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'S&D-02', 'S&D', 2, 'Sum & Difference Maths', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 33, 18, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'SHR-02', 'SHR', 2, 'Sharing Maths', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 34, 19, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-36', 'WHN', 36, 'WHOLE NUMBER-36', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-37', 'WHN', 37, 'WHOLE NUMBER-37', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'AGL-03', 'AGL', 3, 'ANGLES-03', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'SPD-01', 'SPD', 1, 'SPEED-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'SHR-03', 'SHR', 3, 'SHARING MATHS-03', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'ARA-03', 'ARA', 3, 'AREA & PERIMETER-03', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'CAP-04', 'CAP', 4, 'CAPACITY-04', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'FRC-04', 'FRC', 4, 'FRACTIONS-04', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'PER-01', 'PER', 1, 'PERCENTAGE-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'CRP-01', 'CRP', 1, 'CORRESPONDING MATHS-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'CRP-02', 'CRP', 2, 'CORRESPONDING MATHS-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 31, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'RTE-01', 'RTE', 1, 'RATE-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'RTO-01', 'RTO', 1, 'RATIO-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 13, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'CAP-05', 'CAP', 5, 'CAPACITY-05', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 14, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'AVE-01', 'AVE', 1, 'AVERAGE-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 15, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'S&D-03', 'S&D', 3, 'SUM & DIFFERENCE MATHS-03', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 35, 16, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'S&D-04', 'S&D', 4, 'SUM & DIFFERENCE MATHS-04', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 32, 17, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'SHR-04', 'SHR', 4, 'SHARING MATHS-04', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 34, 18, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'MLD-03', 'MLD', 3, 'MULTIPLE DIAGRAM MATHS-03', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 35, 19, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'MLD-04', 'MLD', 4, 'MULTIPLE DIAGRAM MATHS-04', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 34, 20, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'MLT-01', 'MLT', 1, 'MULTIPLE MATHS-01', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 31, 21, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'MLT-02', 'MLT', 2, 'MULTIPLE MATHS-02', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 33, 22, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'WHN-38', 'WHN', 38, 'WHOLE NUMBER-38', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'HCF-02', 'HCF', 2, 'FACTORS-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'LCM-02', 'LCM', 2, 'MULTIPLES-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'UCV-02', 'UCV', 2, 'UNIT CONVERTION-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'CAP-06', 'CAP', 6, 'CAPACITY-06', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'ARA-04', 'ARA', 4, 'AREA & PERIMETER-04', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'GRP-03', 'GRP', 3, 'GRAPHS-03', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'FRC-05', 'FRC', 5, 'FRACTIONS-05', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'FRC-06', 'FRC', 6, 'FRACTIONS-06', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'PER-02', 'PER', 2, 'PERCENTAGE-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'CRP-03', 'CRP', 3, 'CORRESPONDING MATS-03', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'CRP-04', 'CRP', 4, 'CORRESPONDING MATS-04', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'RTO-02', 'RTO', 2, 'RATIO-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 13, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'TRV-01', 'TRV', 1, 'TRAVELLER''S MATHS-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 14, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'C&R-01', 'C&R', 1, 'CHICKEN & RABBIT MATHS-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 15, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'O&L-01', 'O&L', 1, 'OVER & LACK MATHS-01', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 32, 16, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'MLD-05', 'MLD', 5, 'MULTIPLE DIAGRAM MATHS-05', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 36, 17, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'MLT-03', 'MLT', 3, 'MULTIPLE MATHS-03', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 34, 18, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'MLT-04', 'MLT', 4, 'MULTIPLE MATHS-04', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 32, 19, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'MLT-05', 'MLT', 5, 'MULTIPLE MATHS-05', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 32, 20, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-01', 'WHN', 1, 'WHOLE NUMBER-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-02', 'WHN', 2, 'WHOLE NUMBER-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-03', 'WHN', 3, 'WHOLE NUMBER-03', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-04', 'WHN', 4, 'WHOLE NUMBER-04', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-05', 'WHN', 5, 'WHOLE NUMBER-05', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-06', 'WHN', 6, 'WHOLE NUMBER-06', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-07', 'WHN', 7, 'WHOLE NUMBER-07', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'MSR-01', 'MSR', 1, 'MEASUREMENT-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'MSR-02', 'MSR', 2, 'MEASUREMENT-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'SHP-01', 'SHP', 1, 'SHAPES-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-08', 'WHN', 8, 'WHOLE NUMBER-08', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-09', 'WHN', 9, 'WHOLE NUMBER-09', 'REGULAR'::book_category_enum, FALSE, TRUE, 33, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-10', 'WHN', 10, 'WHOLE NUMBER-10', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 13, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-11', 'WHN', 11, 'WHOLE NUMBER-11', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 14, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-12', 'WHN', 12, 'WHOLE NUMBER-12', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 15, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'SHP-02', 'SHP', 2, 'SHAPES-02', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 36, 16, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-13', 'WHN', 13, 'WHOLE NUMBER-13', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 34, 17, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-14', 'WHN', 14, 'WHOLE NUMBER-14', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 36, 18, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-15', 'WHN', 15, 'WHOLE NUMBER-15', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 32, 19, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-16', 'WHN', 16, 'WHOLE NUMBER-16', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-17', 'WHN', 17, 'WHOLE NUMBER-17', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-18', 'WHN', 18, 'WHOLE NUMBER-18', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-19', 'WHN', 19, 'WHOLE NUMBER-19', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-20', 'WHN', 20, 'WHOLE NUMBER-20', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-21', 'WHN', 21, 'WHOLE NUMBER-21', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-22', 'WHN', 22, 'WHOLE NUMBER-22', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-23', 'WHN', 23, 'WHOLE NUMBER-23', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-24', 'WHN', 24, 'WHOLE NUMBER-24', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'LNG-01', 'LNG', 1, 'LENGTH-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WGT-01', 'WGT', 1, 'WEIGHT-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'MNY-01', 'MNY', 1, 'MONEY-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'FRC-01', 'FRC', 1, 'FRACTIONS-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 13, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'TIM-01', 'TIM', 1, 'TIME-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 14, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'GRP-01', 'GRP', 1, 'GRAPHS-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 15, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'SHP-03', 'SHP', 3, 'SHAPES-03', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 16, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-25', 'WHN', 25, 'WHOLE NUMBER-25', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 36, 17, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G2'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-26', 'WHN', 26, 'WHOLE NUMBER-26', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-27', 'WHN', 27, 'WHOLE NUMBER-27', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-28', 'WHN', 28, 'WHOLE NUMBER-28', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-29', 'WHN', 29, 'WHOLE NUMBER-29', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-30', 'WHN', 30, 'WHOLE NUMBER-30', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-31', 'WHN', 31, 'WHOLE NUMBER-31', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'MNY-02', 'MNY', 2, 'MONEY-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'LNG-02', 'LNG', 2, 'LENGTH-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WGT-02', 'WGT', 2, 'WEIGHT-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'CAP-02', 'CAP', 2, 'CAPACITY-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'GRP-02', 'GRP', 2, 'GRAPHS-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'FRC-02', 'FRC', 2, 'FRACTIONS-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 37, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'TIM-02', 'TIM', 2, 'TIME-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 13, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'AGL-01', 'AGL', 1, 'ANGLES-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 14, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'ARA-01', 'ARA', 1, 'AREA & PERIMETER-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 33, 15, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-32', 'WHN', 32, 'WHOLE NUMBER-32', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 16, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-33', 'WHN', 33, 'WHOLE NUMBER-33', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 35, 17, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G3'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-34', 'WHN', 34, 'WHOLE NUMBER-34', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'MNY-03', 'MNY', 3, 'MONEY-03', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'GRP-03', 'GRP', 3, 'GRAPHS-03', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'HCF-01', 'HCF', 1, 'FACTORS-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'LCM-01', 'LCM', 1, 'MULTIPLES-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'S&D-01', 'S&D', 1, 'SUM & DIFFERENCE MATHS-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'AGE-01', 'AGE', 1, 'AGE-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 33, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'SHR-01', 'SHR', 1, 'SHARING MATHS-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'FRC-03', 'FRC', 3, 'FRACTIONS-03', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'AGL-02', 'AGL', 2, 'ANGLES-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'UCV-01', 'UCV', 1, 'UNIT CONVERTION-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'DEC-01', 'DEC', 1, 'DECIMALS-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'TIM-03', 'TIM', 3, 'TIME-03', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 13, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'ARA-02', 'ARA', 2, 'AREA & PERIMETER-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 14, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'CAP-03', 'CAP', 3, 'CAPACITY-03', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 15, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'MLD-01', 'MLD', 1, 'MULTIPLE DIAGRAM MATHS-01', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 31, 16, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'MLD-02', 'MLD', 2, 'MULTIPLE DIAGRAM MATHS-02', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 31, 17, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'S&D-02', 'S&D', 2, 'SUM & DIFFERENCE MATHS-02', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 33, 18, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'SHR-02', 'SHR', 2, 'SHARING MATHS-02', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 33, 19, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G4'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'WHN-35', 'WHN', 35, 'WHOLE NUMBER-35', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'FRC-04', 'FRC', 4, 'FRACTIONS-04', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'CRP-01', 'CRP', 1, 'CORRESPONDING MATHS-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'CRP-02', 'CRP', 2, 'CORRESPONDING MATHS-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'ARA-03', 'ARA', 3, 'AREA & PERIMETER-03', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'RTO-01', 'RTO', 1, 'RATIO-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'DEC-02', 'DEC', 2, 'DECIMALS-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'SHR-03', 'SHR', 3, 'SHARING MATHS-03', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'UCV-02', 'UCV', 2, 'UNIT CONVERTION-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'AVE-01', 'AVE', 1, 'AVERAGE-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'PER-01', 'PER', 1, 'PERCENTAGE-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'RTE-01', 'RTE', 1, 'RATE-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'AGL-03', 'AGL', 3, 'ANGLES-03', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 13, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'CAP-04', 'CAP', 4, 'CAPACITY-04', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 14, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'CAP-05', 'CAP', 5, 'CAPACITY-05', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 15, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'S&D-03', 'S&D', 3, 'SUM & DIFFERENCE MATHS-03', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 35, 16, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'S&D-04', 'S&D', 4, 'SUM & DIFFERENCE MATHS-04', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 32, 17, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'SHR-04', 'SHR', 4, 'SHARING MATHS-04', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 34, 18, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'MLD-03', 'MLD', 3, 'MULTIPLE DIAGRAM MATHS-03', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 35, 19, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'MLD-04', 'MLD', 4, 'MULTIPLE DIAGRAM MATHS-04', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 34, 20, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'MLT-01', 'MLT', 1, 'MULTIPLE MATHS-01', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 31, 21, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'MLT-02', 'MLT', 2, 'MULTIPLE MATHS-02', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 33, 22, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G5'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'ALG-01', 'ALG', 1, 'ALGEBRA-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'HCF-02', 'HCF', 2, 'FACTORS-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'LCM-02', 'LCM', 2, 'MULTIPLES-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'AGL-04', 'AGL', 4, 'ANGLES-04', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'FRC-05', 'FRC', 5, 'FRACTIONS-05', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'FRC-06', 'FRC', 6, 'FRACTIONS-06', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'PER-02', 'PER', 2, 'PERCENTAGE-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'CRP-03', 'CRP', 3, 'CORRESPONDING MATHS-03', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'CRP-04', 'CRP', 4, 'CORRESPONDING MATHS-04', 'REGULAR'::book_category_enum, FALSE, TRUE, 34, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'RTO-02', 'RTO', 2, 'RATIO-02', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'SPD-01', 'SPD', 1, 'SPEED-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'T&G-01', 'T&G', 1, 'TRAVELLER''S MATHS & GRAPHS', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'ARA-04', 'ARA', 4, 'AREA & PERIMETER-04', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 13, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'CAP-06', 'CAP', 6, 'CAPACITY-06', 'REGULAR'::book_category_enum, FALSE, TRUE, 36, 14, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'C&R-01', 'C&R', 1, 'CHICKEN & RABBIT MATHS-01', 'REGULAR'::book_category_enum, FALSE, TRUE, 35, 15, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'O&L-01', 'O&L', 1, 'OVER & LACK MATHS', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 32, 16, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'MLD-05', 'MLD', 5, 'MULTIPLE DIAGRAM MATHS-05', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 36, 17, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'MLT-03', 'MLT', 3, 'MULTIPLE MATHS-03', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 34, 18, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'MLT-04', 'MLT', 4, 'MULTIPLE MATHS-04', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 32, 19, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'MLT-05', 'MLT', 5, 'MULTIPLE MATHS-05', 'STAR_BOOK'::book_category_enum, TRUE, TRUE, 32, 20, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G6'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'FB-1', 'FB', 1, 'FUN BOOK - 1', 'FUN_BOOK'::book_category_enum, FALSE, FALSE, 40, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'FB-2', 'FB', 2, 'FUN BOOK - 2', 'FUN_BOOK'::book_category_enum, FALSE, FALSE, 40, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'FB-3', 'FB', 3, 'FUN BOOK - 3', 'FUN_BOOK'::book_category_enum, FALSE, FALSE, 40, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'FB-4', 'FB', 4, 'FUN BOOK - 4', 'FUN_BOOK'::book_category_enum, FALSE, FALSE, 40, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'DC-1', 'DC', 1, 'DOT CONNECTION - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 36, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'CJ-1', 'CJ', 1, 'COMPARISON & JUDGMENT - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 30, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'SP-1', 'SP', 1, 'SPACE & POSITION - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 33, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'PM-1', 'PM', 1, 'POSITION MEMORIZING - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 38, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'SR', 'SR', NULL, 'SPACE RECOGNITION', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 32, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'NBB-1', 'NBB', 1, 'NUMBER OF BUILDING BLOCKS - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 40, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'BBQ-1', 'BBQ', 1, 'BUILDING BLOCK QUESTION - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 30, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'OS-A', 'OS', NULL, 'OVERLAPPING SHAPE - A', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 31, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'NQ-1', 'NQ', 1, 'NUMBER & QUANTITIES - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 30, 13, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'WC-1', 'WC', 1, 'WEIGHT COMPARISON - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 36, 14, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'QC-1', 'QC', 1, 'QUANTITY COMPARISON - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 40, 15, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'SKS-A', 'SKS', NULL, 'SAME KIND OF SHAPE - A', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 36, 16, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'DC-2', 'DC', 2, 'DOT CONNECTION - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 36, 17, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'CJ-2', 'CJ', 2, 'COMPARISON & JUDGMENT - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 38, 18, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'SP-2', 'SP', 2, 'SPACE & POSITION - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 30, 19, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'PM-2', 'PM', 2, 'POSITION MEMORIZING - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 36, 20, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'NBB-2', 'NBB', 2, 'NUMBER OF BUILDING BLOCKS - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 40, 21, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'BBQ-2', 'BBQ', 2, 'BUILDING BLOCK QUESTION - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 32, 22, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'OS-B', 'OS', NULL, 'OVERLAPPING SHAPE - B', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 35, 23, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'NQ-2', 'NQ', 2, 'NUMBER & QUANTITIES - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 30, 24, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'WC-2', 'WC', 2, 'WEIGHT COMPARISON - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 36, 25, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'QC-2', 'QC', 2, 'QUANTITY COMPARISON - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 36, 26, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'SKS-B', 'SKS', NULL, 'SAME KIND OF SHAPE - B', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 36, 27, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'DC-3', 'DC', 3, 'DOT CONNECTION - 3', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 36, 28, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'PM-3', 'PM', 3, 'POSITION MEMORIZING - 3', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 44, 29, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'NBB-3', 'NBB', 3, 'NUMBER OF BUILDING BLOCKS - 3', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 40, 30, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'BBQ-3', 'BBQ', 3, 'BUILDING BLOCK QUESTION - 3', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 32, 31, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'OS-C', 'OS', NULL, 'OVERLAPPING SHAPE - C', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 36, 32, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'NQ-3', 'NQ', 3, 'NUMBER & QUANTITIES - 3', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 31, 33, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'DC-4', 'DC', 4, 'DOT CONNECTION - 4', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, 36, 34, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'BILINGUAL'::book_language_enum, 'FB-5', 'FB', 5, 'FUN BOOK - 5', 'FUN_BOOK'::book_category_enum, FALSE, FALSE, 50, 35, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'REV', 'REV', NULL, 'Review', 'REVIEW'::book_category_enum, FALSE, TRUE, 68, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-01', 'BSC', 1, 'Basic 1', 'BASIC'::book_category_enum, FALSE, TRUE, 83, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-02', 'BSC', 2, 'Basic 2', 'BASIC'::book_category_enum, FALSE, TRUE, 83, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-03', 'BSC', 3, 'Basic 3', 'BASIC'::book_category_enum, FALSE, TRUE, 77, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-04', 'BSC', 4, 'Basic 4', 'BASIC'::book_category_enum, FALSE, TRUE, 75, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-05', 'BSC', 5, 'Basic 5', 'BASIC'::book_category_enum, FALSE, TRUE, 74, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-06', 'BSC', 6, 'Basic 6', 'BASIC'::book_category_enum, FALSE, TRUE, 82, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-01', 'STD', 1, 'Standard 1', 'STANDARD'::book_category_enum, FALSE, TRUE, 83, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-02', 'STD', 2, 'Standard 2', 'STANDARD'::book_category_enum, FALSE, TRUE, 79, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-03', 'STD', 3, 'Standard 3', 'STANDARD'::book_category_enum, FALSE, TRUE, 105, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-04', 'STD', 4, 'Standard 4', 'STANDARD'::book_category_enum, FALSE, TRUE, 107, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-05', 'STD', 5, 'Standard 5', 'STANDARD'::book_category_enum, FALSE, TRUE, 85, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-06', 'STD', 6, 'Standard 6', 'STANDARD'::book_category_enum, FALSE, TRUE, 87, 13, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-07', 'STD', 7, 'Standard 7', 'STANDARD'::book_category_enum, FALSE, TRUE, 78, 14, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-01', 'BSC', 1, 'Basic 1', 'BASIC'::book_category_enum, FALSE, TRUE, 75, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-02', 'BSC', 2, 'Basic 2', 'BASIC'::book_category_enum, FALSE, TRUE, 91, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-03', 'BSC', 3, 'Basic 3', 'BASIC'::book_category_enum, FALSE, TRUE, 104, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-04', 'BSC', 4, 'Basic 4', 'BASIC'::book_category_enum, FALSE, TRUE, 80, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-05', 'BSC', 5, 'Basic 5', 'BASIC'::book_category_enum, FALSE, TRUE, 75, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-06', 'BSC', 6, 'Basic 6', 'BASIC'::book_category_enum, FALSE, TRUE, 79, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-01', 'STD', 1, 'Standard 1', 'STANDARD'::book_category_enum, FALSE, TRUE, 90, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-02', 'STD', 2, 'Standard 2', 'STANDARD'::book_category_enum, FALSE, TRUE, 135, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-03', 'STD', 3, 'Standard 3', 'STANDARD'::book_category_enum, FALSE, TRUE, 145, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-04', 'STD', 4, 'Standard 4', 'STANDARD'::book_category_enum, FALSE, TRUE, 78, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-05', 'STD', 5, 'Standard 5', 'STANDARD'::book_category_enum, FALSE, TRUE, 101, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-06', 'STD', 6, 'Standard 6', 'STANDARD'::book_category_enum, FALSE, TRUE, 63, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-01', 'BSC', 1, 'Basic 1', 'BASIC'::book_category_enum, FALSE, TRUE, 68, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G9'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-02', 'BSC', 2, 'Basic 2', 'BASIC'::book_category_enum, FALSE, TRUE, 59, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G9'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-03', 'BSC', 3, 'Basic 3', 'BASIC'::book_category_enum, FALSE, TRUE, 70, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G9'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-04', 'BSC', 4, 'Basic 4', 'BASIC'::book_category_enum, FALSE, TRUE, 69, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G9'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-05', 'BSC', 5, 'Basic 5', 'BASIC'::book_category_enum, FALSE, TRUE, 88, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G9'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'BSC-06', 'BSC', 6, 'Basic 6', 'BASIC'::book_category_enum, FALSE, TRUE, 63, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G9'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-01A', 'STD', NULL, 'Standard 1A', 'STANDARD'::book_category_enum, FALSE, TRUE, 70, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G9'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-01B', 'STD', NULL, 'Standard 1B', 'STANDARD'::book_category_enum, FALSE, TRUE, 59, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G9'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-02', 'STD', 2, 'Standard 2', 'STANDARD'::book_category_enum, FALSE, TRUE, 94, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G9'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-03', 'STD', 3, 'Standard 3', 'STANDARD'::book_category_enum, FALSE, TRUE, 84, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G9'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-04A', 'STD', NULL, 'Standard 4A', 'STANDARD'::book_category_enum, FALSE, TRUE, 72, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G9'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-04B', 'STD', NULL, 'Standard 4B', 'STANDARD'::book_category_enum, FALSE, TRUE, 60, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G9'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-05', 'STD', 5, 'Standard 5', 'STANDARD'::book_category_enum, FALSE, TRUE, 96, 13, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G9'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'ID'::book_language_enum, 'STD-06', 'STD', 6, 'Standard 6', 'STANDARD'::book_category_enum, FALSE, TRUE, 124, 14, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G9'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'REV', 'REV', NULL, 'Review', 'REVIEW'::book_category_enum, FALSE, TRUE, 68, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'BSC-01', 'BSC', 1, 'Basic 1', 'BASIC'::book_category_enum, FALSE, TRUE, 83, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'BSC-02', 'BSC', 2, 'Basic 2', 'BASIC'::book_category_enum, FALSE, TRUE, 83, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'BSC-03', 'BSC', 3, 'Basic 3', 'BASIC'::book_category_enum, FALSE, TRUE, 76, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'BSC-04', 'BSC', 4, 'Basic 4', 'BASIC'::book_category_enum, FALSE, TRUE, 75, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'BSC-05', 'BSC', 5, 'Basic 5', 'BASIC'::book_category_enum, FALSE, TRUE, 74, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'BSC-06', 'BSC', 6, 'Basic 6', 'BASIC'::book_category_enum, FALSE, TRUE, 82, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'STD-01', 'STD', 1, 'Standard 1', 'STANDARD'::book_category_enum, FALSE, TRUE, 83, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'STD-02', 'STD', 2, 'Standard 2', 'STANDARD'::book_category_enum, FALSE, TRUE, 85, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'STD-03', 'STD', 3, 'Standard 3', 'STANDARD'::book_category_enum, FALSE, TRUE, 105, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'STD-04', 'STD', 4, 'Standard 4', 'STANDARD'::book_category_enum, FALSE, TRUE, 107, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'STD-05', 'STD', 5, 'Standard 5', 'STANDARD'::book_category_enum, FALSE, TRUE, 85, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'STD-06', 'STD', 6, 'Standard 6', 'STANDARD'::book_category_enum, FALSE, TRUE, 87, 13, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'STD-07', 'STD', 7, 'Standard 7', 'STANDARD'::book_category_enum, FALSE, TRUE, 78, 14, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'BSC-01', 'BSC', 1, 'Basic 1', 'BASIC'::book_category_enum, FALSE, TRUE, 75, 1, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'BSC-02', 'BSC', 2, 'Basic 2', 'BASIC'::book_category_enum, FALSE, TRUE, 91, 2, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'BSC-03', 'BSC', 3, 'Basic 3', 'BASIC'::book_category_enum, FALSE, TRUE, 104, 3, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'BSC-04', 'BSC', 4, 'Basic 4', 'BASIC'::book_category_enum, FALSE, TRUE, 80, 4, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'BSC-05', 'BSC', 5, 'Basic 5', 'BASIC'::book_category_enum, FALSE, TRUE, 75, 5, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'BSC-06', 'BSC', 6, 'Basic 6', 'BASIC'::book_category_enum, FALSE, TRUE, 79, 6, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'STD-01', 'STD', 1, 'Standard 1', 'STANDARD'::book_category_enum, FALSE, TRUE, 90, 7, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'STD-02', 'STD', 2, 'Standard 2', 'STANDARD'::book_category_enum, FALSE, TRUE, 135, 8, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'STD-03', 'STD', 3, 'Standard 3', 'STANDARD'::book_category_enum, FALSE, TRUE, 145, 9, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'STD-04', 'STD', 4, 'Standard 4', 'STANDARD'::book_category_enum, FALSE, TRUE, 78, 10, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'STD-05', 'STD', 5, 'Standard 5', 'STANDARD'::book_category_enum, FALSE, TRUE, 101, 11, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;
INSERT INTO books (curriculum_grade_id, book_language, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, notes, is_active)
SELECT g.id, 'EN'::book_language_enum, 'STD-06', 'STD', 6, 'Standard 6', 'STANDARD'::book_category_enum, FALSE, TRUE, 63, 12, NULL, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G8'
ON CONFLICT (curriculum_grade_id, book_language, book_code) DO UPDATE SET
  subject_prefix = EXCLUDED.subject_prefix,
  serial_number = EXCLUDED.serial_number,
  title = EXCLUDED.title,
  category = EXCLUDED.category,
  is_star_book = EXCLUDED.is_star_book,
  has_ehb_test = EXCLUDED.has_ehb_test,
  total_pages = EXCLUDED.total_pages,
  sequence_order = EXCLUDED.sequence_order,
  notes = EXCLUDED.notes,
  is_active = TRUE;

-- Replace topics cleanly for all canonical books (no orphan topics)
DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bilangan 0 - 10', 1, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Mencari Perbedaan Dalam Kelompok', 28, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Manakah yang Lebih Banyak?', 29, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Urutan Bilangan 1 - 5', 33, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Berapakah Jumlahnya <1>', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Berapakah Jumlahnya <2>', 5, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Tanda + <Berapakah Jumlahnya?>', 9, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Berapakah Kekurangannya?', 24, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Bilangan Berapakah yang Hilang?', 29, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Berapakah Sisanya <1>', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Berapakah Sisanya <2>', 6, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Tanda - <Berapakah Sisanya?>', 9, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Campuran', 32, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Berapakah Jumlahnya? – Menghitung', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Deret Bilangan <1> – Bilangan berapakah yang tidak ada?', 9, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Berapa Banyak & Bilangan Asli', 13, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Bilangan 2 Angka', 19, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Mengumpulkan Setiap 10', 26, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Penjumlahan (Penjumlahan Bersusun ke Bawah)', 1, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pengurangan (Pengurangan Bersusun ke Bawah)', 17, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Evaluasi Hasil Belajar', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-06';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Soal Cerita (Penjumlahan dan Pengurangan)', 1, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Menghitung Kelompok Gambar', 15, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Bilangan Sampai 10 <1>', 18, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Urutan', 23, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Ikatan Bilangan <1>', 25, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Soal Campuran', 33, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-06';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-07';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Penjumlahan <1>', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pengurangan <1>', 7, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Bilangan Sampai 20 <1>', 13, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Penjumlahan <2>', 19, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pengurangan <2>', 25, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Jumlahkan Seluruhnya', 31, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-07';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MSR-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Jam & Waktu <1>', 1, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Jam & Waktu <2>', 21, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Nama-nama Hari', 30, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Berat Benda – Mengenal Berat Benda', 32, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Berat Benda – Perbandingan Berat Benda', 34, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MSR-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MSR-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Manakah yang Lebih Panjang?', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Perbandingan Panjang', 11, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Mengukur Benda', 19, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pola', 23, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Manakah yang Lebih Besar? <1>', 27, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MSR-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'SHP-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Membandingkan Isi <1>', 1, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Bangun <1>', 10, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Menyusun Bangun <1>', 24, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Bangun <2>', 31, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'SHP-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-08';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bilangan Sampai 100 <1>', 1, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Hitungan Sampai 100', 17, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penjumlahan <3>', 24, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pengurangan <3>', 28, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Persamaan dengan Kotak Kosong', 31, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-08';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-09';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Ikatan Bilangan <2>', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penjumlahan <4>', 5, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pengurangan <4>', 9, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Bilangan Sampai 20 <2>', 12, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 33, 33, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-09';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-10';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bilangan Sampai 100 <2>', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Deret Bilangan <2>', 5, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penjumlahan <5>', 19, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pengurangan <5>', 25, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-10';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-11';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Perkalian – Kapan Perkalian Digunakan?', 1, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Evaluasi Hasil Belajar', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-11';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-12';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pembagian', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Perkalian dan Pembagian memiliki Hubungan yang erat', 11, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Evaluasi Hasil Belajar', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-12';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'SHP-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Menyusun Bangun <2>', 1, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'SHP-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-13';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Soal Cerita <1> – Jumlah & Selisih <1>', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Bacalah dengan Hati-hati', 9, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Soal Campuran', 16, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Cerita <2>', 22, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Jumlah dan Selisih <2>', 27, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-13';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-14';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Latihan <1>', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Latihan <2>', 11, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Latihan <3>', 20, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Latihan <4>', 28, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-14';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-15';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Latihan <1>', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Latihan <2>', 9, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Soal Campuran', 18, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Evaluasi Hasil Belajar', 32, 32, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-15';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-16';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bilangan Besar', 1, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Bilangan Lebih Besar dari 1.000', 15, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Perbandingan Ukuran', 26, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-16';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-17';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Penjumlahan (Sampai 2 Angka) – Penjumlahan Tanpa Menyimpan', 1, 3, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penjumlahan (Sampai 2 Angka) – Penjumlahan dengan Satu Kali Menyimpan', 4, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pengurangan (Sampai 2 Angka) – Pengurangan Tanpa Meminjam', 10, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pengurangan (Sampai 2 Angka) – Pengurangan dengan Satu Kali Meminjam', 13, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Penjumlahan dan Pengurangan – Penjumlahan Cara Bersusun Panjang', 21, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Penjumlahan dan Pengurangan – Pengurangan Cara Bersusun Panjang', 22, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Penjumlahan dan Pengurangan – Soal Cerita', 30, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-17';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-18';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Penjumlahan (Sampai 3 Angka) – Penjumlahan Tanpa Menyimpan', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penjumlahan (Sampai 3 Angka) – Penjumlahan dengan Satu Kali Teknik Menyimpan', 6, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penjumlahan (Sampai 3 Angka) – Penjumlahan dengan Dua Kali Teknik Menyimpan', 9, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pengurangan (Sampai 3 Angka) – Pengurangan Tanpa Meminjam', 18, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pengurangan (Sampai 3 Angka) – Pengurangan dengan Satu Kali Teknik Meminjam', 21, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Pengurangan (Sampai 3 Angka) – Pengurangan dengan Dua Kali Teknik Meminjam', 27, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-18';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-19';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Penjumlahan dan Pengurangan 3 Bilangan', 1, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Soal Cerita – Penjumlahan dan Pengurangan', 14, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-19';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-20';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Menghitung Menggunakan Tanda Kurung – Menyederhanakan Hitungan', 1, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penjumlahan dan Pengurangan Cara Bersusun', 22, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pengulangan', 29, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Evaluasi Hasil Belajar', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-20';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-21';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Berpikir dengan Diagram - 1 – Bagaimana Cara Berpikirnya', 1, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Berpikir dengan Diagram - 2', 13, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Soal Campuran', 19, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Berpikir dengan Diagram - 3', 30, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-21';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'TIM-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pengulangan - Membaca Jam', 1, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Mengenal Nama Hari dalam Kalender', 23, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Mengenal Nama Bulan dalam Kalender', 28, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Evaluasi Hasil Belajar', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'TIM-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'LNG-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Mengukur Panjang', 1, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penjumlahan Ukuran Panjang', 8, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pengurangan Ukuran Panjang', 10, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pengukuran Panjang', 18, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Penjumlahan dan Pengurangan Panjang', 24, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Soal Cerita', 28, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'LNG-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WGT-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Berat – Manakah yang Lebih Berat?', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Membandingkan berat dengan timbangan', 6, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Soal Cerita', 18, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WGT-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-22';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Perkalian <1>', 1, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Perkalian – Sifat pada Perkalian', 21, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Perkalian – Mengalikan dengan Bilangan 1', 24, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Perkalian – Pasangan Bilangan Satu Angka yang Hasil Kalinya Diketahui', 25, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Perkalian – Perkalian dengan Garis Bilangan', 26, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Perkalian <2>', 28, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Perkalian – Tabel Perkalian 2 & 5', 30, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-22';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-23';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Tabel Perkalian 3 & 4', 1, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Tabel Perkalian 6 & 7', 10, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Tabel Perkalian 8, 9 & 1', 14, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Ringkasan Perkalian', 16, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-23';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-24';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pembagian', 1, 1, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pengurangan Berulang', 2, 2, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Membagi dengan Bilangan 1', 3, 3, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Menentukan Pasangan Bilangan yang Hasil Baginya Diketahui', 4, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pembagian dengan Garis Bilangan', 6, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Perkalian dan Pembagian memiliki Hubungan yang Erat', 15, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Pengerjaan Hitung Campuran', 28, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Soal Cerita', 34, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Evaluasi Hasil Belajar', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-24';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'SHP-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Segitiga dan Segiempat', 1, 2, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Sisi dan Titik Sudut', 3, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Persegi panjang dan Persegi', 9, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Persegi panjang', 11, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Persegi', 15, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Segitiga Siku-siku', 17, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Soal Campuran', 19, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'SHP-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MNY-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Mengenal Mata Uang Rupiah', 1, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Soal Cerita', 27, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Evaluasi Hasil Belajar', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MNY-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'FRC-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Membagi Menjadi Bagian yang sama', 1, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pembilang dan Penyebut', 30, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'FRC-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-25';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-25';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'GRP-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Mengatur dan Menyusun Data', 1, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'GRP-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-26';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bilangan Sampai 10.000', 1, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penjumlahan (sampai 4 angka)', 19, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pengurangan (sampai 4 angka)', 23, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Perkalian dan Pembagian dengan Puluhan dan Ratusan', 30, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-26';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-27';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Soal Cerita – Penjumlahan dan Pengurangan – Tingkat Mudah', 1, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Tingkat Menengah', 12, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Soal Cerita – Berpikir Menggunakan Diagram -4', 17, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-27';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-28';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Perkalian – Perkalian dari Puluhan dan Ratusan', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Perkalian – Bilangan 2 Angka x Bilangan 1 Angka', 5, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Perkalian – Bilangan 3 Angka x Bilangan 1 Angka', 18, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Cerita – Perkalian', 25, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 36, 38, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-28';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-29';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pembagian – Bersisa', 1, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pembagian – Bersisa', 19, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pembagian – Pembagian Puluhan / Ratusan', 30, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-29';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-30';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pembagian – Membagi Bilangan 2 Angka', 1, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pembagian – Membagi Bilangan 2 Angka dengan Sisa', 8, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pembagian – Membagi Bilangan 3 Angka dengan Sisa', 19, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Cerita – Pembagian', 29, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-30';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-31';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Penjumlahan', 1, 3, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pengurangan', 4, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Perkalian', 7, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pembagian', 9, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Hitung Campuran', 14, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Soal Cerita', 31, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-31';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MNY-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pengulangan', 1, 2, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Uang Logam dan Uang Kertas', 3, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penjumlahan dan Pengurangan', 6, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Cerita', 23, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MNY-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'TIM-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Waktu dan Rentang Waktu', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Mengubah Satuan', 6, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penjumlahan Menit dan Detik', 13, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pengurangan Menit dan Detik', 15, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Penjumlahan Jam dan Menit', 17, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Pengurangan Jam dan Menit', 19, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Soal Cerita', 21, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Mengubah Satuan <Tahun & Bulan → Bulan>', 24, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, '<Bulan → Tahun dan Bulan>', 26, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 10, '<Hari → Minggu & Hari>', 28, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 11, '<Minggu & Hari → Hari>', 30, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 12, 'Soal Cerita (Hitungan Kalender)', 32, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 13, 'Soal Tantangan', 34, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 14, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'TIM-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'LNG-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pengukuran cm, m', 1, 2, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penjumlahan', 3, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pengurangan', 5, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pengukuran – m ke km, km ke m', 10, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Penjumlahan km, m', 17, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Pengurangan', 21, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Pengukuran Panjang – Mengganti Satuan Panjang km ke mm', 27, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Evaluasi Hasil Belajar', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'LNG-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WGT-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Perbandingan Berat', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pengukuran Berat', 7, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pengubahan Satuan – g ke kg, kg ke g', 12, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Penjumlahan', 19, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pengurangan', 22, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Soal Cerita', 26, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WGT-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CAP-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Volume Air (ℓ)', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Volume Air (mℓ)', 5, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Soal Campuran', 13, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Volume Air (ℓ, mℓ)', 17, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Mengubah Satuan', 20, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Penjumlahan', 24, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Pengurangan', 26, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Soal Cerita', 31, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CAP-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'FRC-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pengulangan Pecahan – Pengenalan Pecahan', 1, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pecahan pada Garis Bilangan', 8, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Membandingkan Bilangan Pecahan <1> – Penyebut Sama', 10, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Membandingkan Bilangan Pecahan <2> – Penyebut Berbeda -1', 17, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pecahan dengan Nilai Sama – Pecahan dengan Nilai Sama -1', 21, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Membandingkan Bilangan Pecahan <2> – Penyebut Berbeda -2', 24, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Pecahan dengan Nilai Sama – Pecahan dengan Nilai sama -2', 27, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Soal Cerita', 36, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Evaluasi Hasil Belajar', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'FRC-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'AGL-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Sudut', 1, 1, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Jenis Sudut, Nama Sudut, dan Titik Sudut', 2, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Mengurutkan Sudut', 13, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Titik Sudut pada Bangun Datar', 18, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Besar Sudut Jam', 26, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Mengurutkan Besar Sudut Jam', 29, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Putaran Sudut', 35, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'AGL-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'ARA-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Luas', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Menghitung Luas', 6, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Persegi dan Persegi Panjang', 14, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Keliling', 15, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Soal Tantangan', 32, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 33, 33, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'ARA-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-32';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Soal Cerita – Berpikir dengan diagram -5', 1, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-32';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-33';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Berpikir dengan Diagram-6 – Matematika Jumlah dan Selisih', 1, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Sharing Maths', 17, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Soal Campuran', 27, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Erasing Maths', 30, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Soal Campuran', 33, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Soal Istimewa', 34, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-33';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'GRP-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Grafik', 1, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Tabel & Grafik', 16, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Tabel & Diagram', 19, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'GRP-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-34';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bilangan dan Lambangnya', 1, 3, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Nilai Tempat', 4, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penjumlahan dan Pengurangan', 8, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Perkalian dan Pembagian', 14, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Hitung Campuran', 20, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Soal Cerita', 26, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Operasi Hitung', 31, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-34';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MNY-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pengulangan', 1, 3, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Perkalian', 4, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pembagian', 9, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Cerita', 14, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MNY-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'HCF-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Ciri - Ciri Bilangan', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Faktorisasi', 5, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Faktor', 12, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Mencari Faktor Prima', 20, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Faktor Persekutuan, Faktor Persekutuan Terbesar', 23, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Soal Campuran', 31, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'HCF-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'LCM-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Kelipatan', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Kelipatan Persekutuan, Kelipatan Persekutuan Terkecil', 5, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Cara Mendapatkan Kelipatan Utama 2, 3, 4, 5, 6 dan 7', 21, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Cara Mendapatkan Kelipatan Utama 8, 9, 10, 11 dan 25', 22, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Soal Cerita', 24, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'LCM-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'AGE-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Penjumlahan dan Pengurangan', 1, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Soal Cerita <1>', 8, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Perkalian dan Pembagian', 17, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Cerita <2>', 24, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Soal Campuran', 32, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'AGE-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'S&D-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran <1>', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran <2>', 7, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran <3>', 17, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Campuran', 26, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'S&D-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'AGL-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pengukuran – “Pengukuran Sudut”', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Garis Tegak Lurus', 7, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Garis Sejajar dan Sudut', 11, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Garis Sejajar', 12, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Sudut', 18, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Segitiga dan Segiempat', 28, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Sudut pada Bangun Datar', 29, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Hitung Sudut Jam', 32, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'AGL-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'UCV-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Panjang', 1, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Berat', 13, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Soal Cerita <1>', 20, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Volume', 25, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Soal Cerita <2>', 33, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'UCV-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'TIM-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pengubahan Satuan Waktu', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penjumlahan dan Pengurangan Satuan Waktu', 9, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pengurangan Waktu', 13, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Campuran <1>', 17, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Penjumlahan dan Lamanya Waktu', 18, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Perkalian dan Pembagian Waktu', 22, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Soal Campuran <2>', 26, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Soal Cerita', 30, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'TIM-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'SHR-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran <1>', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran <2>', 11, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran <3>', 22, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Evaluasi Hasil Belajar', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'SHR-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-35';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bilangan Bulat <1>', 1, 3, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Kebalikan dan Lawan Bilangan Bulat', 4, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Garis Bilangan', 14, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Penjumlahan Bilangan Bulat dengan Menggunakan Garis Bilangan', 17, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pengurangan Bilangan Bulat dengan Menggunakan Garis Bilangan', 23, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Hitungan Campuran', 27, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Soal Cerita', 29, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Bilangan Romawi', 33, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-35';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'FRC-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Penjumlahan dan Pengurangan (Penyebut Sama)', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Soal Cerita <1>', 5, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penjumlahan dan Pengurangan (Penyebut Tidak Sama)', 8, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Cerita <2>', 13, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pecahan Biasa dan Pecahan Campuran', 15, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Pecahan dikalikan Bilangan Bulat', 19, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Soal Cerita <3>', 23, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Evaluasi Hasil Belajar', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'FRC-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'DEC-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pengenalan Bilangan Desimal', 1, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penjumlahan Bilangan Desimal', 8, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pengurangan Bilangan Desimal', 12, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Campuran', 16, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Perkalian Bilangan Desimal', 18, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Perkalian Bilangan Desimal dengan Bilangan Dua Angka', 22, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Pembagian Bilangan Desimal', 25, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Soal Cerita', 31, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'DEC-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'ARA-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Luas Persegi Panjang dan Persegi', 1, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Luas Segitiga dan Jajar Genjang', 17, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Keliling Segitiga dan Jajar Genjang', 32, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'ARA-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CAP-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bangun Ruang', 1, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Jaring-jaring Balok', 19, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Jaring-jaring Kubus', 20, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Kesimetrisan dan Pencerminan', 27, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CAP-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLD-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran <1>', 1, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran <2>', 8, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran <3>', 16, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Campuran', 23, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pengulangan', 28, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 31, 31, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLD-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLD-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran <1>', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran <2>', 11, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Soal Campuran', 21, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Evaluasi Hasil Belajar', 31, 31, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLD-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'S&D-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran <1>', 1, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran <2>', 10, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran <3>', 19, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Campuran', 28, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 33, 33, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'S&D-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'SHR-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pengulangan', 16, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Soal Campuran', 23, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Evaluasi Hasil Belajar', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'SHR-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-36';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bilangan Bulat – Operasi Hitung', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Hitung Campuran <1>', 5, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Soal Cerita <1>', 10, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Bilangan Bulat – Positif dan Negatif', 11, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Penjumlahan Bilangan Bulat Positif dan Negatif', 14, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Pengurangan Bilangan Bulat Positif dan Negatif', 18, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Perkalian Bilangan Bulat Positif dan Negatif', 22, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Pembagian Bilangan Bulat Positif dan Negatif', 24, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Hitung Campuran <2>', 26, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 10, 'Soal Cerita <2>', 33, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 11, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-36';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-37';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bilangan Kuadrat / Pemangkatan', 1, 2, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Bilangan Kuadrat / Pemangkatan – Cara Mencari Bilangan Kuadrat', 3, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Mencari Bilangan Kuadrat dari Bilangan yang Satuannya Lima', 6, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Penjumlahan Bilangan Kuadrat', 8, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Selisih Bilangan Kuadrat', 9, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Mencari Bilangan Kuadrat yang Selisih Bilangannya 1', 10, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Bilangan Berpangkat atau Bilangan Kuadrat?', 11, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Bilangan Berpangkat atau Bilangan Kuadrat?', 15, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Penjumlahan Bilangan Ganjil', 18, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 10, 'Penjumlahan Bilangan Genap', 20, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 11, 'Penjumlahan Bilangan Ganjil dan Genap', 22, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 12, 'Penarikan Akar Pangkat Dua', 24, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 13, 'Penarikan Akar Desimal', 27, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 14, 'Akar Kira-kira', 28, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 15, 'Mencari n Menggunakan Pohon Faktor', 31, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 16, 'Soal Campuran', 33, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 17, 'Evaluasi Hasil Belajar', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-37';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'AGL-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Sudut', 1, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Sudut Segibanyak', 17, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'AGL-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'SPD-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Waktu', 1, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Kecepatan', 12, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Soal Cerita', 17, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Campuran', 28, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Kecepatan Rata-rata', 31, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Pengulangan', 34, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'SPD-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'SHR-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'SHARING MATHS-03', 1, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Evaluasi Hasil Belajar', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'SHR-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'ARA-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bangun Datar - Trapesium', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Bangun Datar - Layang-layang', 6, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Bangun Datar - Belah Ketupat', 11, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Bangun Datar - Lingkaran', 16, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Bangun Datar – Gabungan Bangun Datar', 23, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'ARA-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CAP-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bagaimana Mencari Volume <1>', 1, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Bangun Ruang – Volume', 15, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Bagaimana Mencari Volume <2>', 22, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Bagaimana Mencari Volume Kubus/Balok <3>', 30, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CAP-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'FRC-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bilangan Pecahan Campuran – Penjumlahan dan Pengurangan', 1, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Bilangan Pecahan : Bilangan Bulat', 19, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Soal Cerita', 23, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pecahan x Pecahan', 26, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Soal Cerita', 31, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Mengubah Bilangan Desimal Menjadi Bilangan Pecahan', 33, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Penjumlahan dan Pengurangan Bilangan Pecahan dan Desimal', 35, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'FRC-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'PER-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Berapa Kali dan Persen', 1, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Soal Cerita', 14, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Jumlah mula-mula', 26, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Campuran', 31, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'PER-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CRP-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran <1>', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran <2>', 11, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran <3>', 16, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pelajaran <4>', 23, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Soal Campuran', 30, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CRP-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CRP-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran <1>', 1, 2, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran <2>', 3, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran <3>', 11, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pelajaran <4>', 17, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pelajaran <5>', 21, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Soal Campuran', 27, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 31, 31, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CRP-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'RTE-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Berapa Kali', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Mencari Hasil dari Bilangan yang diperbandingkan', 7, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Mencari Berapa Kali', 15, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Mencari Jumlah Mula-mula', 24, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Soal Campuran', 33, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'RTE-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'RTO-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bagaimana Menunjukkan Ukuran Relatif', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Persamaan Perbandingan – Menyederhanakan Perbandingan', 6, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Persamaan Perbandingan', 16, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Cerita', 19, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'RTO-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CAP-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pencerminan', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Simetri Lipat dan Simetri Putar', 6, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Jaring-jaring Prisma dan Tabung', 22, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Limas dan Kerucut', 27, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Jaring-jaring Limas Segitiga dan Kerucut', 30, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CAP-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'AVE-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran 1', 1, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran 2', 10, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran 3', 17, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pelajaran 4 – Soal Campuran', 25, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'AVE-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'S&D-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran <1> – Pengulangan', 1, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran <2>', 17, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran <3>', 25, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Campuran', 32, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'S&D-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'S&D-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran <1>', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran <2>', 7, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran <3>', 14, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Campuran', 28, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 32, 32, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'S&D-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'SHR-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Soal Campuran', 32, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Evaluasi Hasil Belajar', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'SHR-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLD-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pengulangan', 1, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pengulangan', 29, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLD-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLD-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran <1>', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran <2>', 9, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran <3>', 19, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Campuran', 29, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLD-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLT-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran <1>', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran <2>', 6, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran <3>', 11, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pelajaran <4>', 17, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pelajaran <5>', 23, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 31, 31, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLT-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLT-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran <1>', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran <2>', 5, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran <3>', 10, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pelajaran <4>', 15, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Soal Campuran', 23, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Pengulangan', 27, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 33, 33, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLT-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-38';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bilangan dan Lambangnya – Mengenal Bilangan 1.000.001 atau lebih', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Nilai Angka Bilangan', 7, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Soal Cerita', 11, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Campuran', 12, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pemangkatan Tiga', 16, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Penjumlahan Bilangan Pangkat Tiga', 20, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Pengurangan Bilangan Pangkat Tiga', 23, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Perkalian Bilangan Pangkat Tiga', 24, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Pembagian Bilangan Pangkat Tiga', 25, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 10, 'Hitung Campuran Bilangan Pangkat Tiga', 26, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 11, 'Penarikan Akar Pangkat Tiga', 28, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 12, 'Penjumlahan Bilangan Akar Pangkat Tiga', 30, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 13, 'Pengurangan Bilangan Akar Pangkat Tiga', 31, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 14, 'Perkalian Bilangan Akar Pangkat Tiga', 32, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 15, 'Pembagian Bilangan Akar Pangkat Tiga', 33, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 16, 'Hitung Campuran Bilangan Akar Pangkat Tiga', 34, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 17, 'Soal Cerita', 35, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 18, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'WHN-38';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'HCF-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Faktor Persekutuan, Faktor Persekutuan Terbesar', 1, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Soal Cerita', 13, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'HCF-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'LCM-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Soal Cerita', 1, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pengulangan (Faktor dan Kelipatan)', 34, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'LCM-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'UCV-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Mengubah Satuan Ukuran - <1> Waktu', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Mengubah Satuan Ukuran - <2> Sudut', 7, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Mengubah Satuan Ukuran - <3> Jarak', 11, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Mengubah Satuan Ukuran - <4> Volume', 21, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Mengubah Satuan Ukuran - <5> Suhu', 24, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Mengubah Satuan Ukuran - <6> Skala', 29, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'UCV-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CAP-06';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bangun Ruang - Volume', 1, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Jaring-jaring dan Volume', 35, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CAP-06';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'ARA-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bangun Datar - Persegi Panjang', 1, 2, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Bangun Datar - Persegi', 3, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Bangun Datar - Segitiga', 8, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Bangun Datar - Trapesium', 10, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Bangun Datar - Layang-layang', 12, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Bangun Datar - Jajar Genjang', 14, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Bangun Datar - Belah Ketupat', 16, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Bangun Datar - Lingkaran', 18, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Gabungan Bangun Datar', 20, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 10, 'Bangun Datar – Segienam Beraturan dan Segilima Beraturan', 27, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 11, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'ARA-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'GRP-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Tabel dan Grafik', 1, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Diagram Garis', 10, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Diagram Lingkaran', 15, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Mean, Median, dan Modus', 20, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Koordinat', 26, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'GRP-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'FRC-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pecahan x Pecahan x Pecahan', 1, 3, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Soal Cerita', 4, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pecahan : Pecahan', 5, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pecahan x : Pecahan x : Pecahan', 14, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Soal Cerita – <1> Mencari "Berapa Kali"', 19, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Soal Cerita – <2> Mencari "Jumlah Mula-mula"', 25, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'FRC-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'FRC-06';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Soal Cerita – <1> Mencari "Jumlah Mula-mula"', 1, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Soal Cerita – <2> Mencari "Jumlah yang diperbandingkan"', 20, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Soal Campuran', 26, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'FRC-06';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'PER-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Persentase ( % )', 1, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Soal Cerita Menggunakan Persentase -1', 8, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Soal Cerita Menggunakan Persentase -2', 15, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Soal Cerita Menggunakan Persentase -3', 19, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Soal Campuran', 24, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Kadar', 27, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'PER-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CRP-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran 1', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran 2', 7, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran 3', 12, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pelajaran 4', 17, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Soal Campuran', 22, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Pelajaran 5', 23, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Pelajaran 6', 27, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Pelajaran 7', 31, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CRP-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CRP-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran 1', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Soal Cerita', 5, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran 2', 10, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pelajaran 3', 16, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pelajaran 4', 21, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Pelajaran 5', 28, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'CRP-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'RTO-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Membuat Perbandingan', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Nilai Perbandingan', 6, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Menyelesaikan Persamaan Perbandingan', 11, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Menyederhanakan', 14, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Merubah Perbandingan dengan Satuan Ukuran Berbeda Menjadi Perbandingan dengan Satuan Ukuran yang Sama', 18, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Penyebaran dengan Perbandingan', 21, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Soal Cerita Menggunakan Perbandingan -1', 29, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Soal Cerita Menggunakan Perbandingan -2', 33, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'RTO-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'TRV-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran 1', 1, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran 2', 12, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran 3', 25, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pelajaran 4', 32, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'TRV-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'C&R-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran 1', 1, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran 2', 20, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran 3', 26, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pelajaran 4', 30, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'C&R-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'O&L-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran 1', 1, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran 2', 12, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran 3', 16, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pelajaran 4', 21, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pelajaran 5 – Soal Campuran', 26, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 32, 32, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'O&L-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLD-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran 1 – Pengulangan', 1, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran 2', 13, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran 3', 19, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pelajaran 4', 25, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pelajaran 5', 31, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLD-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLT-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran 1 – Pengulangan', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran 2', 9, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran 3', 14, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pelajaran 4', 21, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pelajaran 5', 25, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Pelajaran 6 – Pengulangan', 31, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLT-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLT-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran 1', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran 2', 6, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran 3', 11, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pelajaran 4', 16, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pelajaran 5', 21, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Pelajaran 6 – Pengulangan', 26, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 32, 32, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLT-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLT-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pelajaran 1', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pelajaran 2', 6, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pelajaran 3', 11, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pelajaran 4', 16, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pelajaran 5', 21, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Pelajaran 6 – Soal Campuran', 26, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 32, 32, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'MLT-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Numbers to 10', 1, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Looking for different set', 28, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Which are more?', 29, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Numbers from 1 to 5', 33, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'How many in all? <1>', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'How many in all? <2>', 5, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Symbol + <How many in all?>', 9, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'How much are short?', 24, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'What is the missing number?', 29, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'How many are left? <1>', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'How many are left? <2>', 6, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Symbol - <How many are left?>', 9, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'How many? Counting', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Ordering Numbers <1> – What numbers are missing?', 9, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'How many & Ordinal Numbers', 13, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, '2 digit - numbers', 19, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Gathering 10 each', 26, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Addition – Addition in the vertical form', 1, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Subtraction – Subtraction in the vertical form', 17, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Achievement Test', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-06';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Word Problems [Addition & Subtraction]', 1, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Set and Number', 15, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Numbers to 10 <1>', 18, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Ordinal Numbers', 23, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Number Bonds <1>', 25, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'All-Round Problems', 33, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-06';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-07';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Addition <1>', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Subtraction <1>', 7, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Numbers To 20 <1>', 13, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Addition <2>', 19, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Subtraction <2>', 25, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Add Them Altogether', 31, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-07';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MSR-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Which is longer? <1>', 1, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Comparing Mass', 15, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Measuring Mass', 17, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pattern', 25, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Which is larger? <1>', 28, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MSR-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MSR-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Clock & Time <1>', 1, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Clock & Time <2>', 20, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'All-round Problems', 27, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Comparing Quantity – How many cups are needed?', 30, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MSR-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'SHP-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Shapes <1>', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Making Shapes <1>', 11, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Shapes <2>', 26, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pattern', 31, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'SHP-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-08';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Numbers to 100 <1>', 1, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Calculations for Numbers Up to 100', 17, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Addition <3>', 24, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Subtraction <3>', 28, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Formula with Boxes / Blanks', 31, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-08';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-09';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Number Bonds <2>', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Addition <4>', 5, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Subtraction <4>', 9, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Numbers to 20 <2>', 12, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 33, 33, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-09';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-10';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Numbers to 100 <2>', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Ordering Numbers <2>', 5, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Addition <5>', 19, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Subtraction <5>', 25, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-10';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-11';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Multiplication – When is multiplication used?', 1, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Achievement Test', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-11';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-12';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Division', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Multiplication and Division Are Closely Related', 11, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Achievement Test', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-12';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'SHP-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Making Shapes <2>', 1, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'SHP-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-13';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Difficult Word Problems <1> – Sum & Difference Maths <1>', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Read Carefully', 9, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'All-round Problems', 16, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Difficult Word Problems <2>', 22, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Sum & Difference Maths <2>', 27, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-13';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-14';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Practice <1>', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Practice <2>', 11, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Practice <3>', 20, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Practice <4>', 28, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-14';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-15';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Practice <1>', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Practice <2>', 9, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'All-round Problems', 18, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Achievement Test', 32, 32, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G1' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-15';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-16';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Big Numbers', 1, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Comparison of numbers', 12, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Numbers greater than 1000', 19, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-16';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-17';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Addition (Up to 2 digits) – Addition without re-naming', 1, 2, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Addition (Up to 2 digits) – Addition with re-naming once', 3, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Subtraction (Up to 2 digits) – Subtraction without re-naming', 10, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Subtraction (Up to 2 digits) – Subtraction with re-naming once', 13, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Word Problems', 28, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-17';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-18';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Addition (Up to 3 digits) – Addition without re-naming', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Addition (Up to 3 digits) – Addition with re-naming once', 6, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Addition (Up to 3 digits) – Addition with re-naming twice', 9, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Subtraction (Up to 3 digits) – Subtraction without re-naming', 18, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Subtraction (Up to 3 digits) – Subtraction with re-naming once', 21, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Subtraction (Up to 3 digits) – Subtraction with re-naming twice', 27, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-18';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-19';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Addition and Subtraction of 3 Numbers', 1, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Word Problems – Addition & Subtraction', 14, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-19';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-20';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Calculation using Brackets – Simplify the Calculations', 1, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Review', 23, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-20';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-21';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Thinking with diagrams -1 – How to think about the questions', 1, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Thinking with diagrams -2', 16, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'All-round Problems', 23, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Thinking with diagrams -3 – The order', 30, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-21';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-22';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Multiplication <1>', 1, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Multiplication <2>', 23, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, '2 & 5 Multiplication Tables', 27, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-22';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-23';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, '3 & 4 Multiplication Tables', 1, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, '6 & 7 Multiplication Tables', 10, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, '8 & 9 & 1 Multiplication Tables', 14, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Summary of Multiplication', 16, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-23';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-24';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Division', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Multiplication and Division are closely related', 11, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-24';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'LNG-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Measurement of Length <1>', 1, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Addition of Lengths', 8, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Subtraction of Lengths', 10, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Measurement of Length <2>', 18, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Addition & Subtraction of Length', 24, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Word Problems', 28, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'LNG-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WGT-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Comparison of Weights', 1, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Word Problems', 12, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WGT-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MNY-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Notes and Coins', 1, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MNY-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'FRC-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Divide one whole into equal parts', 1, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Compare the fractions <1>', 19, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Compare the fractions <2>', 29, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Addition and Subtraction', 34, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'FRC-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'TIM-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review', 13, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Time & Duration', 16, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'TIM-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'GRP-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Record and Arrangement of Data', 1, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'GRP-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'SHP-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Triangles and Quadrilaterals', 1, 2, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Sides and Vertices', 3, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Rectangles and Squares', 9, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Rectangles', 11, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Squares', 15, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Right - Angled Triangles', 17, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'All - round Problems', 19, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'SHP-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-25';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Creative Thinking Maths', 1, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Word Problems', 23, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G2' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-25';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-26';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Numbers to 10000', 1, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Addition (Up to 4 Digits)', 19, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Subtraction (Up to 4 Digits)', 23, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Multiplication and Division by tens and hundreds', 30, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-26';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-27';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Word Problems – Addition and Subtraction – Easy Level', 1, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Intermediate Level', 12, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Word Problems – Thinking with diagrams -4', 17, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-27';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-28';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Multiplication – Multiplication of tens and hundreds', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Multiplication – 2 Digits Number x 1 Digit Number', 5, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Multiplication – 3 Digits Number x 1 Digit Number', 18, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Word Problems – Multiplication', 25, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-28';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-29';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Division – With remainders', 1, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Division – Divide tens / hundreds', 30, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-29';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-30';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Division – Divide 2 digit numbers', 1, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Division – Division sums of 2 digit numbers with remainders', 8, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Division – Division sums of 3 digit numbers with remainders', 19, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Word Problems – Division', 29, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-30';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-31';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review', 1, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Addition', 15, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Subtraction', 18, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Multiplication', 21, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Division', 23, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Word Problems', 28, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-31';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MNY-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review', 1, 3, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Addition and Subtraction', 4, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Word Problems', 28, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MNY-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'LNG-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Unit Conversion cm, m', 1, 3, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Addition', 4, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Subtraction', 7, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Unit Conversion m → km, km → m', 15, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Addition km, m', 23, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Subtraction km, m', 27, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'LNG-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WGT-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Comparison of Weights', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Measurement of Weights', 7, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Unit Conversion g → kg, kg → g', 12, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Addition', 19, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Subtraction', 22, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Word Problems', 26, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WGT-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CAP-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Volume of Water (ℓ)', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Volume of Water (mℓ)', 5, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'All-round Problems', 13, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Volume of Water (ℓ, mℓ)', 17, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Conversion of Units', 20, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Addition', 24, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Subtraction', 26, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Word Problems', 31, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CAP-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'GRP-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Graphs', 1, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Tables & Graphs', 16, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Tables & Charts', 19, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'GRP-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'FRC-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Compare the Fractions <1> – Common denominators', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Compare the Fractions <2> – Different denominators -1', 11, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Fractions with the same value – Fractions with the same value -1', 15, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Compare the Fractions <3> – Different denominators -2', 19, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Fractions with the same value -2', 25, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Addition and Subtraction', 32, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 37, 37, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'FRC-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'TIM-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Unit Conversion', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Addition of minutes and seconds', 7, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Subtraction of minutes and seconds', 9, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Addition of hours and minutes', 11, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Subtraction of hours and minutes', 13, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Word Problems - Time & Duration', 15, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Unit Conversion <Years & Months → Months>', 23, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, '<Months → Years & Months>', 25, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, '<Days → Weeks & Days>', 27, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 10, '<Weeks & Days → Days>', 29, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 11, 'Word Problems - Calendar Maths', 31, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 12, 'Challenging Problems', 33, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 13, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'TIM-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'AGL-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Angles', 1, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Arrange the Angles', 12, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Vertices', 18, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Parallel and Perpendicular Lines', 27, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Parallel Lines', 30, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'AGL-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'ARA-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Area', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Find the area', 6, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Perimeter of a square or rectangle', 14, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Challenging Problem', 32, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 33, 33, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'ARA-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-32';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Word Problems – Thinking with diagrams -5', 1, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-32';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-33';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Thinking with Diagrams - 6 – Sum & Difference Maths', 1, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Sharing maths', 17, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'All-round Problems', 27, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Erasing Maths', 30, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'All-round Problems', 33, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Challenging Problem', 34, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G3' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-33';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-34';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Numbers to 100000', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'In 27458', 6, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Addition & Subtraction', 11, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Multiplication and Division', 17, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Word Problems', 28, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-34';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MNY-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1> Review', 1, 3, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2> Multiplication', 4, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3> Division', 9, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4> Word Problems', 16, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MNY-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'GRP-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Tables & Graphs', 1, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Line Diagram', 28, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'GRP-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'HCF-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1> The Properties of Number', 1, 2, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2> Factorization', 3, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3> Factor', 12, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4> All-round Problems', 21, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5> Common Factor', 24, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Lesson <6> Highest Common Factor', 32, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'HCF-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'LCM-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1> Multiples', 1, 2, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2> Common Multiples, Lowest Common Multiples', 3, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 9, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4>', 17, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5> Word Problems', 21, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Lesson <6>', 30, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'LCM-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'S&D-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 7, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 17, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4> All-round Problems', 29, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'S&D-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'AGE-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1> Addition & Subtraction', 1, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2> Word Problems', 8, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3> Multiplication & Division', 17, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4> Word Problems', 24, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5> All-round Problems', 31, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 33, 33, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'AGE-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'SHR-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 11, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 22, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Achievement Test', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'SHR-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'FRC-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1> Addition & Subtraction', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2> Word Problems', 7, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3> Addition & Subtraction (Different denominators)', 10, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4>', 13, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5> Word Problems', 15, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Lesson <6> Fraction x Whole Number', 17, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Lesson <7>', 20, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Lesson <8> Word Problems', 23, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Achievement Test', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'FRC-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'AGL-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Angles', 1, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Point Compass', 16, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Parallel and Perpendicular Lines – Perpendicular Lines', 17, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Parallel and Perpendicular Lines – Parallel Lines', 21, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Angle''s Magnitude', 27, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Angle Rotation', 35, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'AGL-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'UCV-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1> Length (km, m, cm, mm)', 1, 3, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 4, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 7, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4>', 10, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5> Weight (kg, g)', 13, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Lesson <6>', 16, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Lesson <7> Word Problems', 19, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Lesson <8> Capacity (l, ml)', 24, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Lesson <9>', 27, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 10, 'Lesson <10> Word Problems', 31, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 11, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'UCV-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'DEC-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1> Introduction to Decimals', 1, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2> Addition of Decimals', 8, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3> Subtraction of Decimals', 12, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'All-round Problems', 16, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <4> Multiplication of Decimals', 18, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Lesson <5> Multiplication of Decimals - by two digits', 22, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Lesson <6> Division of Decimals', 25, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Lesson <7> Word Problems', 31, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'DEC-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'TIM-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1> Unit Conversion', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 5, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3> Addition & Subtraction of Duration Time', 9, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4> Subtraction of Time', 13, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'All-round Problems <1>', 17, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Lesson <5> Addition of Time & Duration Time', 18, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Lesson <6> Multiplication & Division of Time', 22, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'All-round Problems <2>', 26, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Lesson <7> Word Problems', 30, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 10, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'TIM-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'ARA-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'The area of a Rectangle and a Square', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Area & Perimeter', 9, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'ARA-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CAP-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Solid Figures', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'How to find Volume <1>', 9, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'How to find Volume <2>', 12, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Solid', 24, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Symmetry', 28, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Tessellations', 34, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CAP-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLD-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 9, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 15, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4> All-round Problems', 22, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5> Review', 27, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 31, 31, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLD-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLD-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 11, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3> All-round Problems', 21, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Achievement Test', 31, 31, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLD-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'S&D-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 10, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 19, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4> All-round Problems', 28, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 33, 33, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'S&D-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'SHR-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Review', 17, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'All-round Problems', 26, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Achievement Test', 33, 33, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G4' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'SHR-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-35';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Numbers to 10 Million', 1, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Order of Operations', 13, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'WHN-35';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'FRC-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Mixed numbers – Addition & Subtraction', 1, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Fraction ÷ Whole Number', 19, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Word Problems', 23, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Fraction x Fraction', 26, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Word Problems', 31, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Changing decimals to fractions', 33, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Fraction x Decimals', 35, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'FRC-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CRP-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 6, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 11, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4>', 18, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5>', 21, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Lesson <6> – All-round Problems', 31, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CRP-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CRP-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson 1', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson 2', 7, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson 3', 13, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson 4', 19, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'All-Round Problems', 27, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CRP-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'ARA-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Area of a Triangle <1>', 1, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Area of a Triangle <2>', 18, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Area of Polygon', 31, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'ARA-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'RTO-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'How to show the relative size', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Equivalent ratio', 6, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Reducing ratio to its lowest terms', 6, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Proportion expression', 16, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Word problems of proportional expression', 19, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Proportional distribution', 22, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'RTO-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'DEC-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Converting Decimals To Fractions', 1, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Multiplying By Tens, Hundreds and Thousands', 10, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Multiplying by 100', 12, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Multiplying by 1000', 14, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Dividing By Tens, Hundreds and Thousands', 16, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Word Problems', 25, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'DEC-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'SHR-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1> Review', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 9, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 14, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4>', 21, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5>', 27, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Lesson <6> Challenging Problems', 32, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'SHR-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'UCV-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Conversion of measurements', 1, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Word Problems <1>', 20, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Time', 26, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Word Problems <2>', 31, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'UCV-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'AVE-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson 1', 1, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson 2', 10, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson 3 – Applied Word Problems', 17, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson 4 – All-round Problems', 25, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'AVE-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'PER-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Times and Percentage', 1, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Word Problems', 15, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Original Quantity', 28, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Challenging Problems', 32, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'PER-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'RTE-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'The meaning of "times"', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Find the Quantity Corresponding to the Rate', 7, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Find the times (rate)', 15, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Find the Original Quantity', 24, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'RTE-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'AGL-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Angles', 1, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Angles of Polygon', 17, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'AGL-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CAP-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Volume & Capacity of a Cube / Cuboid <1>', 1, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Volume & Capacity of a Cube / Cuboid <2>', 12, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Volume & Capacity of a Cube / Cuboid <3>', 21, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CAP-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CAP-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Nets of Prism and Cylinder', 21, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Nets of Pyramid and Cone', 29, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CAP-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'S&D-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1> Review', 1, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 13, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 24, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4> All-round Problems', 32, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'S&D-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'S&D-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 7, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 14, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4> All-round Problems', 28, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 32, 32, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'S&D-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'SHR-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 8, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 15, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4>', 24, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5> All-round Problems', 32, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'SHR-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLD-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1> Review', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 11, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 17, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4>', 23, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5> Review', 29, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLD-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLD-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 9, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 19, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4> All round Problems', 29, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLD-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLT-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 6, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 11, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4>', 17, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5>', 23, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 31, 31, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLT-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLT-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 5, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 10, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4>', 15, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5> All-round Problems', 23, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Lesson <6> Review', 27, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 33, 33, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G5' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLT-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'ALG-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Letters and Expression', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <1>', 5, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <2>', 9, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <3>', 13, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <4>', 19, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Calculation of Literal Expression', 23, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Lesson <5>', 28, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Square root and Cubic root', 31, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'ALG-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'HCF-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Common Factor, Highest Common Factor', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <1>', 5, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <2>', 10, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Word Problems -1', 13, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <3>', 16, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Word Problems -2', 18, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Lesson <4>', 21, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Lesson <5>', 23, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Lesson <6>', 26, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 10, 'Lesson <7>', 30, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 11, 'Lesson <8>', 32, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 12, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'HCF-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'LCM-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1> – Word Problems', 1, 3, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 4, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 8, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4>', 11, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5>', 15, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Lesson <6> – Word Problems', 19, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Lesson <7>', 22, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Lesson <8>', 26, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Lesson <9>', 30, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 10, 'Lesson <10> – Review (Factors, Multiples)', 33, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 11, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'LCM-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'AGL-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Angles', 1, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'All-round Problems', 30, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'AGL-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'FRC-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Fraction x Fraction x Fraction', 1, 3, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <1> – Word Problems', 4, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Fraction ÷ Fraction', 6, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <2> – Word Problems', 11, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Fraction x/÷ Fraction x Fraction', 14, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Word Problems <1> Find "times" (rate)', 19, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Word Problems <2> Find "original quantity"', 25, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Lesson <3>', 30, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'FRC-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'FRC-06';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Word Problems <1> Find "original quantity"', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <1>', 7, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Word Problems <2> Find "quantity compared"', 20, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Challenging Problems', 26, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'FRC-06';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'PER-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Percentage (%)', 1, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <1> – Word Problems using percentages -1', 8, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <2> – Word Problems using percentages -2', 15, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <3> – Word Problems using percentages -3', 19, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'All-round Problems', 23, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'PER-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CRP-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 7, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 12, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4>', 17, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'All-round Problems', 22, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Lesson <5> – Challenging Problems', 23, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Lesson <6>', 28, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Lesson <7>', 31, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CRP-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CRP-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'All-round Problems', 5, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <2> – Challenging Problems', 10, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <3>', 16, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <4>', 21, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Lesson <5>', 28, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CRP-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'RTO-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Make Ratio', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Value of Ratio', 6, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Solve Proportional Expression', 11, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Simplify', 14, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Change a ratio which has different units into a ratio of integers', 17, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Proportional Distribution', 21, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Lesson <1> – Word Problems using ratios -1', 29, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Lesson <2> – Word Problems using ratios -2', 33, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'RTO-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'SPD-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Time', 1, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Speed', 12, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <1> – Word Problems', 17, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Word Problems No. 1', 19, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Word Problems No. 2', 22, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Word Problems No. 3', 25, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Lesson <2> – All-round Problems', 28, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Word Problems No. 4 – Average Speed', 31, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Lesson <3> – Review', 34, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 10, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'SPD-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'T&G-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Conversion of Measurement – Time', 1, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Conversion of Measurement – Distance', 5, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Traveller''s Maths <1>', 10, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Traveller''s Maths <2>', 17, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Traveller''s Maths <3>', 24, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Pie charts and Band graphs', 26, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'T&G-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'ARA-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Area and Circumference of a Circle <1>', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Area and Circumference of a Circle <2>', 6, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Area and Perimeter of Figures <1>', 17, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Circle', 25, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Triangles & Four-sided Figures', 28, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Geometry, Area & Perimeter', 32, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'ARA-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CAP-06';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Solid Figures – Sketch and Net', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Nets of Prism', 6, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pyramid and Cone', 10, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Nets of Pyramid', 14, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Nets of Volume', 27, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'CAP-06';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'C&R-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 19, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3> – Challenging Problems', 25, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4>', 30, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Achievement Test', 35, 35, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'C&R-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'O&L-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 11, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2> – More Problems', 12, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 16, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4>', 21, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5> – All-round Problems', 26, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 32, 32, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'O&L-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLD-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1> – Review', 1, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 13, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 19, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4>', 25, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5>', 31, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Achievement Test', 36, 36, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLD-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLT-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 9, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 14, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4>', 21, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5>', 25, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Lesson <6> – Review', 31, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 34, 34, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLT-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLT-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 6, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 11, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4>', 16, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5>', 21, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Lesson <6> – Review', 26, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 32, 32, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLT-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLT-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Lesson <1>', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lesson <2>', 6, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lesson <3>', 11, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Lesson <4>', 16, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Lesson <5>', 21, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Lesson <6> – All-round Problems', 26, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Achievement Test', 32, 32, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SD_G6' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'MLT-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'FB-1';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Pengelompokan', 1, 2, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Mencari Perbedaan', 3, 4, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Banyak–Sedikit', 5, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Mengenal Bilangan', 9, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Menulis & Menghitung Bilangan', 17, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Membandingkan Bilangan', 37, 40, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'FB-1';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'FB-2';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bentuk Dasar', 1, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Mengenal & Mencocokkan Bentuk', 10, 23, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Mengelompokkan & Membandingkan Bentuk', 24, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Puzzle & Susunan Bentuk', 26, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pola Bentuk', 31, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Jejak & Arah', 36, 40, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'FB-2';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'FB-3';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Panjang–Pendek', 1, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Tinggi–Rendah', 14, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Berat–Ringan', 22, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Isi & Kapasitas', 31, 40, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'FB-3';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'FB-4';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Waktu dalam Sehari', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Nama & Urutan Hari', 9, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Nama Bulan', 19, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Mengenal Jam', 31, 38, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Kalender & Urutan Bulan', 39, 40, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'FB-4';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'DC-1';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Menghubungkan Titik & Menyalin Bentuk', 1, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'DC-1';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'CJ-1';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Urutan Besar–Kecil', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Mencocokkan Siluet', 11, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pola & Urutan Angka', 21, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'CJ-1';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'SP-1';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Posisi & Urutan Benda', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Tampak Atas & Depan', 6, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Arah & Bayangan', 10, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Kiri–Kanan & Posisi Barisan', 18, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Arah Gerak & Rute', 27, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Tampak dari Belakang', 29, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'SP-1';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'PM-1';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Memori Posisi Lingkaran', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Memori Posisi 2 Bentuk', 9, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Memori Posisi 3 Bentuk', 15, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Penguatan Memori Posisi', 21, 38, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'PM-1';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'SR';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Menyalin Bentuk pada Grid', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Menyalin Garis pada Grid', 9, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Menyalin Pola Bayangan', 17, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Posisi pada Grid & Tingkat', 25, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'SR';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'NBB-1';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Menyusun & Menghitung Blok', 1, 40, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'NBB-1';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'BBQ-1';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Menghitung Jumlah Blok', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Membandingkan Jumlah Blok', 11, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Mencari Jumlah Blok Berbeda', 21, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'BBQ-1';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'OS-A';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Posisi Tumpang Tindih', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Bentuk Paling Atas', 11, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Urutan Tumpang Tindih', 18, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Posisi ke-2 Atas/Bawah', 27, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'OS-A';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'NQ-1';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Mengenal Jumlah Benda', 1, 6, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Membandingkan Banyak–Sedikit', 7, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Mencocokkan Jumlah yang Sama', 22, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Penjumlahan Jumlah Benda', 27, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'NQ-1';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'WC-1';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Paling Berat & Paling Ringan', 1, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Membandingkan Berat–Ringan', 19, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Mengurutkan Berat', 28, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'WC-1';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'QC-1';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Terbesar–Terkecil & Urutan Ukuran', 1, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Perbandingan Luas & Setengah', 14, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Panjang–Pendek', 27, 40, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'QC-1';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'SKS-A';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Mencocokkan Bentuk yang Sama', 1, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'SKS-A';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'DC-2';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Menghubungkan Titik & Menyalin Bentuk Lanjutan', 1, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'DC-2';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'CJ-2';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Menyalin Bentuk', 1, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Hubungan Antar Bentuk', 14, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Mencocokkan Bentuk yang Sama', 22, 38, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'CJ-2';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'SP-2';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Tampak dari Berbagai Arah', 1, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Mengenali Siluet', 13, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pencerminan Bentuk', 19, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Bayangan di Permukaan Air', 25, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'SP-2';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'PM-2';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Memori Posisi Lingkaran', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Memori Posisi 2 Bentuk', 9, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Memori Posisi 3 Bentuk', 15, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Penguatan Memori Posisi', 19, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'PM-2';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'NBB-2';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Menyusun & Menghitung Blok Total/Terlihat', 1, 40, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'NBB-2';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'BBQ-2';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Menghitung & Membandingkan Blok', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Mencari Jumlah Blok Terbanyak', 9, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penjumlahan Jumlah Blok', 21, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'BBQ-2';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'OS-B';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Simetri dari Lipatan', 1, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Lipat–Potong & Bentuk Hasil', 17, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'OS-B';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'NQ-2';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Selisih & Menyamakan Jumlah', 1, 5, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Membandingkan Pola Jumlah', 6, 15, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Menghitung Jumlah Benda', 16, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Membagi Sama Banyak', 21, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Kelipatan 2 & 3', 26, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'NQ-2';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'WC-2';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Keseimbangan Jungkat-Jungkit', 1, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Membandingkan Berat dengan Keseimbangan', 10, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Urutan Berat–Ringan', 19, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Menentukan Berat dari Keseimbangan', 28, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'WC-2';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'QC-2';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Membandingkan Panjang & Tinggi', 1, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Membandingkan Volume & Ketinggian Air', 19, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Perbandingan Manis: Gula & Air', 29, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Perubahan Ketinggian Air', 34, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'QC-2';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'SKS-B';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Mencocokkan Bentuk yang Sama', 1, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'SKS-B';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'DC-3';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Menghubungkan Titik & Menyalin Bentuk Lanjutan', 1, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'DC-3';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'PM-3';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Memori Posisi Lingkaran & 2 Bentuk', 1, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Memori Posisi 2–3 Bentuk', 15, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penguatan Memori Posisi', 25, 40, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Memori Posisi hingga 4 Bentuk', 41, 44, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'PM-3';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'NBB-3';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Menggabungkan & Menjumlahkan Blok', 1, 40, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'NBB-3';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'BBQ-3';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Menghitung, Membandingkan & Menjumlahkan Blok', 1, 10, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Menghitung Blok yang Tidak Terlihat', 11, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Menggabungkan Dua Set Blok', 21, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'BBQ-3';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'OS-C';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Menggabungkan Bentuk Transparan / Tumpang Tindih', 1, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'OS-C';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'NQ-3';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Perbandingan & Kesetaraan Jumlah', 1, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Kelipatan, Pembagian & Perubahan Jumlah', 17, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Operasi Hitung Kontekstual', 22, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pembagian Sama Banyak', 30, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'NQ-3';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'DC-4';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Menghubungkan Titik & Menyalin Bentuk Lanjutan', 1, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'DC-4';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'FB-5';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Penjumlahan Dasar', 1, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penjumlahan sampai 10', 14, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Konsep Sisa & Pengurangan', 26, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pengurangan Dasar', 37, 42, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Hitung Campuran', 43, 50, 'MATERI'::book_topic_kind_enum, FALSE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'TK' AND b.book_language = 'BILINGUAL'::book_language_enum AND b.book_code = 'FB-5';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'REV';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bilangan & Perhitungan', 1, 36, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Kuantitas per Unit', 37, 42, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Berapa Kali, Persentase & Perbandingan', 43, 57, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Luas & Keliling Bangun', 58, 65, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Volume Bangun', 66, 68, 'REVIEW'::book_topic_kind_enum, FALSE, 'Selesai mengikuti akhir materi pada buku')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'REV';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bilangan Positif & Negatif', 1, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penjumlahan & Pengurangan', 19, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Operasi Campuran', 33, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Perkalian & Pembagian', 37, 49, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Berbagai Macam Perhitungan', 50, 66, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Latihan Berhitung', 67, 82, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 83, 83, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Operasi Hitung Bentuk Aljabar', 1, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penjumlahan & Pengurangan Bentuk Linear', 17, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Perkalian & Pembagian Bentuk Linear', 26, 48, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Bentuk Aljabar untuk Menunjukkan Hubungan', 49, 65, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Latihan Berhitung Aljabar', 66, 82, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 83, 83, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Persamaan Linear', 1, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Berbagai Jenis Persamaan Linear', 18, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penerapan Persamaan Linear 1', 34, 51, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Penerapan Persamaan Linear 2', 52, 76, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 77, 77, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Perbandingan Senilai', 1, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Perbandingan Berbalik Nilai', 20, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penerapan Perbandingan Senilai & Berbalik Nilai', 37, 51, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Grafik Perbandingan', 52, 59, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Latihan Akhir', 60, 67, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar A', 68, 74, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar B', 75, 75, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bangun Datar', 1, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Melukis Bangun', 20, 35, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lingkaran & Juring', 36, 56, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Latihan Akhir', 57, 64, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar A', 65, 73, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar B', 74, 74, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-06';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bangun Ruang', 1, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Cara Melihat Bangun Ruang', 23, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Volume & Luas Permukaan Bangun Ruang', 31, 54, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Latihan Akhir', 55, 70, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar A', 71, 81, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar B', 82, 82, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-06';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Arti Bilangan Positif & Negatif', 1, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penjumlahan & Pengurangan Bilangan Positif/Negatif 1', 13, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penjumlahan & Pengurangan Bilangan Positif/Negatif 2', 32, 40, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Perkalian & Pembagian Bilangan Positif/Negatif', 41, 58, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Empat Operasi Bilangan Positif & Negatif', 59, 82, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 83, 83, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Aturan Bentuk Aljabar', 1, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Nilai Bentuk Aljabar & Suku Sejenis', 26, 42, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Perhitungan Bentuk Aljabar', 43, 61, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Bentuk Aljabar untuk Menunjukkan Hubungan', 62, 78, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 79, 79, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Persamaan Linear & Penyelesaiannya', 1, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penerapan Persamaan 1', 28, 60, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penerapan Persamaan 2', 61, 104, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Evaluasi Hasil Belajar', 105, 105, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Perbandingan Senilai', 1, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Koordinat & Grafik Perbandingan Senilai', 28, 55, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Fungsi Linear & Grafik', 56, 72, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Perbandingan Berbalik Nilai & Grafik', 73, 106, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Tes', 107, 107, 'TES'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Garis, Sudut, Tegak Lurus & Sejajar', 1, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Simetri & Translasi', 22, 46, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lingkaran & Juring', 47, 63, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Melukis Bangun', 64, 84, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 85, 85, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-06';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Bangun Ruang', 1, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Hubungan Posisi dalam Ruang', 35, 63, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Volume & Luas Permukaan', 64, 86, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Evaluasi Hasil Belajar', 87, 87, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-06';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-07';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Himpunan', 1, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Bilangan Asli', 21, 61, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Nilai Hampiran', 62, 78, 'MATERI'::book_topic_kind_enum, FALSE, 'Selesai mengikuti akhir buku')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-07';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Bilangan Positif/Negatif & Aljabar', 1, 14, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Polinomial', 15, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Perkalian & Pembagian Monomial', 31, 49, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pemakaian Bentuk Aljabar', 50, 71, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar A', 72, 74, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar B', 75, 75, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Persamaan Linear', 1, 6, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penyelesaian Sistem Persamaan 1', 7, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penyelesaian Sistem Persamaan 2', 25, 41, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Penggunaan Sistem Persamaan 1', 42, 56, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Penggunaan Sistem Persamaan 2', 57, 79, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Latihan Berhitung', 80, 85, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Latihan Menggunakan Sistem Persamaan', 86, 90, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Evaluasi Hasil Belajar', 91, 91, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Perbandingan Senilai & Berbalik Nilai', 1, 9, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Fungsi Linear', 10, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Mencari Persamaan Fungsi Linear', 28, 46, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Fungsi Linear & Persamaan', 47, 61, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Penggunaan Fungsi Linear', 62, 83, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Grafik Fungsi Linear & Diagram', 84, 99, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar A', 100, 103, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 8, 'Evaluasi Hasil Belajar B', 104, 104, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Bangun', 1, 12, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Garis Sejajar, Segitiga & Sudut', 13, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Segi Banyak & Sudut', 35, 45, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Uji Kekongruenan', 46, 72, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar A', 73, 79, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar B', 80, 80, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Segitiga Sama Kaki', 1, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Segitiga Siku-Siku', 8, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Jajar Genjang', 14, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Jajar Genjang Khusus & Luas', 28, 44, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Sifat Bangun untuk Fungsi Linear', 45, 68, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar A', 69, 74, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar B', 75, 75, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-06';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Penggunaan Data', 1, 16, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Probabilitas / Peluang', 17, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Berbagai Probabilitas / Peluang', 34, 48, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Penggunaan Probabilitas', 49, 64, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Soal Campuran', 65, 72, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar A', 73, 78, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar B', 79, 79, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-06';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Operasi Hitung Bilangan Positif & Negatif', 1, 8, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Monomial & Polinomial', 9, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Perhitungan Bentuk Aljabar', 32, 49, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pemakaian Bentuk Aljabar', 50, 89, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 90, 90, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Persamaan Linear', 1, 7, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penyelesaian Sistem Persamaan', 8, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Berbagai Sistem Persamaan', 29, 66, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Penerapan Sistem Persamaan 1', 67, 83, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Penerapan Sistem Persamaan 2', 84, 127, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar A', 128, 134, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar B', 135, 135, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Perbandingan Senilai & Berbalik Nilai', 1, 6, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Fungsi Linear & Grafik', 7, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Persamaan Garis Lurus', 33, 64, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Persamaan Linear Dua Variabel & Grafik', 65, 106, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Penerapan Fungsi Linear', 107, 136, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar A', 137, 144, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar B', 145, 145, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Bangun Datar', 1, 4, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Garis Sejajar & Sudut', 5, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Segi Banyak & Sudut', 17, 53, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Uji Kekongruenan', 54, 77, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 78, 78, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Segitiga Sama Kaki', 1, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Segitiga Siku-Siku', 20, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Jajar Genjang', 28, 41, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Jajar Genjang Khusus', 42, 58, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pertanyaan Berkaitan dengan Luas', 59, 72, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar A', 73, 74, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar B', 75, 76, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 8, 'Fungsi Linear & Bangun', 77, 95, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Evaluasi Hasil Belajar A', 96, 100, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 10, 'Evaluasi Hasil Belajar B', 101, 101, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-06';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Banyak Kejadian', 1, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Probabilitas', 25, 62, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Evaluasi Hasil Akhir', 63, 63, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-06';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Hitungan Polinomial', 1, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Faktorisasi', 33, 44, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Berbagai Faktorisasi', 45, 62, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Latihan Berhitung', 63, 67, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 68, 68, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Akar-Akar Kuadrat', 1, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Perhitungan Akar Kuadrat', 15, 37, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penggunaan Perhitungan Akar Kuadrat', 38, 50, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Latihan Berhitung', 51, 58, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 59, 59, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Persamaan', 1, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penyelesaian Persamaan Kuadrat 1', 13, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penyelesaian Persamaan Kuadrat 2', 32, 42, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Penggunaan Persamaan Kuadrat', 43, 58, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Latihan Berhitung', 59, 69, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 70, 70, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Fungsi', 1, 9, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Fungsi Berbanding Senilai dengan Kuadrat', 10, 29, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penggunaan Fungsi y = ax² 1', 30, 44, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Penggunaan Fungsi y = ax² 2', 45, 62, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Latihan Lanjutan', 63, 68, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 69, 69, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Gambar / Bangun', 1, 7, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Gambar Sebangun', 8, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Garis Lurus & Perbandingan Ruas 1', 27, 40, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Garis Lurus & Perbandingan Ruas 2', 41, 47, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Perbandingan Luas & Volume', 48, 63, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Teorema Sudut Keliling Lingkaran', 64, 79, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Latihan Akhir Bab', 80, 87, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Evaluasi Hasil Belajar', 88, 88, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-06';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Teorema Pythagoras', 1, 9, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Pythagoras pada Bangun Datar 1', 10, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Pythagoras pada Bangun Datar 2', 23, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pythagoras pada Bangun Ruang 1', 32, 45, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Pythagoras pada Bangun Ruang 2', 46, 53, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Latihan Akhir Bab', 54, 62, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 63, 63, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'BSC-06';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-01A';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Bilangan Positif/Negatif & Aljabar', 1, 5, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Menguraikan Bentuk Aljabar & Rumus', 6, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penggunaan Penguraian Bentuk Aljabar', 29, 49, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Bilangan Prima & Faktorisasi Prima', 50, 70, 'MATERI'::book_topic_kind_enum, FALSE, 'Selesai mengikuti akhir buku')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-01A';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-01B';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Faktorisasi', 1, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penerapan Faktorisasi Prima', 32, 58, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Evaluasi Hasil Belajar', 59, 59, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-01B';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Arti Akar Kuadrat', 1, 14, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Perkalian & Pembagian dengan Tanda Akar', 15, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Operasi Hitung dengan Tanda Akar', 27, 40, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Bilangan Rasional & Irasional', 41, 57, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Akar Kuadrat, Penguraian & Faktorisasi', 58, 93, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Evaluasi Hasil Belajar', 94, 94, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Persamaan', 1, 12, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Persamaan Kuadrat & Penyelesaiannya 1', 13, 26, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Persamaan Kuadrat & Penyelesaiannya 2', 27, 45, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Penyelesaian Persamaan Kuadrat & Penerapan', 46, 83, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 84, 84, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-04A';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Fungsi Berbanding Senilai dengan Kuadrat', 1, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Parabola & Garis Lurus', 33, 72, 'MATERI'::book_topic_kind_enum, FALSE, 'Selesai mengikuti akhir buku')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-04A';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-04B';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Penerapan Fungsi', 1, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Evaluasi Hasil Belajar', 29, 42, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 3, 'Aplikasi / Penerapan Fungsi', 43, 60, 'MATERI'::book_topic_kind_enum, FALSE, 'Selesai mengikuti akhir buku')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-04B';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Gambar / Bangun', 1, 7, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Perbesaran, Pengecilan & Kesebangunan', 8, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Penggunaan Kesebangunan', 34, 55, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Pelajaran Lanjutan', 56, 71, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Teorema Dua Titik Tengah', 72, 81, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Kesebangunan & Perhitungan', 82, 95, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Evaluasi Hasil Belajar', 96, 96, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-06';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Teorema Pythagoras', 1, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Penggunaan Teorema Pythagoras', 8, 38, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Lingkaran & Teorema Pythagoras', 39, 75, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Ruang & Teorema Pythagoras', 76, 123, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Evaluasi Hasil Belajar', 124, 124, 'EHB'::book_topic_kind_enum, TRUE, 'Hingga akhir bagian evaluasi')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G9' AND b.book_language = 'ID'::book_language_enum AND b.book_code = 'STD-06';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'REV';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Number Nature & Calculations', 1, 36, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Quantity per Unit', 37, 42, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Rate & Ratio', 43, 57, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Figures: Area & Perimeter', 58, 65, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Volume of Solids', 66, 68, 'REVIEW'::book_topic_kind_enum, FALSE, 'End follows the review book')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'REV';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Positive & Negative Numbers', 1, 18, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Additions & Subtractions', 19, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Mixed Operations', 33, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Multiplications & Divisions', 37, 49, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Various Kinds of Calculations', 50, 66, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Calculation Training', 67, 82, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Final Check Test', 83, 83, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Literal Expression', 1, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Addition & Subtraction of Linear Expressions', 17, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Multiplication & Division of Linear Expression and Number', 26, 48, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Expression to Show a Relation', 49, 65, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Calculation Training', 66, 82, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Final Check Test', 83, 83, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Linear Equations', 1, 17, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Various Kinds of Linear Equations', 18, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Use of Linear Equation 1', 32, 50, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Use of Linear Equation 2', 51, 75, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Final Check Test', 76, 76, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Direct Proportion', 1, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Inverse Proportion', 20, 36, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Use of Direct & Inverse Proportions', 37, 51, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Graph of Direct & Inverse Proportions', 52, 59, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'End of Chapter Training', 60, 67, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Final Check Test A', 68, 74, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 7, 'Final Check Test B', 75, 75, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Plane Figures', 1, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Construction', 20, 40, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Circles & Sectors', 41, 56, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'End of Chapter Training', 57, 64, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Final Check Test A', 65, 73, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 6, 'Final Check Test B', 74, 74, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-06';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Solid Figures', 1, 22, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'How to See the Solids', 23, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Volume & Surface Area of Solids', 31, 54, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'End of Chapter Training', 55, 74, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Final Check Test A', 75, 81, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 6, 'Final Check Test B', 82, 82, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-06';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Meaning of Positive & Negative Numbers', 1, 12, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Addition & Subtraction of Positive & Negative Numbers 1', 13, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Addition & Subtraction of Positive & Negative Numbers 2', 32, 40, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Multiplication & Division of Positive & Negative Numbers', 41, 58, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, '4 Operations of Positive & Negative Numbers', 59, 82, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Test', 83, 83, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Rules of Literal Expressions', 1, 25, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Value of Expression & Like Terms', 26, 42, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Calculation of Literal Expressions', 43, 61, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Expression to Show a Relation', 62, 84, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Test', 85, 85, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Linear Equations & Solution of Equation', 1, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Applied Problems of Equation 1', 28, 60, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Applied Problems of Equation 2', 61, 104, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Test', 105, 105, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Direct Proportion', 1, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Coordinates & Graph Representation of Direct Proportion', 28, 55, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Linear Function & Graph', 56, 72, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Inverse Proportion & Graph', 73, 106, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Test', 107, 107, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Straight Line, Angle, Perpendicular & Parallel', 1, 21, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Symmetry & Translation', 22, 46, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Circle & Sector', 47, 63, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Construction', 64, 84, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Test', 85, 85, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-06';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Solid Figures', 1, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Positional Relationship in Space', 35, 63, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Volume & Surface Area', 64, 86, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Test', 87, 87, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-06';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-07';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Set', 1, 20, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Natural Number', 21, 61, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Approximate Value', 62, 78, 'MATERI'::book_topic_kind_enum, FALSE, 'End follows the book')
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G7' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-07';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Positive & Negative Numbers and Literal Expression', 1, 14, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Polynomial', 15, 30, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Multiplication & Division of Monomial', 31, 49, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Use of Literal Expression', 50, 71, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Final Check Test A', 72, 74, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 6, 'Final Check Test B', 75, 75, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Linear Equations', 1, 6, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Solution of Simultaneous Equations 1', 7, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Solution of Simultaneous Equations 2', 25, 41, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Use of Simultaneous Equations 1', 42, 56, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Use of Simultaneous Equations 2', 57, 79, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Calculation Training', 80, 85, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Training Using Simultaneous Equations', 86, 90, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 8, 'Final Check Test', 91, 91, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Direct & Inverse Proportion', 1, 9, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Linear Function', 10, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'How to Find Equation of Linear Function', 28, 46, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Linear Function & Equation', 47, 61, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Use of Linear Function', 62, 83, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Graph of Linear Function & Diagram', 84, 99, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 7, 'Final Check Test A', 100, 103, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 8, 'Final Check Test B', 104, 104, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Figures', 1, 12, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Parallel Lines, Triangle & Angle', 13, 34, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Polygons & Angles', 35, 45, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Congruence Tests', 46, 72, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Final Check Test A', 73, 79, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 6, 'Final Check Test B', 80, 80, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Isosceles Triangle', 1, 7, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Right-Angled Triangle', 8, 13, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Parallelogram', 14, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Special Parallelograms', 28, 44, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Use of the Properties of Figures for Linear Function', 45, 68, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Final Check Test A', 69, 74, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 7, 'Final Check Test B', 75, 75, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-06';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Use of Data', 1, 16, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Probability', 17, 33, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Various Probabilities', 34, 48, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Use of Probability', 49, 64, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'All-Round Training', 65, 72, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Final Check Test A', 73, 78, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 7, 'Final Check Test B', 79, 79, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'BSC-06';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-01';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Expression & Calculation', 1, 8, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Monomial & Polynomial, Multiplication & Division', 9, 31, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Calculation of Literal Expression', 32, 49, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Use of Literal Expression', 50, 89, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Test', 90, 90, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-01';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-02';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Linear Equations', 1, 7, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Solution of Simultaneous Equations', 8, 28, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Various Simultaneous Equations', 29, 66, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Applications of Simultaneous Equations 1', 67, 83, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Applications of Simultaneous Equations 2', 84, 127, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Test A', 128, 134, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 7, 'Test B', 135, 135, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-02';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-03';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Direct & Inverse Proportion', 1, 6, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Linear Function & Graph', 7, 32, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Equation of a Straight Line', 33, 64, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Linear Equation with Two Unknowns & Graph', 65, 106, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Applications of Linear Function', 107, 136, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Test A', 137, 144, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 7, 'Test B', 145, 145, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-03';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-04';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Review: Plane Figures', 1, 4, 'REVIEW'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Parallel Lines & Angles', 5, 16, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Polygons & Angles', 17, 53, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Congruence Tests', 54, 77, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Test', 78, 78, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-04';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-05';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Isosceles Triangle', 1, 19, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Right-Angled Triangle', 20, 27, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Parallelogram', 28, 41, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 4, 'Special Parallelograms', 42, 58, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 5, 'Questions with Regards to Area', 59, 72, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 6, 'Test 1', 73, 74, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 7, 'Test 2', 75, 76, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 8, 'Linear Function & Figures', 77, 95, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 9, 'Test 3', 96, 100, 'EHB'::book_topic_kind_enum, TRUE, NULL),
  (b.id, 10, 'Test 4', 101, 101, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-05';

DELETE FROM book_topics bt USING books b, curriculum_grades g WHERE bt.book_id = b.id AND b.curriculum_grade_id = g.id AND g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-06';
INSERT INTO book_topics (book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
SELECT v.book_id, v.topic_number, v.title, v.start_page, v.end_page, v.topic_kind, v.is_ehb_section, v.notes
FROM books b
JOIN curriculum_grades g ON g.id = b.curriculum_grade_id
CROSS JOIN LATERAL (VALUES
  (b.id, 1, 'Number of Cases', 1, 24, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 2, 'Probability', 25, 62, 'MATERI'::book_topic_kind_enum, FALSE, NULL),
  (b.id, 3, 'Test', 63, 63, 'EHB'::book_topic_kind_enum, TRUE, NULL)
) AS v(book_id, topic_number, title, start_page, end_page, topic_kind, is_ehb_section, notes)
WHERE g.code = 'SMP_G8' AND b.book_language = 'EN'::book_language_enum AND b.book_code = 'STD-06';
