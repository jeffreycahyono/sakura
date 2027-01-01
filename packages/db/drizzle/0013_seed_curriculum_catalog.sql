-- Domain 3: Canonical Sakamoto Pusat Curriculum Catalog Seed
-- Generated from apps/docs/public/files/buku-sakamoto/{TK,SD,SMP}.tsv via @sakura/shared parseCurriculumTsv()
-- Idempotent (ON CONFLICT DO NOTHING) so production AUTO_MIGRATE=true populates safely.

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'FB-1', 'FB', 1, 'FUN BOOK - 1', 'FUN_BOOK'::book_category_enum, FALSE, FALSE, NULL, 1, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'FB-2', 'FB', 2, 'FUN BOOK - 2', 'FUN_BOOK'::book_category_enum, FALSE, FALSE, NULL, 2, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'FB-3', 'FB', 3, 'FUN BOOK - 3', 'FUN_BOOK'::book_category_enum, FALSE, FALSE, NULL, 3, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'FB-4', 'FB', 4, 'FUN BOOK - 4', 'FUN_BOOK'::book_category_enum, FALSE, FALSE, NULL, 4, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'DC-1', 'DC', 1, 'DOT CONNECTION - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 5, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'CJ-1', 'CJ', 1, 'COMPARISON & JUDGMENT - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 6, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'SP-1', 'SP', 1, 'SPACE & POSITION - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 7, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'PM-1', 'PM', 1, 'POSITION MEMORIZING - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 8, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'SR', 'SR', NULL, 'SPACE RECOGNITION', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 9, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'NBB-1', 'NBB', 1, 'NUMBER OF BUILDING BLOCKS - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 10, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'BBQ-1', 'BBQ', 1, 'BUILDING BLOCK QUESTION - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 11, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'OS-A', 'OS', NULL, 'OVERLAPPING SHAPE - A', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 12, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'NQ-1', 'NQ', 1, 'NUMBER & QUANTITIES - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 13, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'WC-1', 'WC', 1, 'WEIGHT COMPARISON - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 14, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'QC-1', 'QC', 1, 'QUANTITY COMPARISON - 1', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 15, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'SKS-A', 'SKS', NULL, 'SAME KIND OF SHAPE - A', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 16, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'DC-2', 'DC', 2, 'DOT CONNECTION - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 17, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'CJ-2', 'CJ', 2, 'COMPARISON & JUDGMENT - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 18, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'SP-2', 'SP', 2, 'SPACE & POSITION - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 19, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'PM-2', 'PM', 2, 'POSITION MEMORIZING - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 20, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'NBB-2', 'NBB', 2, 'NUMBER OF BUILDING BLOCKS - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 21, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'BBQ-2', 'BBQ', 2, 'BUILDING BLOCK QUESTION - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 22, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'OS-B', 'OS', NULL, 'OVERLAPPING SHAPE - B', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 23, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'NQ-2', 'NQ', 2, 'NUMBER & QUANTITIES - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 24, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'WC-2', 'WC', 2, 'WEIGHT COMPARISON - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 25, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'QC-2', 'QC', 2, 'QUANTITY COMPARISON - 2', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 26, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'SKS-B', 'SKS', NULL, 'SAME KIND OF SHAPE - B', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 27, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'DC-3', 'DC', 3, 'DOT CONNECTION - 3', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 28, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'PM-3', 'PM', 3, 'POSITION MEMORIZING - 3', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 29, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'NBB-3', 'NBB', 3, 'NUMBER OF BUILDING BLOCKS - 3', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 30, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'BBQ-3', 'BBQ', 3, 'BUILDING BLOCK QUESTION - 3', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 31, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'OS-C', 'OS', NULL, 'OVERLAPPING SHAPE - C', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 32, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'NQ-3', 'NQ', 3, 'NUMBER & QUANTITIES - 3', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 33, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'DC-4', 'DC', 4, 'DOT CONNECTION - 4', 'SERIOUS_BOOK'::book_category_enum, FALSE, FALSE, NULL, 34, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'FB-5', 'FB', 5, 'FUN BOOK - 5', 'FUN_BOOK'::book_category_enum, FALSE, FALSE, NULL, 35, TRUE
FROM curriculum_grades g WHERE g.code = 'TK'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'WHN-01', 'WHN', 1, 'Whole Numbers <1>', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 1, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'WHN-02', 'WHN', 2, 'Whole Numbers <2>', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 2, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'WHN-03', 'WHN', 3, 'Whole Numbers <3>', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 3, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'WHN-04', 'WHN', 4, 'Whole Numbers <4>', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 4, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'WHN-05', 'WHN', 5, 'Whole Numbers <5>', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 5, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'WHN-06', 'WHN', 6, 'Whole Numbers <6>', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 6, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'WHN-07', 'WHN', 7, 'Whole Numbers <7>', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 7, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'MSR-01', 'MSR', 1, 'Measurement <1> – Time, Weight', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 8, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'MSR-02', 'MSR', 2, 'Measurement <2> – Length, Pattern, Area', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 9, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'SHP-01', 'SHP', 1, 'Shapes <1> – Capacity <1>, Shapes <1>', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 10, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'WHN-08', 'WHN', 8, 'Whole Numbers <8>', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 11, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'WHN-09', 'WHN', 9, 'Whole Numbers <9>', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 12, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'WHN-10', 'WHN', 10, 'Whole Numbers <10>', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 13, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'WHN-11', 'WHN', 11, 'Whole Numbers <11>', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 14, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'WHN-12', 'WHN', 12, 'Whole Numbers <12>', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 15, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'SHP-02', 'SHP', 2, 'Shapes <2>', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 16, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'WHN-13', 'WHN', 13, 'Whole Numbers <13>', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 17, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'WHN-14', 'WHN', 14, 'Whole Numbers <14>', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 18, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'WHN-15', 'WHN', 15, 'Whole Numbers <15>', 'REGULAR'::book_category_enum, FALSE, TRUE, NULL, 19, TRUE
FROM curriculum_grades g WHERE g.code = 'SD_G1'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'BSC-01', 'BSC', 1, 'Basic 1', 'BASIC'::book_category_enum, FALSE, TRUE, NULL, 1, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'BSC-02', 'BSC', 2, 'Basic 2', 'BASIC'::book_category_enum, FALSE, TRUE, NULL, 2, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'BSC-03', 'BSC', 3, 'Basic 3', 'BASIC'::book_category_enum, FALSE, TRUE, NULL, 3, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'BSC-04', 'BSC', 4, 'Basic 4', 'BASIC'::book_category_enum, FALSE, TRUE, NULL, 4, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'BSC-05', 'BSC', 5, 'Basic 5', 'BASIC'::book_category_enum, FALSE, TRUE, NULL, 5, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'BSC-06', 'BSC', 6, 'Basic 6', 'BASIC'::book_category_enum, FALSE, TRUE, NULL, 6, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'STD-01', 'STD', 1, 'Standard 1', 'STANDARD'::book_category_enum, FALSE, TRUE, NULL, 7, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'STD-02', 'STD', 2, 'Standard 2', 'STANDARD'::book_category_enum, FALSE, TRUE, NULL, 8, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'STD-03', 'STD', 3, 'Standard 3', 'STANDARD'::book_category_enum, FALSE, TRUE, NULL, 9, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'STD-04', 'STD', 4, 'Standard 4', 'STANDARD'::book_category_enum, FALSE, TRUE, NULL, 10, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'STD-05', 'STD', 5, 'Standard 5', 'STANDARD'::book_category_enum, FALSE, TRUE, NULL, 11, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'STD-06', 'STD', 6, 'Standard 6', 'STANDARD'::book_category_enum, FALSE, TRUE, NULL, 12, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'STD-07', 'STD', 7, 'Standard 7', 'STANDARD'::book_category_enum, FALSE, TRUE, NULL, 13, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (book_code) DO NOTHING;

INSERT INTO books (curriculum_grade_id, book_code, subject_prefix, serial_number, title, category, is_star_book, has_ehb_test, total_pages, sequence_order, is_active)
SELECT g.id, 'REV', 'REV', NULL, 'Review', 'REVIEW'::book_category_enum, FALSE, TRUE, NULL, 14, TRUE
FROM curriculum_grades g WHERE g.code = 'SMP_G7'
ON CONFLICT (book_code) DO NOTHING;

