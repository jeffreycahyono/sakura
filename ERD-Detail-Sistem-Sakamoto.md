# 🗄️ Spesifikasi ERD & Skema Basis Data Terperinci
## Sistem Informasi Pelaporan Belajar & Operasional Sakamoto Center (TKI & KBP)

**Dokumen Acuan**: 
* [business-requirements.md](file:///home/albertus/sandbox/Sakamoto%20Vanny/business-requirements.md)
* [Analisis-Monthly-Report-Leandra.md](file:///home/albertus/sandbox/Sakamoto%20Vanny/Analisis-Monthly-Report-Leandra.md)
* [Sistem-Kupon-dan-Sertifikasi-Sakamoto.md](file:///home/albertus/sandbox/Sakamoto%20Vanny/Sistem-Kupon-dan-Sertifikasi-Sakamoto.md)

---

## 1. Arsitektur Data & Standar Konvensi

Basis data dirancang menggunakan mesin relasional **PostgreSQL 15+** dengan dukungan JSONB, UUIDv4, dan penanganan zona waktu presisi (*Timestamptz* / `Asia/Jakarta`).

### Standar Penamaan & Konvensi Teknis:
1. **Identifier**: Seluruh nama tabel dan kolom menggunakan format `snake_case` jamak (*plural* untuk tabel, *singular* untuk kolom).
2. **Primary Key (PK)**: Seluruh tabel menggunakan `id UUID DEFAULT gen_random_uuid() PRIMARY KEY`.
3. **Foreign Key (FK)**: Format `<singular_table_name>_id` yang mereferensikan `id` pada tabel induk.
4. **Isolasi Multi-Cabang (Multi-Tenancy)**: Tabel transaksi dan operasional memuat kolom `branch_id` untuk memastikan isolasi data antar cabang (JMC Kopo TKI vs. KBP) serta kepatuhan hak akses.
5. **Audit Trails**: Tabel utama wajib memiliki `created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP` dan `updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP`.

---

## 2. Diagram Hubungan Entitas Menyeluruh (*Entity-Relationship Diagram*)

```mermaid
erDiagram
    BRANCHES ||--o{ ROOMS : has
    BRANCHES ||--o{ USERS : employs
    BRANCHES ||--o{ STUDENTS : registers
    BRANCHES ||--o{ CLASS_SESSIONS : conducts
    
    USERS ||--o{ USER_ROLES : assigned
    ROLES ||--o{ USER_ROLES : defines
    
    PARENTS ||--o{ PARENT_STUDENT_RELATIONS : links
    STUDENTS ||--o{ PARENT_STUDENT_RELATIONS : belongs_to
    
    CURRICULUM_LEVELS ||--o{ BOOKS : categorizes
    BOOKS ||--o{ BOOK_TOPICS : contains
    
    STUDENTS ||--o{ STUDENT_ENROLLMENT_PACKAGES : purchases
    STUDENTS ||--o{ STUDENT_COUPON_LEDGER : accumulates
    STUDENTS ||--o{ GRADE_CERTIFICATE_MILESTONES : tracks
    
    USERS ||--o{ CLASS_SESSIONS : teaches
    ROOMS ||--o{ CLASS_SESSIONS : hosts
    CLASS_SESSIONS ||--o{ CLASS_ATTENDANCES : records
    STUDENTS ||--o{ CLASS_ATTENDANCES : attends
    STUDENTS ||--o{ RESCHEDULE_REQUESTS : requests
    
    STUDENTS ||--o{ STUDENT_BOOK_PROGRESS : completes
    BOOKS ||--o{ STUDENT_BOOK_PROGRESS : evaluated_on
    USERS ||--o{ STUDENT_BOOK_PROGRESS : grades
    
    STUDENTS ||--o{ MONTHLY_REPORTS : receives
    USERS ||--o{ MONTHLY_REPORTS : authors
    MONTHLY_REPORTS ||--o{ MONTHLY_REPORT_ASPECT_RATINGS : assesses
    MONTHLY_REPORTS ||--o{ MONTHLY_REPORT_BOOK_ITEMS : details
    MONTHLY_REPORTS ||--o{ MONTHLY_REPORT_TARGETS : sets
    
    STUDENTS ||--o{ REWARD_POINTS_LEDGER : earns
    REWARD_ITEMS ||--o{ REWARD_REDEMPTIONS : provides
    STUDENTS ||--o{ REWARD_REDEMPTIONS : redeems
    
    MONTHLY_REPORTS ||--o{ REPORT_ACCESS_TOKENS : generates
```

---

## 3. Kamus Data Terperinci (*Complete Data Dictionary*)

Berikut adalah spesifikasi teknis lengkap dari seluruh tabel, kolom, tipe data, batasan (*constraints*), dan indeks.

---

### DOMAIN 1: Keorganisasian, Multi-Cabang & Otorisasi Pengguna (RBAC)

#### 1. Tabel `branches`
Menyimpan identitas cabang bimbingan belajar Sakamoto.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID unik cabang |
| `branch_code` | `VARCHAR(20)` | `NOT NULL, UNIQUE` | Kode unik cabang (misal: `TKI`, `KBP`) |
| `name` | `VARCHAR(100)` | `NOT NULL` | Nama lengkap cabang (misal: `Sakamoto JMC Kopo TKI`) |
| `address` | `TEXT` | `NOT NULL` | Alamat lengkap fisik center |
| `phone_number` | `VARCHAR(25)` | `NOT NULL` | Nomor telepon resmi center |
| `whatsapp_number` | `VARCHAR(25)` | `NOT NULL` | Nomor WhatsApp bot/admin resmi |
| `center_director_name` | `VARCHAR(100)` | `NOT NULL` | Nama penanggung jawab cabang (misal: `Ms. Vanny`) |
| `director_signature_url` | `TEXT` | `NULLABLE` | URL berkas gambar tanda tangan resmi direktur |
| `is_active` | `BOOLEAN` | `NOT NULL, DEFAULT true` | Status keaktifan operasional cabang |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu pencatatan |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu pembaruan terakhir |

* **Indeks**: `idx_branches_code (branch_code)`

---

#### 2. Tabel `rooms`
Menyimpan data fisik ruangan belajar di setiap cabang untuk pembatasan kapasitas kursi.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID unik ruangan |
| `branch_id` | `UUID` | `NOT NULL, FK -> branches(id)` | Cabang pemilik ruangan |
| `room_name` | `VARCHAR(50)` | `NOT NULL` | Nama ruangan (misal: `Ruang Sakura`, `Ruang Utama`) |
| `max_capacity` | `INT` | `NOT NULL, DEFAULT 5` | Kapasitas batas fisik (Sakamoto baku: 5 siswa) |
| `is_active` | `BOOLEAN` | `NOT NULL, DEFAULT true` | Status ketersediaan ruangan |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu dibuat |

* **Indeks**: `idx_rooms_branch (branch_id)`

---

#### 3. Tabel `roles`
Master peran pengguna sistem.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(30)` | `PK` | Nama kode role (`SUPER_ADMIN`, `BRANCH_ADMIN`, `TEACHER`, `PARENT`) |
| `description` | `VARCHAR(150)` | `NOT NULL` | Deskripsi wewenang peran |

*Data Baku*:
* `SUPER_ADMIN` : Center Owner (Akses penuh lintas cabang TKI & KBP)
* `BRANCH_ADMIN` : Front Office / Administrator Cabang (Kasir, Presensi, Verifikasi Rapor)
* `TEACHER` : Guru Pengajar Pembimbing (Input nilai, aspek belajar, draf narasi AI)
* `PARENT` : Wali Murid (Melihat rapor anak via magic link / OTP)

---

#### 4. Tabel `users`
Menyimpan akun pengguna internal center (Owner, Admin, Guru).

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID pengguna unik |
| `branch_id` | `UUID` | `NULLABLE, FK -> branches(id)` | Cabang utama penugasan (`NULL` jika Super Admin) |
| `email` | `VARCHAR(100)` | `NOT NULL, UNIQUE` | Alamat email login |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | Hash kredensial sandi (Argon2id / Bcrypt) |
| `full_name` | `VARCHAR(100)` | `NOT NULL` | Nama lengkap resmi (misal: `Marlinne`) |
| `nickname` | `VARCHAR(50)` | `NOT NULL` | Nama panggilan ramah murid (misal: `Ms. Marlinne`) |
| `phone_number` | `VARCHAR(25)` | `NOT NULL` | Nomor WhatsApp aktif |
| `teacher_signature_url` | `TEXT` | `NULLABLE` | URL berkas gambar tanda tangan digital guru |
| `can_backup_other_center` | `BOOLEAN` | `NOT NULL, DEFAULT false` | Izin otorisasi mengajar murid center lain (Mode Backup) |
| `is_active` | `BOOLEAN` | `NOT NULL, DEFAULT true` | Status keaktifan pegawai |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu dibuat |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu pembaruan |

* **Indeks**: `idx_users_email (email)`, `idx_users_branch (branch_id)`

---

#### 5. Tabel `user_roles`
Tabel penghubung pengguna dengan peran yang diembannya.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `user_id` | `UUID` | `NOT NULL, FK -> users(id) ON DELETE CASCADE` | ID pengguna |
| `role_id` | `VARCHAR(30)` | `NOT NULL, FK -> roles(id) ON DELETE RESTRICT` | ID peran |

* **Primary Key Komposit**: `PRIMARY KEY (user_id, role_id)`

---

### DOMAIN 2: Master Siswa, Orang Tua & Penjadwalan

#### 6. Tabel `parents`
Menyimpan identitas akun wali murid.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID orang tua |
| `full_name` | `VARCHAR(100)` | `NOT NULL` | Nama lengkap wali murid (misal: `Angelia`) |
| `whatsapp_number` | `VARCHAR(25)` | `NOT NULL, UNIQUE` | Nomor WhatsApp login / penerima magic link |
| `email` | `VARCHAR(100)` | `NULLABLE` | Alamat email alternatif |
| `address` | `TEXT` | `NULLABLE` | Alamat domisili tempat tinggal |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu registrasi |

* **Indeks**: `idx_parents_wa (whatsapp_number)`

---

#### 7. Tabel `students`
Menyimpan profil lengkap siswa bimbingan belajar Sakamoto.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID unik siswa |
| `branch_id` | `UUID` | `NOT NULL, FK -> branches(id)` | Cabang pendaftaran |
| `nis` | `VARCHAR(30)` | `NOT NULL, UNIQUE` | Nomor Induk Siswa Sakamoto (misal: `SS070280002`) |
| `full_name` | `VARCHAR(100)` | `NOT NULL` | Nama lengkap resmi anak (misal: `Leandra Mathilda Kaurrany`) |
| `nickname` | `VARCHAR(50)` | `NOT NULL` | Nama panggilan akrab (misal: `Rara`) |
| `gender` | `CHAR(1)` | `NOT NULL, CHECK (gender IN ('L', 'P'))` | Jenis kelamin: `L` (Laki-laki) / `P` (Perempuan) |
| `birth_date` | `DATE` | `NOT NULL` | Tanggal lahir anak |
| `formal_school` | `VARCHAR(100)` | `NULLABLE` | Asal sekolah formal anak |
| `formal_grade` | `VARCHAR(30)` | `NOT NULL` | Jenjang kelas formal (misal: `Grade 4`) |
| `language_preference` | `VARCHAR(10)` | `NOT NULL, DEFAULT 'ID', CHECK (language_preference IN ('ID', 'EN'))` | Versi bahasa rapor & modul (`ID` = Indonesia, `EN` = English) |
| `enrollment_type` | `VARCHAR(20)` | `NOT NULL, DEFAULT 'REGULAR', CHECK (enrollment_type IN ('REGULAR', 'HAPPY_HOUR'))` | Tipe paket pendaftaran |
| `status` | `VARCHAR(20)` | `NOT NULL, DEFAULT 'ACTIVE', CHECK (status IN ('ACTIVE', 'ON_LEAVE', 'GRADUATED', 'INACTIVE'))` | Status keaktifan siswa |
| `primary_teacher_id` | `UUID` | `NULLABLE, FK -> users(id)` | Guru pembimbing tetap (misal: `Ms. Marlinne`) |
| `reward_point_balance`| `INT` | `NOT NULL, DEFAULT 0` | Saldo poin dompet gamifikasi anak saat ini |
| `join_date` | `DATE` | `NOT NULL` | Tanggal pertama kali terdaftar masuk |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu dibuat |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu pembaruan |

* **Indeks**: `idx_students_nis (nis)`, `idx_students_branch_status (branch_id, status)`

---

#### 8. Tabel `parent_student_relations`
Menghubungkan orang tua dengan banyak anak (mendukung fitur kakak-beradik / *multi-child switcher*).

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID relasi |
| `parent_id` | `UUID` | `NOT NULL, FK -> parents(id) ON DELETE CASCADE` | ID orang tua |
| `student_id` | `UUID` | `NOT NULL, FK -> students(id) ON DELETE CASCADE` | ID siswa |
| `relationship_type` | `VARCHAR(20)` | `NOT NULL, DEFAULT 'MOTHER'` | Jenis hubungan (`FATHER`, `MOTHER`, `GUARDIAN`) |

* **Indeks Unik**: `UNIQUE (parent_id, student_id)`

---

#### 9. Tabel `student_recurring_schedules`
Menyimpan alokasi jadwal mingguan tetap siswa.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID jadwal |
| `student_id` | `UUID` | `NOT NULL, FK -> students(id) ON DELETE CASCADE` | ID siswa |
| `teacher_id` | `UUID` | `NOT NULL, FK -> users(id)` | Guru pengajar |
| `room_id` | `UUID` | `NOT NULL, FK -> rooms(id)` | Ruangan belajar |
| `day_of_week` | `INT` | `NOT NULL, CHECK (day_of_week BETWEEN 1 AND 7)` | 1 = Senin, 2 = Selasa, ..., 6 = Sabtu |
| `start_time` | `TIME` | `NOT NULL` | Waktu mulai kelas (misal: `14:00:00`) |
| `end_time` | `TIME` | `NOT NULL` | Waktu berakhir kelas (misal: `15:00:00`) |
| `is_active` | `BOOLEAN` | `NOT NULL, DEFAULT true` | Status keaktifan alokasi |

* **Indeks**: `idx_schedules_slot (teacher_id, day_of_week, start_time)`

---

### DOMAIN 3: Kurikulum Sakamoto, Modul Buku & Silabus Submateri

#### 10. Tabel `curriculum_levels`
Jenjang tingkatan kurikulum Sakamoto.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(20)` | `PK` | Kode tingkatan (`TK`, `SD`, `SMP`) |
| `level_name` | `VARCHAR(50)` | `NOT NULL` | Nama tingkatan |
| `order_index` | `INT` | `NOT NULL` | Urutan penataan |

---

#### 11. Tabel `books`
Master katalog modul buku fisik resmi kurikulum Sakamoto.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID unik modul buku |
| `curriculum_level_id` | `VARCHAR(20)` | `NOT NULL, FK -> curriculum_levels(id)` | Jenjang (`TK`, `SD`, `SMP`) |
| `book_code` | `VARCHAR(30)` | `NOT NULL, UNIQUE` | Kode modul resmi (misal: `HCF-01`, `LCM-01`, `WHN-14`) |
| `title` | `VARCHAR(100)` | `NOT NULL` | Judul materi modul (misal: `Factors`, `Multiples`, `Whole Number`) |
| `grade_target` | `VARCHAR(20)` | `NOT NULL` | Target jenjang kelas (misal: `Grade 4`) |
| `is_star_book` | `BOOLEAN` | `NOT NULL, DEFAULT false` | `true` = Buku Bintang pengayaan; `false` = Buku Reguler standar |
| `sequence_order` | `INT` | `NOT NULL` | Urutan kurikulum roadmap pengerjaan buku |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu dibuat |

* **Indeks**: `idx_books_code (book_code)`, `idx_books_grade (grade_target)`

---

#### 12. Tabel `book_topics`
Menyimpan daftar rincian submateri / bab pada setiap modul buku (seperti yang tampil pada seksi buku berstatus PROSES di Rapor Leandra).

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID submateri |
| `book_id` | `UUID` | `NOT NULL, FK -> books(id) ON DELETE CASCADE` | ID modul buku induk |
| `topic_number` | `INT` | `NOT NULL` | Nomor urut bab materi (1, 2, 3, ...) |
| `title_id` | `VARCHAR(150)` | `NOT NULL` | Judul materi bahasa Indonesia (misal: *Kelipatan Persekutuan Terkecil*) |
| `title_en` | `VARCHAR(150)` | `NULLABLE` | Judul materi bahasa Inggris (misal: *Least Common Multiple*) |

* **Indeks**: `idx_topics_book (book_id, topic_number)`

---

### DOMAIN 4: Paket Belajar, Finansial & Ledger Kupon Sertifikat

#### 13. Tabel `student_enrollment_packages`
Mencatat paket kursus yang diambil siswa per periode bulan.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID unik paket pendaftaran |
| `student_id` | `UUID` | `NOT NULL, FK -> students(id)` | ID siswa |
| `branch_id` | `UUID` | `NOT NULL, FK -> branches(id)` | Cabang penagihan |
| `period_month` | `INT` | `NOT NULL, CHECK (period_month BETWEEN 1 AND 12)` | Bulan paket (1–12) |
| `period_year` | `INT` | `NOT NULL` | Tahun kalender paket (misal: `2026`) |
| `package_type` | `VARCHAR(30)` | `NOT NULL, CHECK (package_type IN ('STANDARD_8', 'DOUBLE_16', 'LEAVE_ABSENCE'))` | Jenis paket kursus |
| `sessions_quota` | `INT` | `NOT NULL, DEFAULT 8` | Kuota hak pertemuan (8 sesi / 16 sesi / 0 sesi cuti) |
| `tuition_fee` | `DECIMAL(12,2)` | `NOT NULL` | Biaya paket (misal: Rp 600.000 / Rp 100.000) |
| `is_paid` | `BOOLEAN` | `NOT NULL, DEFAULT false` | Status pelunasan kasir |
| `paid_at` | `TIMESTAMPTZ` | `NULLABLE` | Tanggal pelunasan |
| `coupons_awarded` | `INT` | `NOT NULL, DEFAULT 0` | Kupon yang berhak diperoleh (1 kupon / 2 kupon / 0 kupon) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu dibuat |

* **Indeks**: `idx_packages_student_period (student_id, period_year, period_month)`

---

#### 14. Tabel `student_coupon_ledger`
Buku besar mutasi kupon resmi untuk syarat kelulusan sertifikat tingkat Sakamoto Pusat.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID transaksi kupon |
| `student_id` | `UUID` | `NOT NULL, FK -> students(id)` | ID siswa |
| `package_id` | `UUID` | `NOT NULL, FK -> student_enrollment_packages(id)` | Sumber paket kursus pemicu kupon |
| `academic_year` | `VARCHAR(15)` | `NOT NULL` | Siklus tahun ajaran sertifikasi (misal: `2026/2027`) |
| `grade_level` | `VARCHAR(20)` | `NOT NULL` | Jenjang grade anak saat kupon diterbitkan (misal: `Grade 4`) |
| `coupon_units` | `INT` | `NOT NULL, CHECK (coupon_units > 0)` | Jumlah kupon bertambah (+1 atau +2) |
| `issued_date` | `DATE` | `NOT NULL` | Tanggal perolehan kupon |
| `notes` | `VARCHAR(150)` | `NULLABLE` | Catatan administratif |

* **Indeks**: `idx_coupons_student_grade (student_id, academic_year, grade_level)`

---

#### 15. Tabel `grade_certificate_milestones`
Memantau kemajuan siswa menuju syarat penerbitan sertifikat resmi Sakamoto Pusat.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID milestone |
| `student_id` | `UUID` | `NOT NULL, FK -> students(id)` | ID siswa |
| `grade_level` | `VARCHAR(20)` | `NOT NULL` | Jenjang grade yang dinilai (misal: `Grade 4`) |
| `months_enrolled` | `INT` | `NOT NULL, DEFAULT 0` | Durasi bulan belajar aktif yang telah dilalui |
| `coupons_collected`| `INT` | `NOT NULL, DEFAULT 0` | Akumulasi kupon aktif (Syarat min. 8) |
| `regular_books_done`| `INT` | `NOT NULL, DEFAULT 0` | Jumlah buku reguler tuntas (Syarat min. 10) |
| `star_books_done` | `INT` | `NOT NULL, DEFAULT 0` | Jumlah buku bintang tuntas (Syarat min. 1) |
| `verification_status`| `VARCHAR(30)`| `NOT NULL, DEFAULT 'IN_PROGRESS', CHECK (verification_status IN ('IN_PROGRESS', 'ELIGIBLE', 'PENDING_ADMIN_VERIFICATION', 'SUBMITTED_TO_HEADQUARTER', 'CERTIFIED'))` | Status sertifikat resmi |
| `notes` | `TEXT` | `NULLABLE` | Catatan (misal: *"Status sertifikat menunggu verifikasi admin."*) |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu pembaruan |

* **Indeks Unik**: `UNIQUE (student_id, grade_level)`

---

### DOMAIN 5: Presensi Harian, Kuota Sesi & Reschedule Engine

#### 16. Tabel `class_sessions`
Mencatat jadwal riil kelas harian yang dibuka di center.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID sesi kelas |
| `branch_id` | `UUID` | `NOT NULL, FK -> branches(id)` | Cabang pelaksanaan |
| `teacher_id` | `UUID` | `NOT NULL, FK -> users(id)` | Guru pengajar di kelas |
| `room_id` | `UUID` | `NOT NULL, FK -> rooms(id)` | Ruangan kelas |
| `session_date` | `DATE` | `NOT NULL` | Tanggal pelaksanaan kelas |
| `start_time` | `TIME` | `NOT NULL` | Waktu mulai kelas |
| `end_time` | `TIME` | `NOT NULL` | Waktu selesai kelas |
| `max_capacity` | `INT` | `NOT NULL, DEFAULT 5` | Kuota kursi guru (Ketat maks. 5 anak) |
| `enrolled_count` | `INT` | `NOT NULL, DEFAULT 0` | Jumlah siswa yang terdaftar di sesi ini |

* **Indeks**: `idx_sessions_date_teacher (session_date, teacher_id)`

---

#### 17. Tabel `class_attendances`
Mencatat presensi kehadiran siswa per sesi dengan **4 Kategori Sesi Baku Rapor Leandra**.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID presensi |
| `class_session_id` | `UUID` | `NOT NULL, FK -> class_sessions(id) ON DELETE CASCADE` | ID sesi kelas |
| `student_id` | `UUID` | `NOT NULL, FK -> students(id)` | ID siswa |
| `attendance_status`| `VARCHAR(20)` | `NOT NULL, CHECK (attendance_status IN ('ATTENDED', 'ABSENT', 'EXCUSED'))` | Status presensi fisik di kelas |
| `session_category` | `VARCHAR(30)` | `NOT NULL, CHECK (session_category IN ('REGULAR_MONTHLY', 'ADVANCE_CICIL', 'MAKEUP_SUSULAN', 'EXPIRED_HANGUS'))` | **4 Kategori Sesi**: Bulan Ini / Cicil / Susulan / Hangus |
| `uniform_worn` | `BOOLEAN` | `NOT NULL, DEFAULT false` | `true` jika memakai seragam Sakamoto (+3 poin) |
| `correct_sheets_count`| `INT` | `NOT NULL, DEFAULT 0` | Jumlah lembar latihan benar (+1 poin per lembar) |
| `points_awarded` | `INT` | `NOT NULL, DEFAULT 0` | Total poin di sesi ini: `(uniform_worn ? 3 : 0) + correct_sheets_count` |
| `recorded_by_user_id` | `UUID` | `NOT NULL, FK -> users(id)` | Guru atau admin yang mencatat |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu presensi dicatat |

* **Indeks**: `idx_attendances_student_date (student_id, session_category)`

---

#### 18. Tabel `reschedule_requests`
Mengelola pengajuan jadwal pengganti dari orang tua siswa.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID pengajuan |
| `student_id` | `UUID` | `NOT NULL, FK -> students(id)` | ID siswa |
| `original_session_id`| `UUID` | `NOT NULL, FK -> class_sessions(id)` | Sesi awal yang berhalangan hadir |
| `target_session_id` | `UUID` | `NOT NULL, FK -> class_sessions(id)` | Sesi pengganti yang dituju |
| `requested_by_parent_id`| `UUID`| `NOT NULL, FK -> parents(id)` | ID orang tua pemohon |
| `reason` | `TEXT` | `NULLABLE` | Alasan permohonan penggantian jadwal |
| `status` | `VARCHAR(20)` | `NOT NULL, DEFAULT 'APPROVED', CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'))` | Status pengajuan |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu pengajuan |

* **Indeks**: `idx_reschedules_student_month (student_id, created_at)`

---

### DOMAIN 6: Pelaporan Dua Jalur (Dual-Track Progress Reporting)

#### 19. Tabel `student_book_progress` (JALUR 1: Progres Per-Buku)
Mencatat pengerjaan dan kelulusan setiap modul buku fisik secara individual.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID pengerjaan buku |
| `student_id` | `UUID` | `NOT NULL, FK -> students(id)` | ID siswa |
| `book_id` | `UUID` | `NOT NULL, FK -> books(id)` | ID modul buku |
| `teacher_id` | `UUID` | `NOT NULL, FK -> users(id)` | Guru yang mengoreksi dan menginput |
| `status` | `VARCHAR(20)` | `NOT NULL, CHECK (status IN ('IN_PROGRESS', 'COMPLETED', 'REMEDIAL_REVIEW'))` | Status pengerjaan buku |
| `started_at` | `DATE` | `NOT NULL` | Tanggal mulai belajar buku ini |
| `completed_at` | `DATE` | `NULLABLE` | Tanggal lulus evaluasi akhir modul |
| `ehb_score` | `INT` | `NULLABLE, CHECK (ehb_score BETWEEN 0 AND 100)` | Nilai kuantitatif tes EHB (KKM $\ge 70$) |
| `is_passed` | `BOOLEAN` | `NOT NULL, DEFAULT false` | `true` jika `ehb_score >= 70` |
| `teacher_notes` | `TEXT` | `NULLABLE` | Catatan kendala konsep pada buku tersebut |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu input data |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu pembaruan |

* **Indeks**: `idx_book_progress_student (student_id, status)`

---

#### 20. Tabel `monthly_reports` (JALUR 2: Rapor Bulanan Terpadu 3-Halaman)
Tabel utama penyimpan dokumen rapor bulanan komprehensif mengacu pada format resmi Rapor Leandra.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID unik dokumen rapor bulanan |
| `branch_id` | `UUID` | `NOT NULL, FK -> branches(id)` | Cabang penerbit rapor |
| `student_id` | `UUID` | `NOT NULL, FK -> students(id)` | ID siswa |
| `teacher_id` | `UUID` | `NOT NULL, FK -> users(id)` | Guru pembimbing penyusun rapor |
| `period_month` | `INT` | `NOT NULL, CHECK (period_month BETWEEN 1 AND 12)` | Bulan laporan (1–12, misal: `10`) |
| `period_year` | `INT` | `NOT NULL` | Tahun laporan (misal: `2026`) |
| `sessions_quota_total` | `INT` | `NOT NULL, DEFAULT 8` | Total kuota hak sesi bulan berjalan (`8 / 8`) |
| `sessions_attended_count`| `INT` | `NOT NULL, DEFAULT 0` | Total sesi yang dihadiri siswa |
| `sessions_cicil_count` | `INT` | `NOT NULL, DEFAULT 0` | Jumlah sesi kategori Cicil (misal: `5`) |
| `sessions_bulan_ini_count`| `INT`| `NOT NULL, DEFAULT 0` | Jumlah sesi kategori Bulan Ini (misal: `3`) |
| `sessions_susulan_count`| `INT` | `NOT NULL, DEFAULT 0` | Jumlah sesi kategori Susulan (misal: `0`) |
| `sessions_hangus_count` | `INT` | `NOT NULL, DEFAULT 0` | Jumlah sesi kategori Hangus (misal: `0`) |
| `books_studied_count` | `INT` | `NOT NULL, DEFAULT 0` | Jumlah buku yang dipelajari bulan ini (misal: `2`) |
| `books_completed_count` | `INT` | `NOT NULL, DEFAULT 0` | Jumlah buku tuntas bulan ini (misal: `1`) |
| `points_earned_month` | `INT` | `NOT NULL, DEFAULT 0` | Poin gamifikasi perolehan bulan ini (misal: `17`) |
| `points_balance_snapshot`| `INT` | `NOT NULL, DEFAULT 0` | Snapshot saldo dompet poin siap tukar (misal: `226`) |
| `teacher_evaluation_narrative`| `TEXT`| `NOT NULL` | Catatan perkembangan belajar bulan ini (paragraf naratif guru) |
| `message_to_parents` | `TEXT` | `NOT NULL` | Pesan apresiasi guru untuk orang tua |
| `status` | `VARCHAR(20)` | `NOT NULL, DEFAULT 'DRAFT', CHECK (status IN ('DRAFT', 'REVIEWED', 'PUBLISHED', 'READ'))` | Siklus hidup status dokumen |
| `verification_token` | `VARCHAR(64)` | `NOT NULL, UNIQUE` | Token kriptografi acak untuk magic link & QR code |
| `pdf_storage_url` | `TEXT` | `NULLABLE` | URL berkas PDF final yang disimpan di cloud storage |
| `published_at` | `TIMESTAMPTZ` | `NULLABLE` | Tanggal resmi diotorisasi terbit oleh admin |
| `first_read_at` | `TIMESTAMPTZ` | `NULLABLE` | Stempel waktu pertama kali orang tua membuka rapor |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu dibuat |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu pembaruan |

* **Indeks Unik**: `UNIQUE (student_id, period_year, period_month)`
* **Indeks**: `idx_reports_token (verification_token)`, `idx_reports_status (status)`

---

#### 21. Tabel `monthly_report_aspect_ratings`
Menyimpan penilaian **5 Aspek Belajar Baku Taksonomi** Sakamoto.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID penilaian aspek |
| `monthly_report_id`| `UUID` | `NOT NULL, FK -> monthly_reports(id) ON DELETE CASCADE` | ID rapor bulanan |
| `aspect_key` | `VARCHAR(30)` | `NOT NULL, CHECK (aspect_key IN ('KNOWLEDGE', 'COMPREHENSION', 'APPLICATION', 'ANALYSIS', 'ACCURACY'))` | 5 Pilar Aspek Belajar Sakamoto |
| `predicate` | `VARCHAR(30)` | `NOT NULL, CHECK (predicate IN ('EXCELLENT', 'VERY_GOOD', 'GOOD', 'FAIR', 'NEED_IMPROVEMENT'))` | 5 Tingkat Predikat Baku |
| `notes` | `TEXT` | `NULLABLE` | Catatan observasi spesifik |

* **Indeks Unik**: `UNIQUE (monthly_report_id, aspect_key)`

---

#### 22. Tabel `monthly_report_book_items`
Menghubungkan buku-buku yang dilaporkan pada rapor bulanan (baik yang TUNTAS maupun PROSES).

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID item buku rapor |
| `monthly_report_id` | `UUID` | `NOT NULL, FK -> monthly_reports(id) ON DELETE CASCADE` | ID rapor bulanan |
| `student_book_progress_id`| `UUID`| `NOT NULL, FK -> student_book_progress(id)` | Entri progres buku terkait |
| `status_in_report` | `VARCHAR(20)` | `NOT NULL, CHECK (status_in_report IN ('TUNTAS', 'PROSES'))` | Badge status yang tampil pada rapor |
| `ehb_score` | `INT` | `NULLABLE` | Nilai EHB yang ditampilkan (jika status TUNTAS) |

* **Indeks**: `idx_report_books (monthly_report_id)`

---

#### 23. Tabel `monthly_report_targets`
Menyimpan 3 butir target terstruktur bulan depan (Target 1, Target 2, Target 3).

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID target |
| `monthly_report_id` | `UUID` | `NOT NULL, FK -> monthly_reports(id) ON DELETE CASCADE` | ID rapor bulanan |
| `target_order` | `INT` | `NOT NULL, CHECK (target_order BETWEEN 1 AND 3)` | Nomor urut target (1, 2, atau 3) |
| `target_description`| `VARCHAR(255)`| `NOT NULL` | Uraian target (misal: *Memperkuat hapalan perkalian*) |

* **Indeks Unik**: `UNIQUE (monthly_report_id, target_order)`

---

### DOMAIN 7: Gamifikasi & Dompet Poin Hadiah (Reward Points System)

#### 24. Tabel `reward_items`
Katalog merchandise dan hadiah fisik yang tersedia di center Sakamoto.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID hadiah |
| `branch_id` | `UUID` | `NOT NULL, FK -> branches(id)` | Cabang penyedia hadiah |
| `item_name` | `VARCHAR(100)` | `NOT NULL` | Nama hadiah (misal: *Kotak Pensil Sakamoto*, *Tas Ransel*) |
| `points_required` | `INT` | `NOT NULL, CHECK (points_required > 0)` | Syarat poin penukaran (misal: 150 poin) |
| `stock_quantity` | `INT` | `NOT NULL, DEFAULT 0` | Sisa kuantitas stok fisik di center |
| `image_url` | `TEXT` | `NULLABLE` | URL foto hadiah untuk katalog di portal ortu |
| `is_active` | `BOOLEAN` | `NOT NULL, DEFAULT true` | Status ketersediaan |

---

#### 25. Tabel `reward_points_ledger`
Buku besar seluruh mutasi perolehan dan penukaran poin gamifikasi siswa.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID transaksi poin |
| `student_id` | `UUID` | `NOT NULL, FK -> students(id)` | ID siswa |
| `attendance_id` | `UUID` | `NULLABLE, FK -> class_attendances(id)` | Presensi kelas pemicu (jika dari kelas) |
| `transaction_type` | `VARCHAR(30)` | `NOT NULL, CHECK (transaction_type IN ('EARN_UNIFORM', 'EARN_WORKSHEET', 'REDEEM_PRIZE', 'ADMIN_ADJUSTMENT'))` | Jenis transaksi poin |
| `points_amount` | `INT` | `NOT NULL` | Nilai mutasi (+3 seragam, +1 lembar, atau -N tukar hadiah) |
| `current_balance_after`| `INT` | `NOT NULL` | Saldo dompet poin siswa sesaat setelah mutasi |
| `notes` | `VARCHAR(150)` | `NULLABLE` | Catatan transaksi |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu pencatatan mutasi |

* **Indeks**: `idx_points_student (student_id, created_at)`

---

#### 26. Tabel `reward_redemptions`
Mencatat klaim fisik penukaran hadiah di meja front office center.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID penukaran |
| `student_id` | `UUID` | `NOT NULL, FK -> students(id)` | ID siswa penerima hadiah |
| `reward_item_id` | `UUID` | `NOT NULL, FK -> reward_items(id)` | ID merchandise yang ditukar |
| `points_spent` | `INT` | `NOT NULL` | Total poin yang didebet |
| `processed_by_user_id`| `UUID` | `NOT NULL, FK -> users(id)` | Admin center yang menyerahkan hadiah fisik |
| `redemption_date` | `DATE` | `NOT NULL` | Tanggal penyerahan barang |

---

### DOMAIN 8: Asistensi AI Co-Pilot, Akses Token & Audit Trail

#### 27. Tabel `report_access_tokens`
Menyimpan token aman magic link untuk akses instan tanpa kata sandi bagi orang tua via WhatsApp.

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID token |
| `monthly_report_id`| `UUID` | `NOT NULL, FK -> monthly_reports(id) ON DELETE CASCADE` | Rapor yang dituju |
| `parent_id` | `UUID` | `NOT NULL, FK -> parents(id)` | Orang tua penerima tautan |
| `token_hash` | `VARCHAR(64)` | `NOT NULL, UNIQUE` | String acak terenkripsi (SHA-256) |
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` | Masa berlaku tautan (misal: 6 bulan) |
| `access_count` | `INT` | `NOT NULL, DEFAULT 0` | Jumlah kali tautan telah dibuka |
| `last_accessed_at` | `TIMESTAMPTZ` | `NULLABLE` | Waktu terakhir dibuka |

* **Indeks**: `idx_access_token_hash (token_hash)`

---

#### 28. Tabel `ai_generation_logs`
Merekam jejak pemanggilan kecerdasan buatan (*Teacher Co-Pilot*) untuk evaluasi kepatuhan privasi (scrubbing PII).

| Nama Kolom | Tipe Data | Batasan / Constraint | Keterangan Bisnis |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK, DEFAULT gen_random_uuid()` | ID log pemanggilan AI |
| `teacher_id` | `UUID` | `NOT NULL, FK -> users(id)` | Guru yang memicu fitur AI |
| `student_id` | `UUID` | `NOT NULL, FK -> students(id)` | Siswa yang sedang dievaluasi |
| `anonymized_prompt` | `TEXT` | `NOT NULL` | Teks prompt yang telah disanitasi dari nama/kontak pribadi |
| `generated_draft` | `TEXT` | `NOT NULL` | Draf narasi yang dihasilkan oleh LLM |
| `final_edited_text`| `TEXT` | `NULLABLE` | Teks final setelah disunting personal oleh guru |
| `model_identifier` | `VARCHAR(50)` | `NOT NULL` | Versi model LLM (misal: `gemini-1.5-flash`) |
| `latency_ms` | `INT` | `NOT NULL` | Waktu inferensi dalam milidetik |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT CURRENT_TIMESTAMP` | Waktu pembuatan |

---

## 4. Snippet Skrip DDL SQL Siap Pakai (*Production-Ready Migration*)

Berikut adalah cuplikan kode skrip DDL SQL PostgreSQL untuk tabel-tabel inti pelaporan bulanan standar Leandra:

```sql
-- ENUM Kategori Aspek Belajar & Predikat Baku
CREATE TYPE aspect_category_enum AS ENUM (
    'KNOWLEDGE', 'COMPREHENSION', 'APPLICATION', 'ANALYSIS', 'ACCURACY'
);

CREATE TYPE predicate_rating_enum AS ENUM (
    'EXCELLENT', 'VERY_GOOD', 'GOOD', 'FAIR', 'NEED_IMPROVEMENT'
);

CREATE TYPE report_status_enum AS ENUM (
    'DRAFT', 'REVIEWED', 'PUBLISHED', 'READ'
);

CREATE TYPE session_category_enum AS ENUM (
    'REGULAR_MONTHLY', 'ADVANCE_CICIL', 'MAKEUP_SUSULAN', 'EXPIRED_HANGUS'
);

-- TABEL UTAMA RAPOR BULANAN (FORMAT LEANDRA 3-HALAMAN)
CREATE TABLE monthly_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    teacher_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    period_month INT NOT NULL CHECK (period_month BETWEEN 1 AND 12),
    period_year INT NOT NULL,
    
    -- Rekap Pertemuan 4 Kategori Sesi
    sessions_quota_total INT NOT NULL DEFAULT 8,
    sessions_attended_count INT NOT NULL DEFAULT 0,
    sessions_cicil_count INT NOT NULL DEFAULT 0,
    sessions_bulan_ini_count INT NOT NULL DEFAULT 0,
    sessions_susulan_count INT NOT NULL DEFAULT 0,
    sessions_hangus_count INT NOT NULL DEFAULT 0,
    
    -- Modul & Poin
    books_studied_count INT NOT NULL DEFAULT 0,
    books_completed_count INT NOT NULL DEFAULT 0,
    points_earned_month INT NOT NULL DEFAULT 0,
    points_balance_snapshot INT NOT NULL DEFAULT 0,
    
    -- Narasi Guru & Pesan Ortu
    teacher_evaluation_narrative TEXT NOT NULL,
    message_to_parents TEXT NOT NULL,
    
    -- Status & Keamanan
    status report_status_enum NOT NULL DEFAULT 'DRAFT',
    verification_token VARCHAR(64) NOT NULL UNIQUE,
    pdf_storage_url TEXT,
    published_at TIMESTAMPTZ,
    first_read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT uq_student_monthly_report UNIQUE (student_id, period_year, period_month)
);

-- TABEL 5 ASPEK BELAJAR BAKU DENGAN PREDIKAT
CREATE TABLE monthly_report_aspect_ratings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    monthly_report_id UUID NOT NULL REFERENCES monthly_reports(id) ON DELETE CASCADE,
    aspect_key aspect_category_enum NOT NULL,
    predicate predicate_rating_enum NOT NULL,
    notes TEXT,
    CONSTRAINT uq_report_aspect UNIQUE (monthly_report_id, aspect_key)
);

-- TABEL 3 TARGET BULAN DEPAN TERSTRUKTUR
CREATE TABLE monthly_report_targets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    monthly_report_id UUID NOT NULL REFERENCES monthly_reports(id) ON DELETE CASCADE,
    target_order INT NOT NULL CHECK (target_order BETWEEN 1 AND 3),
    target_description VARCHAR(255) NOT NULL,
    CONSTRAINT uq_report_target_order UNIQUE (monthly_report_id, target_order)
);
```