-- Topics for WHN-01 (5)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Bilangan 0 - 10', NULL, 1, 27, FALSE
FROM books b WHERE b.book_code = 'WHN-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Mencari Perbedaan Dalam Kelompok', NULL, 28, 28, FALSE
FROM books b WHERE b.book_code = 'WHN-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'Manakah yang Lebih Banyak?', NULL, 29, 32, FALSE
FROM books b WHERE b.book_code = 'WHN-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'Urutan Bilangan 1 - 5', NULL, 33, 36, FALSE
FROM books b WHERE b.book_code = 'WHN-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'Evaluasi Hasil Belajar', NULL, 37, NULL, TRUE
FROM books b WHERE b.book_code = 'WHN-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for WHN-02 (6)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Berapakah Jumlahnya <1>', NULL, 1, 4, FALSE
FROM books b WHERE b.book_code = 'WHN-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Berapakah Jumlahnya <2>', NULL, 5, 8, FALSE
FROM books b WHERE b.book_code = 'WHN-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'Tanda + <Berapakah Jumlahnya?>', NULL, 9, 23, FALSE
FROM books b WHERE b.book_code = 'WHN-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'Berapakah Kekurangannya?', NULL, 24, 28, FALSE
FROM books b WHERE b.book_code = 'WHN-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'Bilangan Berapakah yang Hilang?', NULL, 29, 35, FALSE
FROM books b WHERE b.book_code = 'WHN-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'Evaluasi Hasil Belajar', NULL, 36, NULL, TRUE
FROM books b WHERE b.book_code = 'WHN-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for WHN-03 (5)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Berapakah Sisanya <1>', NULL, 1, 5, FALSE
FROM books b WHERE b.book_code = 'WHN-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Berapakah Sisanya <2>', NULL, 6, 8, FALSE
FROM books b WHERE b.book_code = 'WHN-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'Tanda - <Berapakah Sisanya?>', NULL, 9, 31, FALSE
FROM books b WHERE b.book_code = 'WHN-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'Soal Campuran', NULL, 32, 35, FALSE
FROM books b WHERE b.book_code = 'WHN-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'Evaluasi Hasil Belajar', NULL, 36, NULL, TRUE
FROM books b WHERE b.book_code = 'WHN-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for WHN-04 (6)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Berapakah Jumlahnya? – Menghitung', NULL, 1, 8, FALSE
FROM books b WHERE b.book_code = 'WHN-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Deret Bilangan <1> – Bilangan berapakah yang tidak ada?', NULL, 9, 12, FALSE
FROM books b WHERE b.book_code = 'WHN-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'Berapa Banyak & Bilangan Asli', NULL, 13, 18, FALSE
FROM books b WHERE b.book_code = 'WHN-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'Bilangan 2 Angka', NULL, 19, 25, FALSE
FROM books b WHERE b.book_code = 'WHN-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'Mengumpulkan Setiap 10', NULL, 26, 36, FALSE
FROM books b WHERE b.book_code = 'WHN-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'Evaluasi Hasil Belajar', NULL, 37, NULL, TRUE
FROM books b WHERE b.book_code = 'WHN-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for WHN-05 (3)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Penjumlahan (Penjumlahan Bersusun ke Bawah)', NULL, 1, 16, FALSE
FROM books b WHERE b.book_code = 'WHN-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Pengurangan (Pengurangan Bersusun ke Bawah)', NULL, 17, 36, FALSE
FROM books b WHERE b.book_code = 'WHN-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'Evaluasi Hasil Belajar', NULL, 37, NULL, TRUE
FROM books b WHERE b.book_code = 'WHN-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for WHN-06 (7)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Soal Cerita (Penjumlahan dan Pengurangan)', NULL, 1, 14, FALSE
FROM books b WHERE b.book_code = 'WHN-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Menghitung Kelompok Gambar', NULL, 15, 17, FALSE
FROM books b WHERE b.book_code = 'WHN-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'Bilangan Sampai 10 <1>', NULL, 18, 22, FALSE
FROM books b WHERE b.book_code = 'WHN-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'Urutan', NULL, 23, 24, FALSE
FROM books b WHERE b.book_code = 'WHN-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'Ikatan Bilangan <1>', NULL, 25, 32, FALSE
FROM books b WHERE b.book_code = 'WHN-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'Soal Campuran', NULL, 33, 35, FALSE
FROM books b WHERE b.book_code = 'WHN-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 7, 'Evaluasi Hasil Belajar', NULL, 36, NULL, TRUE
FROM books b WHERE b.book_code = 'WHN-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for WHN-07 (7)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Penjumlahan <1>', NULL, 1, 6, FALSE
FROM books b WHERE b.book_code = 'WHN-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Pengurangan <1>', NULL, 7, 12, FALSE
FROM books b WHERE b.book_code = 'WHN-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'Bilangan Sampai 20 <1>', NULL, 13, 18, FALSE
FROM books b WHERE b.book_code = 'WHN-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'Penjumlahan <2>', NULL, 19, 24, FALSE
FROM books b WHERE b.book_code = 'WHN-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'Pengurangan <2>', NULL, 25, 30, FALSE
FROM books b WHERE b.book_code = 'WHN-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'Jumlahkan Seluruhnya', NULL, 31, 36, FALSE
FROM books b WHERE b.book_code = 'WHN-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 7, 'Evaluasi Hasil Belajar', NULL, 37, NULL, TRUE
FROM books b WHERE b.book_code = 'WHN-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for MSR-01 (6)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Jam & Waktu <1>', NULL, 1, 20, FALSE
FROM books b WHERE b.book_code = 'MSR-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Jam & Waktu <2>', NULL, 21, 29, FALSE
FROM books b WHERE b.book_code = 'MSR-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'Nama-nama Hari', NULL, 30, 31, FALSE
FROM books b WHERE b.book_code = 'MSR-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'Berat Benda – Mengenal Berat Benda', NULL, 32, 33, FALSE
FROM books b WHERE b.book_code = 'MSR-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'Berat Benda – Perbandingan Berat Benda', NULL, 34, 35, FALSE
FROM books b WHERE b.book_code = 'MSR-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'Evaluasi Hasil Belajar', NULL, 36, NULL, TRUE
FROM books b WHERE b.book_code = 'MSR-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for MSR-02 (6)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Manakah yang Lebih Panjang?', NULL, 1, 10, FALSE
FROM books b WHERE b.book_code = 'MSR-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Perbandingan Panjang', NULL, 11, 18, FALSE
FROM books b WHERE b.book_code = 'MSR-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'Mengukur Benda', NULL, 19, 22, FALSE
FROM books b WHERE b.book_code = 'MSR-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'Pola', NULL, 23, 26, FALSE
FROM books b WHERE b.book_code = 'MSR-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'Manakah yang Lebih Besar? <1>', NULL, 27, 35, FALSE
FROM books b WHERE b.book_code = 'MSR-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'Evaluasi Hasil Belajar', NULL, 36, NULL, TRUE
FROM books b WHERE b.book_code = 'MSR-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for SHP-01 (5)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Membandingkan Isi <1>', NULL, 1, 9, FALSE
FROM books b WHERE b.book_code = 'SHP-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Bangun <1>', NULL, 10, 23, FALSE
FROM books b WHERE b.book_code = 'SHP-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'Menyusun Bangun <1>', NULL, 24, 30, FALSE
FROM books b WHERE b.book_code = 'SHP-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'Bangun <2>', NULL, 31, 35, FALSE
FROM books b WHERE b.book_code = 'SHP-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'Evaluasi Hasil Belajar', NULL, 36, NULL, TRUE
FROM books b WHERE b.book_code = 'SHP-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for WHN-08 (6)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Bilangan Sampai 100 <1>', NULL, 1, 16, FALSE
FROM books b WHERE b.book_code = 'WHN-08'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Hitungan Sampai 100', NULL, 17, 23, FALSE
FROM books b WHERE b.book_code = 'WHN-08'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'Penjumlahan <3>', NULL, 24, 27, FALSE
FROM books b WHERE b.book_code = 'WHN-08'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'Pengurangan <3>', NULL, 28, 30, FALSE
FROM books b WHERE b.book_code = 'WHN-08'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'Persamaan dengan Kotak Kosong', NULL, 31, 34, FALSE
FROM books b WHERE b.book_code = 'WHN-08'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'Evaluasi Hasil Belajar', NULL, 35, NULL, TRUE
FROM books b WHERE b.book_code = 'WHN-08'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for WHN-09 (5)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Ikatan Bilangan <2>', NULL, 1, 4, FALSE
FROM books b WHERE b.book_code = 'WHN-09'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Penjumlahan <4>', NULL, 5, 8, FALSE
FROM books b WHERE b.book_code = 'WHN-09'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'Pengurangan <4>', NULL, 9, 11, FALSE
FROM books b WHERE b.book_code = 'WHN-09'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'Bilangan Sampai 20 <2>', NULL, 12, 32, FALSE
FROM books b WHERE b.book_code = 'WHN-09'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'Evaluasi Hasil Belajar', NULL, 33, NULL, TRUE
FROM books b WHERE b.book_code = 'WHN-09'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for WHN-10 (5)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Bilangan Sampai 100 <2>', NULL, 1, 4, FALSE
FROM books b WHERE b.book_code = 'WHN-10'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Deret Bilangan <2>', NULL, 5, 18, FALSE
FROM books b WHERE b.book_code = 'WHN-10'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'Penjumlahan <5>', NULL, 19, 24, FALSE
FROM books b WHERE b.book_code = 'WHN-10'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'Pengurangan <5>', NULL, 25, 33, FALSE
FROM books b WHERE b.book_code = 'WHN-10'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'Evaluasi Hasil Belajar', NULL, 34, NULL, TRUE
FROM books b WHERE b.book_code = 'WHN-10'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for WHN-11 (2)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Perkalian – Kapan Perkalian Digunakan?', NULL, 1, 36, FALSE
FROM books b WHERE b.book_code = 'WHN-11'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Evaluasi Hasil Belajar', NULL, 37, NULL, TRUE
FROM books b WHERE b.book_code = 'WHN-11'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for WHN-12 (3)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Pembagian', NULL, 1, 10, FALSE
FROM books b WHERE b.book_code = 'WHN-12'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Perkalian dan Pembagian memiliki Hubungan yang erat', NULL, 11, 36, FALSE
FROM books b WHERE b.book_code = 'WHN-12'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'Evaluasi Hasil Belajar', NULL, 37, NULL, TRUE
FROM books b WHERE b.book_code = 'WHN-12'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for SHP-02 (2)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Menyusun Bangun <2>', NULL, 1, 35, FALSE
FROM books b WHERE b.book_code = 'SHP-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Evaluasi Hasil Belajar', NULL, 36, NULL, TRUE
FROM books b WHERE b.book_code = 'SHP-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for WHN-13 (6)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Soal Cerita <1> – Jumlah & Selisih <1>', NULL, 1, 8, FALSE
FROM books b WHERE b.book_code = 'WHN-13'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Bacalah dengan Hati-hati', NULL, 9, 15, FALSE
FROM books b WHERE b.book_code = 'WHN-13'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'Soal Campuran', NULL, 16, 21, FALSE
FROM books b WHERE b.book_code = 'WHN-13'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'Soal Cerita <2>', NULL, 22, 26, FALSE
FROM books b WHERE b.book_code = 'WHN-13'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'Jumlah dan Selisih <2>', NULL, 27, 33, FALSE
FROM books b WHERE b.book_code = 'WHN-13'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'Evaluasi Hasil Belajar', NULL, 34, NULL, TRUE
FROM books b WHERE b.book_code = 'WHN-13'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for WHN-14 (5)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Latihan <1>', NULL, 1, 10, FALSE
FROM books b WHERE b.book_code = 'WHN-14'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Latihan <2>', NULL, 11, 19, FALSE
FROM books b WHERE b.book_code = 'WHN-14'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'Latihan <3>', NULL, 20, 27, FALSE
FROM books b WHERE b.book_code = 'WHN-14'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'Latihan <4>', NULL, 28, 35, FALSE
FROM books b WHERE b.book_code = 'WHN-14'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'Evaluasi Hasil Belajar', NULL, 36, NULL, TRUE
FROM books b WHERE b.book_code = 'WHN-14'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for WHN-15 (4)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'Latihan <1>', NULL, 1, 8, FALSE
FROM books b WHERE b.book_code = 'WHN-15'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'Latihan <2>', NULL, 9, 17, FALSE
FROM books b WHERE b.book_code = 'WHN-15'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'Soal Campuran', NULL, 18, 31, FALSE
FROM books b WHERE b.book_code = 'WHN-15'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'Evaluasi Hasil Belajar', NULL, 32, NULL, TRUE
FROM books b WHERE b.book_code = 'WHN-15'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for BSC-01 (27)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'BILANGAN POSITIF & BILANGAN NEGATIF – Bilangan lebih besar dari 0, bilangan lebih kecil dari 0', NULL, 1, 4, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'BILANGAN POSITIF & BILANGAN NEGATIF – Bilangan dengan tanda <1>', NULL, 5, 6, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'BILANGAN POSITIF & BILANGAN NEGATIF – Bilangan dengan tanda <2>', NULL, 7, 10, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'BILANGAN POSITIF & BILANGAN NEGATIF – Garis Bilangan', NULL, 11, 15, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'BILANGAN POSITIF & BILANGAN NEGATIF – Nilai Mutlak dan Ukuran Bilangan', NULL, 16, 18, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'PENJUMLAHAN & PENGURANGAN – Penjumlahan bilangan-bilangan yang memiliki tanda sama', NULL, 19, 22, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 7, 'PENJUMLAHAN & PENGURANGAN – Penjumlahan bilangan-bilangan yang tandanya berbeda', NULL, 23, 25, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 8, 'PENJUMLAHAN & PENGURANGAN – Sifat-sifat Penjumlahan', NULL, 26, 29, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 9, 'PENJUMLAHAN & PENGURANGAN – Pengurangan', NULL, 30, 32, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 10, 'OPERASI CAMPURAN – Penjumlahan dan Pengurangan', NULL, 33, 36, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 11, 'PERKALIAN & PEMBAGIAN – Perkalian', NULL, 37, 40, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 12, 'PERKALIAN & PEMBAGIAN – Pemangkatan Bilangan', NULL, 41, 43, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 13, 'PERKALIAN & PEMBAGIAN – Pembagian', NULL, 44, 46, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 14, 'PERKALIAN & PEMBAGIAN – Perkalian & Pembagian', NULL, 47, 49, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 15, 'BERBAGAI MACAM PERHITUNGAN – Operasi Campuran', NULL, 50, 53, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 16, 'BERBAGAI MACAM PERHITUNGAN – Sifat Distributif', NULL, 54, 58, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 17, 'BERBAGAI MACAM PERHITUNGAN – Himpunan Bilangan dan 4 Tanda Operasi Hitung', NULL, 59, 61, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 18, 'BERBAGAI MACAM PERHITUNGAN – Penggunaan Bilangan Positif dan Bilangan Negatif', NULL, 62, 66, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 19, 'LATIHAN BERHITUNG – Penjumlahan bilangan positif dan bilangan negatif', NULL, 67, 68, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 20, 'LATIHAN BERHITUNG – Pengurangan bilangan positif dan bilangan negatif', NULL, 69, 70, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 21, 'LATIHAN BERHITUNG – Penjumlahan dan pengurangan bilangan desimal dan pecahan & sifat-sifat perhitungan', NULL, 71, 72, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 22, 'LATIHAN BERHITUNG – Operasi Campuran - Penjumlahan dan Pengurangan', NULL, 73, 74, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 23, 'LATIHAN BERHITUNG – Perkalian bilangan positif dan bilangan negatif', NULL, 75, 76, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 24, 'LATIHAN BERHITUNG – Pembagian bilangan positif dan bilangan negatif', NULL, 77, 78, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 25, 'LATIHAN BERHITUNG – Operasi Campuran', NULL, 79, 80, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 26, 'LATIHAN BERHITUNG – Penggunaan Bilangan Positif dan Bilangan Negatif', NULL, 81, 82, FALSE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 27, 'Evaluasi Hasil Belajar', NULL, 83, NULL, TRUE
FROM books b WHERE b.book_code = 'BSC-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for BSC-02 (22)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'OPERASI HITUNG BENTUK ALJABAR – Operasi hitung menggunakan huruf-huruf', NULL, 1, 4, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'OPERASI HITUNG BENTUK ALJABAR – Aturan Bentuk Aljabar', NULL, 5, 8, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'OPERASI HITUNG BENTUK ALJABAR – Berbagai Kuantitas & Bentuk Aljabar', NULL, 9, 12, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'OPERASI HITUNG BENTUK ALJABAR – Nilai Bentuk Aljabar', NULL, 13, 16, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'PENJUMLAHAN DAN PENGURANGAN BENTUK LINEAR – Suku & Koefisien', NULL, 17, 20, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'PENJUMLAHAN DAN PENGURANGAN BENTUK LINEAR – Penjumlahan & Pengurangan Bentuk Linear', NULL, 21, 25, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 7, 'PERKALIAN DAN PEMBAGIAN BENTUK LINEAR DAN BILANGAN – Perkalian Bentuk Linear dan Bilangan', NULL, 26, 30, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 8, 'PERKALIAN DAN PEMBAGIAN BENTUK LINEAR DAN BILANGAN – Pembagian Bentuk Linear dan Bilangan', NULL, 31, 35, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 9, 'PERKALIAN DAN PEMBAGIAN BENTUK LINEAR DAN BILANGAN – Perhitungan Campuran 1', NULL, 36, 41, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 10, 'PERKALIAN DAN PEMBAGIAN BENTUK LINEAR DAN BILANGAN – Perhitungan Campuran 2', NULL, 42, 48, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 11, 'BENTUK ALJABAR UNTUK MENUNJUKKAN SUATU HUBUNGAN – Rumus menggunakan huruf-huruf', NULL, 49, 52, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 12, 'BENTUK ALJABAR UNTUK MENUNJUKKAN SUATU HUBUNGAN – Persamaan', NULL, 53, 56, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 13, 'BENTUK ALJABAR UNTUK MENUNJUKKAN SUATU HUBUNGAN – Pertidaksamaan', NULL, 57, 61, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 14, 'BENTUK ALJABAR UNTUK MENUNJUKKAN SUATU HUBUNGAN – Arti dari suatu bentuk aljabar', NULL, 62, 65, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 15, 'BAB 2. LATIHAN BERHITUNG – Nilai Bentuk Aljabar', NULL, 66, 67, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 16, 'BAB 2. LATIHAN BERHITUNG – Menyederhanakan Bentuk Aljabar', NULL, 68, 70, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 17, 'BAB 2. LATIHAN BERHITUNG – Penjumlahan & Pengurangan dari Bentuk Linear', NULL, 71, 72, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 18, 'BAB 2. LATIHAN BERHITUNG – Perkalian dari Bentuk Linear dan Bilangan', NULL, 73, 74, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 19, 'BAB 2. LATIHAN BERHITUNG – Pembagian dari Bentuk Linear dan Bilangan', NULL, 75, 77, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 20, 'BAB 2. LATIHAN BERHITUNG – Perhitungan Campuran 1', NULL, 78, 80, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 21, 'BAB 2. LATIHAN BERHITUNG – Perhitungan Campuran 2', NULL, 81, 82, FALSE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 22, 'Evaluasi Hasil Belajar', NULL, 83, NULL, TRUE
FROM books b WHERE b.book_code = 'BSC-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for BSC-03 (18)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'PERSAMAAN LINEAR – Persamaan dan Penyelesaian Persamaan', NULL, 1, 4, FALSE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'PERSAMAAN LINEAR – Sifat-sifat Persamaan', NULL, 5, 8, FALSE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'PERSAMAAN LINEAR – Penyelesaian Persamaan Menggunakan Transposisi Suku-Suku [1]', NULL, 9, 13, FALSE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'PERSAMAAN LINEAR – Penyelesaian Persamaan Menggunakan Transposisi Suku-Suku [2]', NULL, 14, 17, FALSE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'BERBAGAI JENIS PERSAMAAN LINEAR – Persamaan menggunakan tanda kurung', NULL, 18, 21, FALSE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'BERBAGAI JENIS PERSAMAAN LINEAR – Persamaan yang melibatkan desimal dan pecahan', NULL, 22, 25, FALSE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 7, 'BERBAGAI JENIS PERSAMAAN LINEAR – Pernyataan Perbandingan', NULL, 26, 29, FALSE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 8, 'BERBAGAI JENIS PERSAMAAN LINEAR – Soal: Konstanta dan Penyelesaian Persamaan', NULL, 30, 33, FALSE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 9, 'PENGGUNAAN PERSAMAAN LINEAR [1] – Harga', NULL, 34, 39, FALSE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 10, 'PENGGUNAAN PERSAMAAN LINEAR [1] – Penambahan & Pengurangan', NULL, 40, 43, FALSE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 11, 'PENGGUNAAN PERSAMAAN LINEAR [1] – Over & Lack', NULL, 44, 47, FALSE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 12, 'PENGGUNAAN PERSAMAAN LINEAR [1] – Bilangan Bulat', NULL, 48, 51, FALSE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 13, 'PENGGUNAAN PERSAMAAN LINEAR [2] – Kecepatan', NULL, 52, 56, FALSE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 14, 'PENGGUNAAN PERSAMAAN LINEAR [2] – Nilai Perbandingan dan Pernyataan Perbandingan', NULL, 57, 61, FALSE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 15, 'PENGGUNAAN PERSAMAAN LINEAR [2] – Latihan Berhitung', NULL, 62, 71, FALSE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 16, 'PENGGUNAAN PERSAMAAN LINEAR [2] – Soal-soal Persamaan Linear', NULL, 72, 73, FALSE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 17, 'PENGGUNAAN PERSAMAAN LINEAR [2] – Penggunaan Persamaan Linear', NULL, 74, 76, FALSE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 18, 'Evaluasi Hasil Belajar', NULL, 77, NULL, TRUE
FROM books b WHERE b.book_code = 'BSC-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for BSC-04 (15)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'PERBANDINGAN SEHARGA ATAU SENILAI – Hal-hal mendasar yang perlu diperhatikan', NULL, 1, 2, FALSE
FROM books b WHERE b.book_code = 'BSC-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'PERBANDINGAN SEHARGA ATAU SENILAI – Fungsi dan cara menyatakan suatu fungsi', NULL, 3, 6, FALSE
FROM books b WHERE b.book_code = 'BSC-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'PERBANDINGAN SEHARGA ATAU SENILAI – Pernyataan Perbandingan', NULL, 7, 15, FALSE
FROM books b WHERE b.book_code = 'BSC-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'PERBANDINGAN SEHARGA ATAU SENILAI – Grafik Yang Menggambarkan Perbandingan Seharga', NULL, 16, 19, FALSE
FROM books b WHERE b.book_code = 'BSC-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'PERBANDINGAN BERBALIK HARGA – Hal-hal mendasar yang perlu diperhatikan', NULL, 20, 21, FALSE
FROM books b WHERE b.book_code = 'BSC-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'PERBANDINGAN BERBALIK HARGA – Perbandingan Berbalik Harga', NULL, 22, 29, FALSE
FROM books b WHERE b.book_code = 'BSC-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 7, 'PERBANDINGAN BERBALIK HARGA – Grafik Yang Menggambarkan Perbandingan Berbalik Harga', NULL, 30, 36, FALSE
FROM books b WHERE b.book_code = 'BSC-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 8, 'PENGGUNAAN PERBANDINGAN SEHARGA & PERBANDINGAN BERBALIK HARGA – Penggunaan Perbandingan Seharga', NULL, 37, 40, FALSE
FROM books b WHERE b.book_code = 'BSC-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 9, 'PENGGUNAAN PERBANDINGAN SEHARGA & PERBANDINGAN BERBALIK HARGA – Penggunaan Grafik', NULL, 41, 46, FALSE
FROM books b WHERE b.book_code = 'BSC-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 10, 'PENGGUNAAN PERBANDINGAN SEHARGA & PERBANDINGAN BERBALIK HARGA – Soal: Nilai Variabel', NULL, 47, 51, FALSE
FROM books b WHERE b.book_code = 'BSC-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 11, 'GRAFIK PERBANDINGAN SEHARGA & PERBANDINGAN BERBALIK HARGA – Grafik Perbandingan Seharga & Perbandingan Berbalik Harga', NULL, 52, 55, FALSE
FROM books b WHERE b.book_code = 'BSC-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 12, 'GRAFIK PERBANDINGAN SEHARGA & PERBANDINGAN BERBALIK HARGA – Grafik dan Luas Segitiga', NULL, 56, 59, FALSE
FROM books b WHERE b.book_code = 'BSC-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 13, 'LATIHAN AKHIR – Latihan Akhir', NULL, 60, 67, FALSE
FROM books b WHERE b.book_code = 'BSC-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 14, 'LATIHAN AKHIR – Evaluasi Hasil Belajar A', NULL, 68, 74, TRUE
FROM books b WHERE b.book_code = 'BSC-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 15, 'LATIHAN AKHIR – Evaluasi Hasil Belajar B', NULL, 75, NULL, TRUE
FROM books b WHERE b.book_code = 'BSC-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for BSC-05 (15)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'BANGUN DATAR – Sudut dan Garis Lurus, Tegak lurus dan Sejajar', NULL, 1, 6, FALSE
FROM books b WHERE b.book_code = 'BSC-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'BANGUN DATAR – Translasi Sejajar', NULL, 7, 11, FALSE
FROM books b WHERE b.book_code = 'BSC-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'BANGUN DATAR – Rotasi', NULL, 12, 14, FALSE
FROM books b WHERE b.book_code = 'BSC-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'BANGUN DATAR – Transformasi Simetri', NULL, 15, 19, FALSE
FROM books b WHERE b.book_code = 'BSC-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'MELUKIS – Garis Bagi Tegak Lurus', NULL, 20, 22, FALSE
FROM books b WHERE b.book_code = 'BSC-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'MELUKIS – Garis Bagi', NULL, 23, 27, FALSE
FROM books b WHERE b.book_code = 'BSC-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 7, 'MELUKIS – Garis Tegak Lurus [1]', NULL, 28, 32, FALSE
FROM books b WHERE b.book_code = 'BSC-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 8, 'MELUKIS – Garis Tegak Lurus [2]', NULL, 33, 35, FALSE
FROM books b WHERE b.book_code = 'BSC-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 9, 'LINGKARAN DAN JURING – Lingkaran dan Garis singgung', NULL, 36, 40, FALSE
FROM books b WHERE b.book_code = 'BSC-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 10, 'LINGKARAN DAN JURING – Luas dan Panjang Busur Juring', NULL, 41, 45, FALSE
FROM books b WHERE b.book_code = 'BSC-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 11, 'LINGKARAN DAN JURING – Sudut Pusat Juring', NULL, 46, 51, FALSE
FROM books b WHERE b.book_code = 'BSC-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 12, 'LINGKARAN DAN JURING – Melukis Lingkaran / Juring', NULL, 52, 56, FALSE
FROM books b WHERE b.book_code = 'BSC-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 13, 'LATIHAN AKHIR – Latihan Akhir', NULL, 57, 64, FALSE
FROM books b WHERE b.book_code = 'BSC-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 14, 'LATIHAN AKHIR – Evaluasi Hasil Belajar A', NULL, 65, 73, TRUE
FROM books b WHERE b.book_code = 'BSC-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 15, 'LATIHAN AKHIR – Evaluasi Hasil Belajar B', NULL, 74, NULL, TRUE
FROM books b WHERE b.book_code = 'BSC-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for BSC-06 (13)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'BANGUN RUANG – Berbagai bangun ruang', NULL, 1, 8, FALSE
FROM books b WHERE b.book_code = 'BSC-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'BANGUN RUANG – Hubungan posisi 2 garis lurus', NULL, 9, 13, FALSE
FROM books b WHERE b.book_code = 'BSC-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'BANGUN RUANG – Hubungan posisi antara sebuah garis lurus dan sebuah bidang datar', NULL, 14, 17, FALSE
FROM books b WHERE b.book_code = 'BSC-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'BANGUN RUANG – Hubungan posisi 2 bidang datar, jarak antara sebuah titik dan sebuah bidang datar', NULL, 18, 22, FALSE
FROM books b WHERE b.book_code = 'BSC-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'CARA MELIHAT BANGUN RUANG – Bangun ruang yang dibuat dengan pergerakan sebuah permukaan dan sebuah garis', NULL, 23, 26, FALSE
FROM books b WHERE b.book_code = 'BSC-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'CARA MELIHAT BANGUN RUANG – Bagan Proyeksi', NULL, 27, 30, FALSE
FROM books b WHERE b.book_code = 'BSC-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 7, 'VOLUME DAN LUAS PERMUKAAN BANGUN RUANG – Jaring-jaring', NULL, 31, 38, FALSE
FROM books b WHERE b.book_code = 'BSC-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 8, 'VOLUME DAN LUAS PERMUKAAN BANGUN RUANG – Luas seluruh permukaan bangun ruang', NULL, 39, 44, FALSE
FROM books b WHERE b.book_code = 'BSC-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 9, 'VOLUME DAN LUAS PERMUKAAN BANGUN RUANG – Volume bangun ruang', NULL, 45, 49, FALSE
FROM books b WHERE b.book_code = 'BSC-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 10, 'VOLUME DAN LUAS PERMUKAAN BANGUN RUANG – Volume dan luas permukaan bola', NULL, 50, 54, FALSE
FROM books b WHERE b.book_code = 'BSC-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 11, 'LATIHAN AKHIR – Latihan akhir', NULL, 55, 70, FALSE
FROM books b WHERE b.book_code = 'BSC-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 12, 'LATIHAN AKHIR – Evaluasi hasil belajar A', NULL, 71, 81, TRUE
FROM books b WHERE b.book_code = 'BSC-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 13, 'LATIHAN AKHIR – Evaluasi hasil belajar B', NULL, 82, NULL, TRUE
FROM books b WHERE b.book_code = 'BSC-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for STD-01 (21)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'ARTI BILANGAN POSITIF DAN BILANGAN NEGATIF – Bilangan Positif, Bilangan Negatif', NULL, 1, 2, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'ARTI BILANGAN POSITIF DAN BILANGAN NEGATIF – Bagaimana menyatakan kuantitas menggunakan Bilangan Positif dan Bilangan Negatif', NULL, 3, 5, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'ARTI BILANGAN POSITIF DAN BILANGAN NEGATIF – Garis Bilangan', NULL, 6, 7, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'ARTI BILANGAN POSITIF DAN BILANGAN NEGATIF – Nilai Mutlak dan Ukuran Bilangan', NULL, 8, 12, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'PENJUMLAHAN & PENGURANGAN BILANGAN POSITIF DAN BILANGAN NEGATIF [1] – Penjumlahan dan Pengurangan Bilangan Positif menggunakan Garis Bilangan', NULL, 13, 17, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'PENJUMLAHAN & PENGURANGAN BILANGAN POSITIF DAN BILANGAN NEGATIF [1] – Penjumlahan dan Pengurangan Bilangan Negatif menggunakan Garis Bilangan', NULL, 18, 21, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 7, 'PENJUMLAHAN & PENGURANGAN BILANGAN POSITIF DAN BILANGAN NEGATIF [1] – Nilai Mutlak dan Penjumlahan Bilangan Positif & Bilangan Negatif', NULL, 22, 24, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 8, 'PENJUMLAHAN & PENGURANGAN BILANGAN POSITIF DAN BILANGAN NEGATIF [1] – Nilai Mutlak dan Pengurangan dari Bilangan Positif & Bilangan Negatif', NULL, 25, 31, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 9, 'PENJUMLAHAN & PENGURANGAN BILANGAN POSITIF DAN BILANGAN NEGATIF [2] – Sifat Perhitungan pada Penjumlahan', NULL, 32, 34, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 10, 'PENJUMLAHAN & PENGURANGAN BILANGAN POSITIF DAN BILANGAN NEGATIF [2] – Penjumlahan & Pengurangan dengan 3 suku atau lebih', NULL, 35, 40, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 11, 'PERKALIAN & PEMBAGIAN DARI BILANGAN POSITIF DAN BILANGAN NEGATIF – Perkalian dari Bilangan Positif dan Bilangan Negatif', NULL, 41, 43, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 12, 'PERKALIAN & PEMBAGIAN DARI BILANGAN POSITIF DAN BILANGAN NEGATIF – Pembagian Bilangan Positif dan Bilangan Negatif', NULL, 44, 46, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 13, 'PERKALIAN & PEMBAGIAN DARI BILANGAN POSITIF DAN BILANGAN NEGATIF – Hasil perkalian & Pangkat dengan 3 suku atau lebih', NULL, 47, 49, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 14, 'PERKALIAN & PEMBAGIAN DARI BILANGAN POSITIF DAN BILANGAN NEGATIF – Operasi Campuran: Perkalian & Pembagian Bilangan Positif dan Bilangan Negatif', NULL, 50, 52, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 15, 'PERKALIAN & PEMBAGIAN DARI BILANGAN POSITIF DAN BILANGAN NEGATIF – Kemungkinan-kemungkinan dalam 4 Operasi', NULL, 53, 58, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 16, '4 OPERASI DARI BILANGAN POSITIF & BILANGAN NEGATIF – Perhitungan yang terdiri dari empat tanda', NULL, 59, 61, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 17, '4 OPERASI DARI BILANGAN POSITIF & BILANGAN NEGATIF – Perhitungan yang terdiri dari Empat Tanda menggunakan ( )', NULL, 62, 64, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 18, '4 OPERASI DARI BILANGAN POSITIF & BILANGAN NEGATIF – Perhitungan terdiri dari Empat Tanda menggunakan pangkat', NULL, 65, 65, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 19, '4 OPERASI DARI BILANGAN POSITIF & BILANGAN NEGATIF – Sifat Distributif dan Tehnik Perhitungan', NULL, 66, 68, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 20, '4 OPERASI DARI BILANGAN POSITIF & BILANGAN NEGATIF – Penggunaan Bilangan Positif dan Bilangan Negatif', NULL, 69, 82, FALSE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 21, 'Evaluasi Hasil Belajar', NULL, 83, NULL, TRUE
FROM books b WHERE b.book_code = 'STD-01'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for STD-02 (30)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'ATURAN BENTUK ALJABAR – Cara menyatakan Hasil Perkalian dalam Bentuk Aljabar', NULL, 1, 4, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'ATURAN BENTUK ALJABAR – Cara menyatakan Hasil Bagi dalam Bentuk Aljabar', NULL, 5, 7, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'ATURAN BENTUK ALJABAR – Operasi Campuran', NULL, 8, 10, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'ATURAN BENTUK ALJABAR – Cara menyatakan Kuantitas', NULL, 11, 12, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'ATURAN BENTUK ALJABAR – Cara menyatakan Bilangan Bulat', NULL, 13, 13, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'ATURAN BENTUK ALJABAR – Cara menyatakan Rata-rata', NULL, 14, 14, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 7, 'ATURAN BENTUK ALJABAR – Konversi Satuan', NULL, 15, 16, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 8, 'ATURAN BENTUK ALJABAR – Cara menyatakan Jarak, Waktu & Kecepatan', NULL, 17, 18, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 9, 'ATURAN BENTUK ALJABAR – Cara menyatakan “Berapa Kali”', NULL, 19, 25, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 10, 'NILAI BENTUK ALJABAR, SUKU-SUKU SEJENIS – Arti dari Bentuk Aljabar dan Nilai Bentuk Aljabar', NULL, 26, 27, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 11, 'NILAI BENTUK ALJABAR, SUKU-SUKU SEJENIS – Nilai Bentuk Aljabar', NULL, 28, 29, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 12, 'NILAI BENTUK ALJABAR, SUKU-SUKU SEJENIS – Suku & Koefisien', NULL, 30, 31, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 13, 'NILAI BENTUK ALJABAR, SUKU-SUKU SEJENIS – Suku Sejenis', NULL, 32, 32, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 14, 'NILAI BENTUK ALJABAR, SUKU-SUKU SEJENIS – Penjumlahan & Pengurangan Bentuk Linear', NULL, 33, 34, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 15, 'NILAI BENTUK ALJABAR, SUKU-SUKU SEJENIS – Penjumlahan diantara Bentuk Linear', NULL, 35, 35, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 16, 'NILAI BENTUK ALJABAR, SUKU-SUKU SEJENIS – Pengurangan diantara Bentuk Linear', NULL, 36, 42, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 17, 'PERHITUNGAN BENTUK ALJABAR – Perkalian Bentuk Linear dengan Bilangan', NULL, 43, 43, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 18, 'PERHITUNGAN BENTUK ALJABAR – Pembagian Bentuk Linear dengan Bilangan', NULL, 44, 44, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 19, 'PERHITUNGAN BENTUK ALJABAR – Perhitungan dengan menggunakan Sifat Distributif', NULL, 45, 45, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 20, 'PERHITUNGAN BENTUK ALJABAR – Perhitungan Bentuk Aljabar termasuk Pecahan', NULL, 46, 46, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 21, 'PERHITUNGAN BENTUK ALJABAR – Operasi Campuran menggunakan Sifat Distributif', NULL, 47, 48, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 22, 'PERHITUNGAN BENTUK ALJABAR – Soal: Kecepatan', NULL, 49, 49, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 23, 'PERHITUNGAN BENTUK ALJABAR – Soal: “Berapa Kali”', NULL, 50, 51, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 24, 'PERHITUNGAN BENTUK ALJABAR – Soal: Pola', NULL, 52, 61, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 25, 'BENTUK ALJABAR UNTUK MENUNJUKKAN SUATU HUBUNGAN – Persamaan', NULL, 62, 65, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 26, 'BENTUK ALJABAR UNTUK MENUNJUKKAN SUATU HUBUNGAN – Pertidaksamaan', NULL, 66, 67, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 27, 'BENTUK ALJABAR UNTUK MENUNJUKKAN SUATU HUBUNGAN – Pernyataan Sebanding', NULL, 68, 69, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 28, 'BENTUK ALJABAR UNTUK MENUNJUKKAN SUATU HUBUNGAN – Rumus yang berhubungan dengan Lingkaran', NULL, 70, 78, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 29, 'BENTUK ALJABAR UNTUK MENUNJUKKAN SUATU HUBUNGAN – Soal Tantangan', NULL, 79, 84, FALSE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 30, 'Evaluasi Hasil Belajar', NULL, 85, NULL, TRUE
FROM books b WHERE b.book_code = 'STD-02'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for STD-03 (20)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'PERSAMAAN LINEAR & PENYELESAIAN PERSAMAAN – Persamaan dan Penyelesaian Persamaan', NULL, 1, 4, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'PERSAMAAN LINEAR & PENYELESAIAN PERSAMAAN – Penyelesaian Persamaan menggunakan Transposisi Suku-Suku', NULL, 5, 8, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'PERSAMAAN LINEAR & PENYELESAIAN PERSAMAAN – Menyelesaikan Persamaan menggunakan Sifat Distributif', NULL, 9, 10, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'PERSAMAAN LINEAR & PENYELESAIAN PERSAMAAN – Menyelesaikan Persamaan yang Melibatkan Desimal', NULL, 11, 12, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'PERSAMAAN LINEAR & PENYELESAIAN PERSAMAAN – Menyelesaikan Persamaan yang Melibatkan Pecahan', NULL, 13, 14, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'PERSAMAAN LINEAR & PENYELESAIAN PERSAMAAN – Menyelesaikan Persamaan dalam Bentuk Pernyataan Perbandingan', NULL, 15, 16, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 7, 'PERSAMAAN LINEAR & PENYELESAIAN PERSAMAAN – Bagaimana Mencari Konstanta?', NULL, 17, 27, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 8, 'SOAL-SOAL PENERAPAN PERSAMAAN [1] – Soal-Soal Penerapan Persamaan', NULL, 28, 31, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 9, 'SOAL-SOAL PENERAPAN PERSAMAAN [1] – Jumlah & Selisih', NULL, 32, 35, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 10, 'SOAL-SOAL PENERAPAN PERSAMAAN [1] – Jumlah & Perkalian', NULL, 36, 38, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 11, 'SOAL-SOAL PENERAPAN PERSAMAAN [1] – Distribusi', NULL, 39, 41, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 12, 'SOAL-SOAL PENERAPAN PERSAMAAN [1] – Penambahan & Pengurangan', NULL, 42, 45, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 13, 'SOAL-SOAL PENERAPAN PERSAMAAN [1] – Rata-rata', NULL, 46, 48, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 14, 'SOAL-SOAL PENERAPAN PERSAMAAN [1] – Over & Lack', NULL, 49, 60, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 15, 'SOAL-SOAL PENERAPAN PERSAMAAN [2] – Kecepatan 1, Cari Waktu yang Dibutuhkan', NULL, 61, 65, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 16, 'SOAL-SOAL PENERAPAN PERSAMAAN [2] – Kecepatan 2, Cari Jarak', NULL, 66, 70, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 17, 'SOAL-SOAL PENERAPAN PERSAMAAN [2] – Nilai Perbandingan 1, Persentase', NULL, 71, 75, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 18, 'SOAL-SOAL PENERAPAN PERSAMAAN [2] – Nilai Perbandingan 2, Kadar', NULL, 76, 81, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 19, 'SOAL-SOAL PENERAPAN PERSAMAAN [2] – Misalkan 1 adalah Bagian Seluruhnya', NULL, 82, 104, FALSE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 20, 'Evaluasi Hasil Belajar', NULL, 105, NULL, TRUE
FROM books b WHERE b.book_code = 'STD-03'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for STD-04 (20)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'PERBANDINGAN SEHARGA ATAU SENILAI – Fungsi & perbandingan', NULL, 1, 4, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'PERBANDINGAN SEHARGA ATAU SENILAI – Bagaimana dua kuantitas akan berubah sebanding satu sama lainnya?', NULL, 5, 9, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'PERBANDINGAN SEHARGA ATAU SENILAI – Perbandingan seharga yang memiliki bilangan negatif dalam domain variabel', NULL, 10, 15, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'PERBANDINGAN SEHARGA ATAU SENILAI – Menggunakan perbandingan seharga', NULL, 16, 27, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'KOORDINAT DAN GRAFIK YANG MENGGAMBARKAN PERBANDINGAN SEHARGA – Koordinat cartesius', NULL, 28, 31, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'KOORDINAT DAN GRAFIK YANG MENGGAMBARKAN PERBANDINGAN SEHARGA – Grafik yang menggambarkan perbandingan seharga', NULL, 32, 36, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 7, 'KOORDINAT DAN GRAFIK YANG MENGGAMBARKAN PERBANDINGAN SEHARGA – Bagaimana mencari pernyataan sebuah garis lurus?', NULL, 37, 39, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 8, 'KOORDINAT DAN GRAFIK YANG MENGGAMBARKAN PERBANDINGAN SEHARGA – Koordinat dari suatu titik pada sebuah garis lurus', NULL, 40, 44, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 9, 'KOORDINAT DAN GRAFIK YANG MENGGAMBARKAN PERBANDINGAN SEHARGA – Penggunaan grafik perbandingan seharga', NULL, 45, 55, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 10, 'FUNGSI LINEAR DAN GRAFIK – Arti fungsi linear', NULL, 56, 58, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 11, 'FUNGSI LINEAR DAN GRAFIK – Grafik fungsi linear', NULL, 59, 60, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 12, 'FUNGSI LINEAR DAN GRAFIK – Pernyataan garis lurus', NULL, 61, 63, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 13, 'FUNGSI LINEAR DAN GRAFIK – Penggunaan fungsi linear', NULL, 64, 66, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 14, 'FUNGSI LINEAR DAN GRAFIK – Kecepatan dan fungsi linear', NULL, 67, 72, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 15, 'PERBANDINGAN BERBALIK HARGA DAN GRAFIK – Perbandingan berbalik harga', NULL, 73, 76, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 16, 'PERBANDINGAN BERBALIK HARGA DAN GRAFIK – Bagaimana mencari pernyataan perbandingan berbalik harga', NULL, 77, 80, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 17, 'PERBANDINGAN BERBALIK HARGA DAN GRAFIK – Menggunakan perbandingan berbalik harga', NULL, 81, 84, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 18, 'PERBANDINGAN BERBALIK HARGA DAN GRAFIK – Grafik yang menggambarkan perbandingan berbalik harga', NULL, 85, 90, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 19, 'PERBANDINGAN BERBALIK HARGA DAN GRAFIK – Grafik perbandingan seharga dan perbandingan berbalik harga', NULL, 91, 106, FALSE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 20, 'TES', NULL, 107, NULL, TRUE
FROM books b WHERE b.book_code = 'STD-04'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for STD-05 (15)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'GARIS LURUS, SUDUT, TEGAK LURUS DAN SEJAJAR – Garis lurus', NULL, 1, 6, FALSE
FROM books b WHERE b.book_code = 'STD-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'GARIS LURUS, SUDUT, TEGAK LURUS DAN SEJAJAR – Sudut', NULL, 7, 11, FALSE
FROM books b WHERE b.book_code = 'STD-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'GARIS LURUS, SUDUT, TEGAK LURUS DAN SEJAJAR – Tegak lurus dan sejajar', NULL, 12, 21, FALSE
FROM books b WHERE b.book_code = 'STD-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'SIMETRI DAN TRANSLASI – Simetri sumbu', NULL, 22, 25, FALSE
FROM books b WHERE b.book_code = 'STD-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'SIMETRI DAN TRANSLASI – Simetri titik', NULL, 26, 30, FALSE
FROM books b WHERE b.book_code = 'STD-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'SIMETRI DAN TRANSLASI – Pergeseran bangun', NULL, 31, 35, FALSE
FROM books b WHERE b.book_code = 'STD-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 7, 'SIMETRI DAN TRANSLASI – Kongruen', NULL, 36, 46, FALSE
FROM books b WHERE b.book_code = 'STD-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 8, 'LINGKARAN DAN JURING – Lingkaran', NULL, 47, 49, FALSE
FROM books b WHERE b.book_code = 'STD-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 9, 'LINGKARAN DAN JURING – Garis singgung dan tali busur', NULL, 50, 52, FALSE
FROM books b WHERE b.book_code = 'STD-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 10, 'LINGKARAN DAN JURING – Panjang busur dan luas juring', NULL, 53, 63, FALSE
FROM books b WHERE b.book_code = 'STD-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 11, 'MELUKIS – Garis bagi tegak lurus', NULL, 64, 66, FALSE
FROM books b WHERE b.book_code = 'STD-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 12, 'MELUKIS – Garis bagi sudut', NULL, 67, 69, FALSE
FROM books b WHERE b.book_code = 'STD-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 13, 'MELUKIS – Melukis garis tegak lurus', NULL, 70, 72, FALSE
FROM books b WHERE b.book_code = 'STD-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 14, 'MELUKIS – Berbagai bangun', NULL, 73, 84, FALSE
FROM books b WHERE b.book_code = 'STD-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 15, 'Evaluasi Hasil Belajar', NULL, 85, NULL, TRUE
FROM books b WHERE b.book_code = 'STD-05'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for STD-06 (16)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'BANGUN RUANG – Prisma dan limas', NULL, 1, 5, FALSE
FROM books b WHERE b.book_code = 'STD-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'BANGUN RUANG – Silinder dan kerucut', NULL, 6, 10, FALSE
FROM books b WHERE b.book_code = 'STD-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'BANGUN RUANG – Bidang banyak', NULL, 11, 16, FALSE
FROM books b WHERE b.book_code = 'STD-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'BANGUN RUANG – Berbagai cara melihat bangun ruang', NULL, 17, 34, FALSE
FROM books b WHERE b.book_code = 'STD-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'HUBUNGAN POSISI DALAM RUANG – Hubungan posisi antara sebuah bidang datar dengan 2 garis lurus', NULL, 35, 39, FALSE
FROM books b WHERE b.book_code = 'STD-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'HUBUNGAN POSISI DALAM RUANG – Hubungan posisi antara sebuah garis lurus dengan sebuah bidang datar dan antara bidang datar dengan bidang datar', NULL, 40, 40, FALSE
FROM books b WHERE b.book_code = 'STD-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 7, 'HUBUNGAN POSISI DALAM RUANG – Hubungan posisi antara 2 Bidang datar, Sudut yang dibuat oleh 2 Bidang datar', NULL, 41, 46, FALSE
FROM books b WHERE b.book_code = 'STD-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 8, 'HUBUNGAN POSISI DALAM RUANG – Bangun ruang dan pergeseran garis dan permukaan, Benda putar', NULL, 47, 52, FALSE
FROM books b WHERE b.book_code = 'STD-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 9, 'HUBUNGAN POSISI DALAM RUANG – Pemotongan bangun ruang ① bagian perpotongan', NULL, 53, 63, FALSE
FROM books b WHERE b.book_code = 'STD-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 10, 'VOLUME DAN LUAS PERMUKAAN – Luas permukaan prisma dan silinder', NULL, 64, 67, FALSE
FROM books b WHERE b.book_code = 'STD-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 11, 'VOLUME DAN LUAS PERMUKAAN – Luas seluruh permukaan limas dan kerucut', NULL, 68, 68, FALSE
FROM books b WHERE b.book_code = 'STD-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 12, 'VOLUME DAN LUAS PERMUKAAN – Volume limas dan kerucut', NULL, 69, 71, FALSE
FROM books b WHERE b.book_code = 'STD-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 13, 'VOLUME DAN LUAS PERMUKAAN – Luas permukaan dan volume bola', NULL, 72, 73, FALSE
FROM books b WHERE b.book_code = 'STD-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 14, 'VOLUME DAN LUAS PERMUKAAN – Pemotongan bangun ruang ② berbagai bagian perpotongan bangun ruang', NULL, 74, 75, FALSE
FROM books b WHERE b.book_code = 'STD-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 15, 'VOLUME DAN LUAS PERMUKAAN – Volume bangun ruang terpotong', NULL, 76, 86, FALSE
FROM books b WHERE b.book_code = 'STD-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 16, 'Evaluasi Hasil Belajar', NULL, 87, NULL, TRUE
FROM books b WHERE b.book_code = 'STD-06'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for STD-07 (15)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'HIMPUNAN – Himpunan dan cara menyatakannya', NULL, 1, 3, FALSE
FROM books b WHERE b.book_code = 'STD-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'HIMPUNAN – Cara menyatakan himpunan', NULL, 4, 10, FALSE
FROM books b WHERE b.book_code = 'STD-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'HIMPUNAN – Hubungan memuat atau termuat', NULL, 11, 20, FALSE
FROM books b WHERE b.book_code = 'STD-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'BILANGAN ASLI – Faktor & kelipatan', NULL, 21, 27, FALSE
FROM books b WHERE b.book_code = 'STD-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'BILANGAN ASLI – Faktor & kelipatan dan faktor persekutuan terbesar & kelipatan persekutuan terkecil', NULL, 28, 30, FALSE
FROM books b WHERE b.book_code = 'STD-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'BILANGAN ASLI – Bagaimana mencari KPK', NULL, 31, 43, FALSE
FROM books b WHERE b.book_code = 'STD-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 7, 'BILANGAN ASLI – Memanfaatkan data', NULL, 44, 44, FALSE
FROM books b WHERE b.book_code = 'STD-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 8, 'BILANGAN ASLI – Distribusi frekuensi', NULL, 45, 49, FALSE
FROM books b WHERE b.book_code = 'STD-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 9, 'BILANGAN ASLI – Frekuensi relatif', NULL, 50, 53, FALSE
FROM books b WHERE b.book_code = 'STD-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 10, 'BILANGAN ASLI – Representatif', NULL, 54, 61, FALSE
FROM books b WHERE b.book_code = 'STD-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 11, 'NILAI HAMPIRAN – Nilai hampiran', NULL, 62, 62, FALSE
FROM books b WHERE b.book_code = 'STD-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 12, 'NILAI HAMPIRAN – Batas galat', NULL, 63, 64, FALSE
FROM books b WHERE b.book_code = 'STD-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 13, 'NILAI HAMPIRAN – Galat relatif', NULL, 65, 66, FALSE
FROM books b WHERE b.book_code = 'STD-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 14, 'NILAI HAMPIRAN – Angka penting', NULL, 67, 68, FALSE
FROM books b WHERE b.book_code = 'STD-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 15, 'NILAI HAMPIRAN – Perhitungan nilai hampiran', NULL, 69, NULL, FALSE
FROM books b WHERE b.book_code = 'STD-07'
ON CONFLICT (book_id, topic_number) DO NOTHING;

-- Topics for REV (16)
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 1, 'BILANGAN ASLI DAN PERHITUNGAN – Bilangan Bulat', NULL, 1, 8, FALSE
FROM books b WHERE b.book_code = 'REV'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 2, 'BILANGAN ASLI DAN PERHITUNGAN – Aturan Perhitungan', NULL, 9, 11, FALSE
FROM books b WHERE b.book_code = 'REV'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 3, 'BILANGAN ASLI DAN PERHITUNGAN – Desimal', NULL, 12, 18, FALSE
FROM books b WHERE b.book_code = 'REV'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 4, 'BILANGAN ASLI DAN PERHITUNGAN – Pecahan', NULL, 19, 26, FALSE
FROM books b WHERE b.book_code = 'REV'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 5, 'BILANGAN ASLI DAN PERHITUNGAN – Faktor', NULL, 27, 29, FALSE
FROM books b WHERE b.book_code = 'REV'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 6, 'BILANGAN ASLI DAN PERHITUNGAN – Faktor-faktor Persekutuan dan Faktor Persekutuan Terbesar', NULL, 30, 32, FALSE
FROM books b WHERE b.book_code = 'REV'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 7, 'BILANGAN ASLI DAN PERHITUNGAN – Kelipatan Persekutuan Terkecil', NULL, 33, 36, FALSE
FROM books b WHERE b.book_code = 'REV'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 8, 'KUANTITAS PER UNIT – Carilah Kuantitas per Unit', NULL, 37, 37, FALSE
FROM books b WHERE b.book_code = 'REV'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 9, 'KUANTITAS PER UNIT – Rata-rata', NULL, 38, 38, FALSE
FROM books b WHERE b.book_code = 'REV'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 10, 'KUANTITAS PER UNIT – Kecepatan', NULL, 39, 42, FALSE
FROM books b WHERE b.book_code = 'REV'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 11, 'BERAPA KALI DAN PERBANDINGAN – Berapa kali', NULL, 43, 44, FALSE
FROM books b WHERE b.book_code = 'REV'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 12, 'BERAPA KALI DAN PERBANDINGAN – Persentase', NULL, 45, 48, FALSE
FROM books b WHERE b.book_code = 'REV'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 13, 'BERAPA KALI DAN PERBANDINGAN – Perbandingan', NULL, 49, 57, FALSE
FROM books b WHERE b.book_code = 'REV'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 14, 'BANGUN – Luas', NULL, 58, 62, FALSE
FROM books b WHERE b.book_code = 'REV'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 15, 'BANGUN – Keliling', NULL, 63, 65, FALSE
FROM books b WHERE b.book_code = 'REV'
ON CONFLICT (book_id, topic_number) DO NOTHING;
INSERT INTO book_topics (book_id, topic_number, title_id, title_en, start_page, end_page, is_ehb_section)
SELECT b.id, 16, 'VOLUME BANGUN – Bagaimana mencari Volume Bangun?', NULL, 66, NULL, FALSE
FROM books b WHERE b.book_code = 'REV'
ON CONFLICT (book_id, topic_number) DO NOTHING;
