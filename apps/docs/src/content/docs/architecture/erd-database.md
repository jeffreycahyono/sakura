---
title: "ERD & Skema Basis Data PostgreSQL"
description: "Spesifikasi Entity-Relationship Diagram (31 tabel, 7 domain) dan skema PostgreSQL 16+ dengan Row-Level Security."
---

**Sistem Informasi Operasional & Pelaporan Belajar Sakamoto Center (JMC Kopo TKI & KBP)**

---

## Informasi Dokumen

Dokumen ini merupakan spesifikasi rancangan basis data relasional (**PostgreSQL 16+**) yang dipisahkan secara khusus dari dokumen acuan bisnis [sistem-kerja-dan-aturan-bisnis-sakamoto.md](/business/business-rules/). Seluruh entitas, kolom (*fields*), tipe data, relasi kunci asing (*foreign keys*), indeks, serta batasan integritas dirancang agar siap ditranslasikan langsung ke migrasi SQL maupun ORM (*Prisma, Drizzle, SQLC, TypeORM*).

---

## Daftar Isi

1. [Konvensi Arsitektur PostgreSQL & Strategi Multi-Cabang (RLS)](#1-konvensi-arsitektur-postgresql--strategi-multi-cabang-rls)
2. [Definisi Tipe Data Kustom PostgreSQL (`ENUM`)](#2-definisi-tipe-data-kustom-postgresql-enum)
3. [Diagram Peta Relasi Global Lintas Domain (*Global ERD Overview*)](#3-diagram-peta-relasi-global-lintas-domain-global-erd-overview)
4. [Domain 1: Organisasi, Cabang & Pengguna (RBAC)](#4-domain-1-organisasi-cabang--pengguna-rbac)
5. [Domain 2: Master Orang Tua, Siswa, UPT & Mutasi Cabang](#5-domain-2-master-orang-tua-siswa-upt--mutasi-cabang)
6. [Domain 3: Master Kurikulum, Katalog Buku & Daftar Isi Submateri](#6-domain-3-master-kurikulum-katalog-buku--daftar-isi-submateri)
7. [Domain 4: Penjadwalan Guru-Sentris, Hari Libur, Reschedule & Presensi Sesi](#7-domain-4-penjadwalan-guru-sentris-hari-libur-reschedule--presensi-sesi)
8. [Domain 5: Progres Buku, Evaluasi Hasil Belajar (EHB) & Rapor Bulanan](#8-domain-5-progres-buku-evaluasi-hasil-belajar-ehb--rapor-bulanan)
9. [Domain 6: Paket Kursus, Invoice, Pelunasan, Cuti & Kupon Sertifikasi](#9-domain-6-paket-kursus-invoice-pelunasan-cuti--kupon-sertifikasi)
10. [Domain 7: Gamifikasi & Buku Besar Poin Hadiah (*Reward Points Ledger*)](#10-domain-7-gamifikasi--buku-besar-poin-hadiah-reward-points-ledger)
11. [Indeks Kinerja, *Partial Unique Indexes* & Kebijakan *Row-Level Security*](#11-indeks-kinerja-partial-unique-indexes--kebijakan-row-level-security)

---

## 1. Konvensi Arsitektur PostgreSQL & Strategi Multi-Cabang (RLS)

1. **Kunci Primer (`Primary Key`)**: Seluruh tabel utama menggunakan `UUID` dengan generator bawaan PostgreSQL `gen_random_uuid()` (atau UUIDv7 untuk urutan kronologis indeks B-Tree yang optimal).
2. **Penamaan Tabel & Kolom**: Menggunakan format `snake_case`, nama tabel berbentuk jamak (`branches`, `users`, `students`), dan kunci asing menggunakan pola `<singular_entity>_id` (atau nama peran eksplisit seperti `primary_teacher_id`, `actual_teacher_id`).
3. **Tipe Waktu, Zona Waktu Default (`Asia/Jakarta` / UTC+7) & Nominal Uang**:
   * **Standar Zona Waktu Default**: Seluruh waktu yang tertulis di aplikasi, dokumen PDF, dan notifikasi WhatsApp secara *default* menggunakan waktu **Jakarta (`Asia/Jakarta`, UTC+7 / WIB)** yang ditetapkan sebagai **konstanta global aplikasi** (belum memerlukan kolom `timezone` terpisah pada tabel `branches`). Pengguna pada antarmuka web/PWA tetap dapat mengaktifkan *toggle* opsional ke zona waktu perangkat lokalnya, sementara seluruh validasi aturan bisnis dan *scheduled jobs* di server tetap mengacu pada `Asia/Jakarta`.
   * **Format & Label Tampilan**: Menggunakan **format 24-jam secara seragam** baik untuk Bahasa Indonesia (`ID`) maupun English (`EN`) (contoh: `17:00 WIB`), dengan label zona waktu eksplisit (`WIB` atau zona lokal saat *toggle* aktif) pada *timestamp* & batas waktu kritis (invoice, audit log, notifikasi WA) serta tampilan ringkas pada slot jadwal rutin (`15:00–16:00`).
   * Waktu kejadian (*audit timestamps*): `TIMESTAMPTZ` (`TIMESTAMP WITH TIME ZONE`), selalu disimpan dalam **UTC** dan diformat pada lapisan presentasi (default `Asia/Jakarta` / WIB).
   * Tanggal kalender murni (tanggal lahir, tanggal sesi, hari libur): `DATE`.
   * Jam slot kelas (mis. `15:00` – `16:00` WIB): `TIME`.
   * Nominal mata uang Rupiah: `BIGINT` (menyimpan satuan Rupiah bulat, contoh `1850000`, bebas galat *floating-point*).
4. **Pemodelan Peran Pengguna (`SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, `TEACHER`, `PARENT`) & *Eager User Creation***:
   * Seluruh kredensial akun yang dapat *login* ke aplikasi disimpan secara terpusat di tabel **`users`** (terintegrasi dengan **Better Auth** via `auth_sessions`, `auth_accounts`, `auth_verifications`) dan dibedakan oleh kolom `role` (`user_role_enum`: `'SUPER_ADMIN'`, `'OWNER'`, `'BRANCH_ADMIN'`, `'TEACHER'`, `'PARENT'`).
   * **Audit & Mode *Login Sebagai* (Impersonation)**: Diimplementasikan melalui tabel `auth_sessions` (kolom `impersonated_user_id`, `impersonation_audit_log_id`, `impersonation_expires_at`), **`impersonation_audit_logs`** (append-only, ditutup saat `MANUAL_EXIT`/`SWITCHED_TARGET`/`EXPIRED`/`LOGOUT`/`TARGET_INACTIVE`), dan **`security_audit_logs`** (mencatat event login, logout, perubahan kata sandi, serta mutasi `IMPERSONATED_MUTATION`).
   * Tabel **`parents`** tetap dipisahkan sebagai entitas profil **keluarga (*household*)** dan pengelompokan kakak-beradik (*sibling*). Satu keluarga dapat memiliki **lebih dari satu akun login wali** (mis. Ibu, Ayah, Wali) melalui tabel penghubung **`parent_members`** (`UNIQUE (parent_id, user_id)`, *composite FK* `(parent_id, branch_id)` ke `parents`, serta *partial unique index* yang menjamin maksimal 1 `is_primary_contact = TRUE` per keluarga).
   * **Pola *Eager User Creation* (MVP 1)**: Setiap kali Admin mendaftarkan keluarga atau menambahkan akun wali baru (`PARENT`), backend otomatis membuat baris baru di `users` (`role = 'PARENT'`, `branch_id = parents.branch_id`, **`email_verified = Boolean(email)`** agar login Google OAuth2 langsung tertaut) dan baris di `parent_members` dalam satu transaksi. Atribut `full_name`, `phone_whatsapp`, dan `email` hanya disimpan di `users` (*Single Source of Truth*) untuk **mencegah *data drift***, sementara `parents` fokus pada atribut keluarga (`branch_id`, `family_label`, `phone_secondary`, `address`, `notes`) serta relasi ke `students` dan `invoices`.
5. **Isolasi Multi-Cabang (*Row-Level Tenancy*)**:
   * Tabel master kurikulum (`curriculum_grades`, `books`, `book_topics`, `assessment_aspects`) bersifat **global lintas cabang** (mengacu pada standar Sakamoto Pusat).
   * Seluruh tabel operasional memiliki kolom `branch_id UUID NOT NULL REFERENCES branches(id)` dan dilindungi oleh **PostgreSQL Row-Level Security (RLS)** sehingga `BRANCH_ADMIN` dan `TEACHER` hanya dapat membaca/memodifikasi baris milik cabangnya sendiri, sedangkan `OWNER` (`users.branch_id IS NULL`) memiliki akses lintas cabang.
6. **Penanganan Kapasitas Slot 5 Siswa (*Soft Cap + Admin Override*)**:
   * Batas 5 siswa per sesi per guru **bukanlah *hard constraint* yang memblokir database**, melainkan *soft cap* konfiguratif (`default_max_slot_capacity = 5`). Apabila pengisian jadwal reguler atau *reschedule* melampaui batas ini, antarmuka menampilkan peringatan (*warning*) kepada Admin dan menyimpan jejak persetujuan di kolom `is_capacity_override`, `capacity_override_by`, dan `capacity_override_reason`.

---

## 2. Definisi Tipe Data Kustom PostgreSQL (`ENUM`)

```sql
-- Peran pengguna aplikasi
CREATE TYPE user_role_enum AS ENUM ('OWNER', 'BRANCH_ADMIN', 'TEACHER', 'PARENT');

-- Relasi akun login wali dalam satu keluarga (parent_members)
CREATE TYPE parent_relationship_enum AS ENUM ('MOTHER', 'FATHER', 'GUARDIAN', 'OTHER');

-- Jenjang pendidikan formal
CREATE TYPE school_level_enum AS ENUM ('TK', 'SD', 'SMP');

-- Versi bahasa buku pengantar
CREATE TYPE book_language_enum AS ENUM ('ID', 'EN', 'BILINGUAL');

-- Tipe kelas pendaftaran
CREATE TYPE class_type_enum AS ENUM ('REGULAR', 'HAPPY_HOUR');

-- Siklus status keanggotaan siswa
CREATE TYPE student_status_enum AS ENUM ('ACTIVE', 'ON_LEAVE', 'INACTIVE', 'GRADUATED');

-- Klasifikasi kategori buku Sakamoto
CREATE TYPE book_category_enum AS ENUM (
    'REGULAR',
    'STAR_BOOK',
    'FUN_BOOK',
    'SERIOUS_BOOK',
    'BASIC',
    'STANDARD',
    'REVIEW'
);

-- Status pengerjaan modul buku oleh siswa
CREATE TYPE book_progress_status_enum AS ENUM ('IN_PROGRESS', 'COMPLETED', 'SKIPPED', 'REVIEWING');

-- 4 Kategori akuntansi presensi sesi Sakamoto
CREATE TYPE session_attendance_type_enum AS ENUM (
    'REGULAR_MONTHLY',
    'ADVANCE_CICIL',
    'MAKEUP_SUSULAN',
    'EXPIRED_HANGUS'
);

-- Alasan pengajuan reschedule
CREATE TYPE reschedule_reason_enum AS ENUM (
    'SICK_OR_PERMIT',
    'CENTER_HOLIDAY',
    'TEACHER_ABSENCE',
    'ADMIN_ADJUSTMENT'
);

-- Status alur permohonan reschedule
CREATE TYPE reschedule_status_enum AS ENUM ('PENDING', 'SCHEDULED', 'COMPLETED', 'CANCELLED');

-- Jenis tagihan invoice
CREATE TYPE invoice_type_enum AS ENUM (
    'REGISTRATION_AND_PACKAGE',
    'COURSE_PACKAGE',
    'LEAVE_FEE',
    'BOOK_LANGUAGE_SWITCH'
);

-- Status pembayaran invoice
CREATE TYPE invoice_status_enum AS ENUM ('DRAFT', 'UNPAID', 'PAID', 'OVERDUE', 'CANCELLED');

-- Metode pembayaran resmi center
CREATE TYPE payment_method_enum AS ENUM (
    'BANK_TRANSFER',
    'QRIS',
    'DEBIT_CARD',
    'CREDIT_CARD_EDC',
    'CASH'
);

-- Jenis program diskon / potongan biaya
CREATE TYPE discount_promo_type_enum AS ENUM (
    'MULTI_MONTH_PACKAGE',
    'HAPPY_HOUR',
    'GET_STUDENT_REFERRAL',
    'COMPETITION_WINNER',
    'SOCIAL_TESTIMONIAL',
    'MANUAL_PROMO'
);

-- 5 Predikat penilaian resmi Sakamoto
CREATE TYPE aspect_grade_enum AS ENUM (
    'EXCELLENT',
    'VERY_GOOD',
    'GOOD',
    'FAIR',
    'NEED_IMPROVEMENT'
);

-- Status publikasi rapor bulanan
CREATE TYPE report_status_enum AS ENUM ('DRAFT', 'PUBLISHED');

-- Status kelayakan dan penerbitan sertifikat tingkat tahunan
CREATE TYPE certificate_status_enum AS ENUM (
    'IN_PROGRESS',
    'ELIGIBLE_PENDING_ADMIN',
    'SUBMITTED_TO_HQ',
    'ISSUED',
    'FORFEITED_SKIPPED'
);

-- Jenis mutasi buku besar poin gamifikasi
CREATE TYPE reward_tx_type_enum AS ENUM (
    'EARN_UNIFORM',
    'EARN_WORKSHEET',
    'REDEEM_PRIZE',
    'DISCIPLINARY_PENALTY',
    'ADMIN_ADJUSTMENT'
);
```

---

## 3. Diagram Peta Relasi Global Lintas Domain (*Global ERD Overview*)

Diagram berikut memperlihatkan hubungan antar **31 tabel** di seluruh 7 domain sistem sebelum masuk ke rincian *fields* per domain.

> **Tips Navigasi:** Klik & geser (*drag*) diagram untuk scroll, gunakan tombol **`−` / `100%` / `+`** (atau **`Alt + Scroll`**, atau tombol keyboard **`+` / `-` / `0`** saat diagram fokus) untuk zoom, atau klik **`↗ Buka SVG di tab baru`** untuk menelusuri SVG penuh di tab baru.

```mermaid
erDiagram
    branches ||--o{ rooms : "memiliki_ruang"
    branches ||--o{ users : "menugaskan_staf"
    branches ||--o{ parents : "mencatat_wali"
    branches ||--o{ students : "menaungi_siswa"
    branches ||--o{ center_holidays : "menetapkan_libur"

    users ||--o| parents : "akun_login_wali"
    parents ||--o{ students : "memiliki_anak"
    users ||--o{ students : "guru_pembimbing_utama"
    students ||--o{ student_branch_transfers : "riwayat_mutasi"

    curriculum_grades ||--o{ books : "memuat_modul"
    curriculum_grades ||--o{ students : "tingkat_aktif"
    books ||--o{ book_topics : "memiliki_daftar_isi"

    users ||--o{ teacher_schedule_slots : "mengampu_slot"
    rooms |o--o{ teacher_schedule_slots : "lokasi_slot"
    students ||--o{ student_recurring_schedules : "jadwal_tetap"
    teacher_schedule_slots ||--o{ student_recurring_schedules : "diisi_siswa"
    students ||--o{ reschedule_requests : "mengajukan_reschedule"
    center_holidays |o--o{ reschedule_requests : "pengecualian_libur"

    students ||--o{ class_sessions : "menjalani_sesi"
    users ||--o{ class_sessions : "guru_pengajar_aktual"
    reschedule_requests |o--o| class_sessions : "realisasi_susulan"

    students ||--o{ student_book_enrollments : "mengambil_buku"
    books ||--o{ student_book_enrollments : "dipelajari"
    class_sessions ||--o{ session_book_progress : "mencatat_halaman"
    student_book_enrollments ||--o{ session_book_progress : "progres_harian"
    session_book_progress ||--o{ session_book_progress_topics : "mencakup_bab"
    book_topics ||--o{ session_book_progress_topics : "referensi_bab"
    student_book_enrollments ||--o{ ehb_attempts : "percobaan_tes_ehb"

    students ||--o{ monthly_reports : "menerima_rapor"
    users ||--o{ monthly_reports : "ditandatangani_guru_utama"
    monthly_reports ||--o{ monthly_report_book_items : "ringkasan_modul"
    monthly_reports ||--o{ monthly_report_aspect_ratings : "penilaian_5_aspek"
    assessment_aspects ||--o{ monthly_report_aspect_ratings : "definisi_aspek"
    monthly_reports ||--o{ monthly_report_targets : "target_bulan_depan"

    students ||--o{ invoices : "ditagih"
    invoices ||--o{ invoice_payments : "dibayar_melalui"
    invoices ||--o{ enrollment_packages : "mengaktifkan_kuota_paket"
    students ||--o{ student_leave_records : "mengambil_cuti"
    invoices |o--o| student_leave_records : "tagihan_cuti"
    invoices ||--o{ student_coupon_ledger : "mencetak_kupon_lunas"
    students ||--o{ grade_certificate_milestones : "progres_sertifikat"

    branches ||--o{ reward_catalog_items : "menyediakan_hadiah"
    students ||--o{ reward_points_ledger : "mutasi_poin"
    class_sessions |o--o{ reward_points_ledger : "poin_harian_sesi"
    reward_catalog_items |o--o{ reward_points_ledger : "penukaran_item"
```

---

## 4. Domain 1: Organisasi, Cabang & Pengguna (RBAC)

### 4.1 Diagram ERD Domain 1

```mermaid
erDiagram
    branches ||--o{ rooms : "memiliki"
    branches |o--o{ users : "menempatkan"

    branches {
        uuid id PK
        varchar code UK
        varchar name
        varchar legal_entity_name
        varchar bank_name
        varchar bank_account_number
        varchar bank_account_holder
        text address
        varchar phone_whatsapp
        text logo_url
        varchar director_name
        text director_signature_url
        smallint default_max_slot_capacity
        boolean show_ehb_numeric_score
        boolean restrict_top3_predicates
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    rooms {
        uuid id PK
        uuid branch_id FK
        varchar name
        school_level_enum dedicated_level
        smallint capacity
        boolean is_active
        timestamptz created_at
    }

    users {
        uuid id PK
        uuid branch_id FK
        user_role_enum role
        varchar email UK
        varchar phone_whatsapp UK
        text password_hash
        varchar full_name
        varchar nickname
        varchar teacher_specialization
        text signature_image_url
        boolean is_active
        timestamptz last_login_at
        timestamptz created_at
        timestamptz updated_at
    }
```

### 4.2 Spesifikasi Tabel Domain 1

#### 1. Tabel `branches` (Master Cabang Sakamoto Center)
Menyimpan identitas cabang, rekening penagihan resmi (mis. *CV Kreatif Tangkas Logika* di TKI), dan kebijakan tampilan lokal cabang.

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `code` | `VARCHAR(20)` | Ya | — | `UNIQUE`. Kode singkat cabang (contoh: `'TKI'`, `'KBP'`). |
| `name` | `VARCHAR(120)` | Ya | — | Nama resmi cabang pada kop rapor & invoice. |
| `legal_entity_name` | `VARCHAR(150)` | Tidak | `NULL` | Nama badan usaha resmi cabang (contoh: `'CV Kreatif Tangkas Logika'`). |
| `bank_name` | `VARCHAR(50)` | Tidak | `NULL` | Nama bank rekening resmi penagihan (contoh: `'BCA'`). |
| `bank_account_number` | `VARCHAR(40)` | Tidak | `NULL` | Nomor rekening tujuan transfer pada invoice. |
| `bank_account_holder` | `VARCHAR(150)` | Tidak | `NULL` | Nama pemilik rekening resmi. |
| `address` | `TEXT` | Tidak | `NULL` | Alamat fisik center. |
| `phone_whatsapp` | `VARCHAR(30)` | Tidak | `NULL` | Nomor WhatsApp resmi Admin cabang. |
| `logo_url` | `TEXT` | Tidak | `NULL` | *Canonical S3 object key* logo cabang di IDrive e2 (referensi `storage_objects.object_key`; diselesaikan menjadi *presigned URL* saat dibaca). |
| `director_name` | `VARCHAR(120)` | Tidak | `NULL` | Nama Center Director / Owner untuk pengesahan dokumen. |
| `director_signature_url` | `TEXT` | Tidak | `NULL` | *Canonical S3 object key* tanda tangan digital Center Director (referensi `storage_objects.object_key`). |
| `default_max_slot_capacity` | `SMALLINT` | Ya | `5` | `CHECK (> 0)`. Batas kuota standar siswa per sesi (*soft cap*, dapat di-*override* Admin). |
| `show_ehb_numeric_score` | `BOOLEAN` | Ya | `TRUE` | *Toggle* tampilan skor angka EHB di rapor (`TRUE` di TKI, `FALSE` di KBP). |
| `restrict_top3_predicates` | `BOOLEAN` | Ya | `FALSE` | Jika `TRUE`, form rapor membatasi opsi predikat ke `EXCELLENT`, `VERY_GOOD`, `GOOD` (preferensi KBP). |
| `is_active` | `BOOLEAN` | Ya | `TRUE` | Status aktif operasional cabang. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |
| `updated_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembaruan terakhir. |

#### 2. Tabel `rooms` (Master Ruangan Kelas Fisik)
Menyimpan daftar ruangan fisik per cabang (contoh di TKI: 1 ruang khusus TK dan 4 ruang SD/SMP).

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id) ON DELETE CASCADE`. |
| `name` | `VARCHAR(60)` | Ya | — | Nama ruangan (contoh: `'Ruang TK'`, `'Ruang SD 1'`). `UNIQUE (branch_id, name)`. |
| `dedicated_level` | `school_level_enum` | Tidak | `NULL` | Diisi `'TK'` bila ruangan dikhususkan eksklusif bagi murid TK. |
| `capacity` | `SMALLINT` | Ya | `5` | Kapasitas kursi fisik ruangan. |
| `is_active` | `BOOLEAN` | Ya | `TRUE` | Status ketersediaan ruangan. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |

#### 3. Tabel `users` (Akun Pengguna Terpadu: Owner, Admin, Guru & Orang Tua)
Menyatukan kredensial seluruh peran aplikasi (`OWNER`, `BRANCH_ADMIN`, `TEACHER`, dan `PARENT` sejak Fase 1 / MVP 1) serta menjadi *Single Source of Truth* untuk `full_name`, `email`, dan `phone_whatsapp`.

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Tidak | `NULL` | `FK -> branches(id)`. Wajib `NOT NULL` untuk `BRANCH_ADMIN` & `TEACHER`; bernilai `NULL` untuk `OWNER` lintas cabang maupun `PARENT` (cabang keluarga tercatat di `parents.branch_id`). `CHECK (role IN ('OWNER', 'PARENT') OR branch_id IS NOT NULL)`. |
| `role` | `user_role_enum` | Ya | — | Peran RBAC: `'OWNER'`, `'BRANCH_ADMIN'`, `'TEACHER'`, atau `'PARENT'`. |
| `email` | `VARCHAR(150)` | Tidak | `NULL` | `UNIQUE` (case-insensitive via `CITEXT` atau `LOWER(email)`). Untuk `PARENT`, boleh `NULL` saat awal didaftarkan Admin dan terisi saat *account linking* Google OAuth2 (Better Auth). |
| `phone_whatsapp` | `VARCHAR(30)` | Tidak | `NULL` | `UNIQUE`. Nomor WhatsApp utama untuk login OTP serta tujuan pengiriman invoice & link rapor (*Single Source of Truth*). |
| `password_hash` | `TEXT` | Tidak | `NULL` | Hash kata sandi (Argon2id / bcrypt); `NULL` jika memakai OTP / Magic Link. |
| `full_name` | `VARCHAR(150)` | Ya | — | Nama lengkap pengguna (contoh: `'Marlinne'`, `'Dina'`, `'Bella'`). |
| `nickname` | `VARCHAR(60)` | Tidak | `NULL` | Nama sapaan guru pada jadwal & rapor (contoh: `'Ms. Marlinne'`, `'Ms. Winna'`). |
| `teacher_specialization` | `VARCHAR(100)` | Tidak | `NULL` | Kelompok jenjang asuhan guru (contoh: `'TK'`, `'SD Grade 1-2'`, `'SD Grade 5-6 & SMP'`). |
| `signature_image_url` | `TEXT` | Tidak | `NULL` | *Canonical S3 object key* tanda tangan grafis guru untuk pencetakan PDF rapor (referensi `storage_objects.object_key`). |
| `is_active` | `BOOLEAN` | Ya | `TRUE` | Menonaktifkan akun staf yang resign tanpa menghapus histori rapor lama. |
| `last_login_at` | `TIMESTAMPTZ` | Tidak | `NULL` | Jejak waktu login terakhir. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |
| `updated_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembaruan terakhir. |

---

## 5. Domain 2: Master Orang Tua, Siswa, UPT & Mutasi Cabang

### 5.1 Diagram ERD Domain 2

```mermaid
erDiagram
    branches ||--o{ parents : "terdaftar_di"
    parents ||--|{ parent_members : "akun_login_wali"
    users ||--o{ parent_members : "identitas_login"
    parents ||--o{ students : "wali_dari"
    branches ||--o{ students : "cabang_aktif"
    users |o--o{ students : "guru_utama"
    curriculum_grades ||--o{ students : "tingkat_sakamoto"
    books |o--o{ students : "buku_awal_upt"
    students ||--o{ student_branch_transfers : "histori_mutasi"

    parents {
        uuid id PK
        uuid branch_id FK
        varchar family_label
        varchar phone_secondary
        text address
        text notes
        timestamptz created_at
        timestamptz updated_at
    }

    parent_members {
        uuid id PK
        uuid parent_id FK
        uuid user_id FK
        uuid branch_id FK
        parent_relationship_enum relationship
        boolean is_primary_contact
        boolean receive_wa_notifications
        timestamptz created_at
        timestamptz updated_at
    }

    students {
        uuid id PK
        uuid branch_id FK
        uuid parent_id FK
        uuid primary_teacher_id FK
        varchar nis UK
        varchar full_name
        varchar nickname
        char gender
        date birth_date
        varchar formal_school_name
        school_level_enum school_level
        varchar formal_school_grade
        uuid active_sakamoto_grade_id FK
        book_language_enum book_language
        class_type_enum class_type
        student_status_enum status
        date joined_date
        date upt_tested_at
        boolean is_upt_exempt
        text upt_notes
        uuid starting_book_id FK
        integer session_credit_balance
        integer reward_point_balance
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    student_branch_transfers {
        uuid id PK
        uuid student_id FK
        uuid from_branch_id FK
        uuid to_branch_id FK
        date transfer_date
        boolean remaining_packages_verified_zero
        uuid approved_by_user_id FK
        text notes
        timestamptz created_at
    }
```

### 5.2 Spesifikasi Tabel Domain 2

#### 4. Tabel `parents` (Profil Keluarga / *Household*)
Menyimpan profil keluarga dan menjadi jangkar relasi `1:N` ke banyak anak (*sibling*) maupun tagihan (`invoices`). Identitas login setiap wali (Ibu, Ayah, atau Wali) disimpan melalui tabel penghubung **`parent_members`** yang mengacu ke **`users`** (*Single Source of Truth* via *Eager User Creation*).

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. `UNIQUE (id, branch_id)` untuk *composite FK* dari `parent_members`. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. Cabang tempat keluarga terdaftar (digunakan untuk isolasi RLS cabang). |
| `family_label` | `VARCHAR(150)` | Tidak | `NULL` | Label keluarga opsional (contoh: `'Keluarga Kaurrany'`); bila kosong, tampilan menggunakan nama Kontak Utama. |
| `phone_secondary` | `VARCHAR(50)` | Tidak | `NULL` | Nomor kontak darurat lainnya (non-login, contoh: nomor nenek/kerabat). |
| `address` | `TEXT` | Tidak | `NULL` | Alamat domisili keluarga. |
| `notes` | `TEXT` | Tidak | `NULL` | Catatan komunikasi internal staf (tidak diekspos ke Portal Orang Tua). |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |
| `updated_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembaruan terakhir. |

#### 4b. Tabel `parent_members` (Akun Login Orang Tua / Wali per Keluarga — Multi-Login)
Memungkinkan **1 siswa (dan seluruh saudara kandungnya) memiliki beberapa akun login orang tua** secara terpisah (mis. **Ibu** dan **Ayah**) melalui migrasi `0006_multi_parent_members.sql`.

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `parent_id` | `UUID` | Ya | — | `FK (parent_id, branch_id) -> parents(id, branch_id) ON DELETE CASCADE`. |
| `user_id` | `UUID` | Ya | — | `FK -> users(id) ON DELETE RESTRICT`. `UNIQUE (parent_id, user_id)`. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. Disimpan untuk isolasi RLS **non-rekursif**. |
| `relationship` | `parent_relationship_enum` | Ya | `'GUARDIAN'` | Hubungan wali: `'MOTHER'`, `'FATHER'`, `'GUARDIAN'`, atau `'OTHER'`. |
| `is_primary_contact` | `BOOLEAN` | Ya | `FALSE` | *Partial unique index* memastikan maksimal 1 Kontak Utama per keluarga. Jika Kontak Utama dihapus sementara masih ada anggota lain, anggota tertua otomatis dipromosikan. |
| `receive_wa_notifications` | `BOOLEAN` | Ya | `TRUE` | Mengatur apakah anggota ini menerima pengingat jadwal/tagihan/rapor via WhatsApp. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |
| `updated_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembaruan terakhir. |

#### 5. Tabel `students` (Master Data Siswa Sakamoto)
Memisahkan secara tegas `formal_school_grade` (kelas sekolah formal) dari `active_sakamoto_grade_id` (tingkat kurikulum Sakamoto yang sedang ditempuh).

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. Cabang aktif siswa saat ini. |
| `parent_id` | `UUID` | Ya | — | `FK -> parents(id)`. Relasi ke orang tua/wali. |
| `primary_teacher_id` | `UUID` | Tidak | `NULL` | `FK -> users(id)`. Guru Pembimbing Utama yang bertanggung jawab atas rapor bulanan anak. |
| `nis` | `VARCHAR(30)` | Tidak | `NULL` | `UNIQUE`. Nomor Induk Siswa resmi Sakamoto Pusat (contoh: `'SS070280002'`). |
| `full_name` | `VARCHAR(150)` | Ya | — | Nama lengkap siswa (tercetak di rapor & sertifikat). |
| `nickname` | `VARCHAR(60)` | Tidak | `NULL` | Nama panggilan sehari-hari di kelas (contoh: `'Rara'`). |
| `gender` | `CHAR(1)` | Tidak | `NULL` | `CHECK (gender IN ('L', 'P'))`. Jenis kelamin. |
| `birth_date` | `DATE` | Tidak | `NULL` | Tanggal lahir siswa. |
| `formal_school_name` | `VARCHAR(150)` | Tidak | `NULL` | Nama sekolah formal asal. |
| `school_level` | `school_level_enum` | Ya | — | Jenjang: `'TK'`, `'SD'`, atau `'SMP'`. |
| `formal_school_grade` | `VARCHAR(20)` | Ya | — | Kelas di sekolah formal (contoh: `'TK'`, `'Grade 1'` s.d. `'Grade 9'`). |
| `active_sakamoto_grade_id` | `UUID` | Ya | — | `FK -> curriculum_grades(id)`. Tingkat kurikulum Sakamoto aktif (bisa berbeda dari kelas sekolah formal). |
| `book_language` | `book_language_enum` | Ya | `'ID'` | Versi bahasa buku & template rapor (`'ID'`, `'EN'`, atau `'BILINGUAL'` untuk TK). |
| `class_type` | `class_type_enum` | Ya | `'REGULAR'` | Tipe kelas: `'REGULAR'` atau `'HAPPY_HOUR'` (khusus sesi 17:00–18:00 WIB). |
| `status` | `student_status_enum` | Ya | `'ACTIVE'` | Status keanggotaan: `'ACTIVE'`, `'ON_LEAVE'` (Cuti), `'INACTIVE'`, `'GRADUATED'`. |
| `joined_date` | `DATE` | Ya | `CURRENT_DATE` | Tanggal mulai bergabung di Sakamoto. |
| `upt_tested_at` | `DATE` | Tidak | `NULL` | Tanggal pelaksanaan Ujian Penempatan Tingkat (UPT). |
| `is_upt_exempt` | `BOOLEAN` | Ya | `FALSE` | `TRUE` bila siswa dibebaskan dari UPT (konsep awal diketahui lemah / siswa TK / lanjutan). |
| `upt_notes` | `TEXT` | Tidak | `NULL` | Catatan diagnosis hasil UPT. |
| `upt_worksheet_url` | `TEXT` | Tidak | `NULL` | *Canonical S3 object key* pindaian lembar kerja UPT di IDrive e2 (kategori `UPT_WORKSHEET`, referensi `storage_objects.object_key`). |
| `starting_book_id` | `UUID` | Tidak | `NULL` | `FK -> books(id)`. Buku titik mulai pertama hasil penempatan UPT. |
| `session_credit_balance` | `INTEGER` | Ya | `0` | Saldo kuota sesi paket aktif yang tersisa (disinkronkan via transaksi paket & presensi). |
| `reward_point_balance` | `INTEGER` | Ya | `0` | Saldo poin hadiah berjalan (*materialized balance* dari `reward_points_ledger`). |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |
| `updated_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembaruan terakhir. |
| `deleted_at` | `TIMESTAMPTZ` | Tidak | `NULL` | *Soft delete* untuk perlindungan histori akademik anak. |

#### 6. Tabel `student_branch_transfers` (Log Mutasi Siswa Antar-Cabang)
Mencatat perpindahan cabang siswa (mis. KBP ke TKI) dengan penegakan aturan bisnis wajib tuntas sisa paket di cabang asal (*no refund*).

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `student_id` | `UUID` | Ya | — | `FK -> students(id)`. |
| `from_branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. Cabang asal sebelum mutasi. |
| `to_branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. Cabang tujuan mutasi (`CHECK (from_branch_id <> to_branch_id)`). |
| `transfer_date` | `DATE` | Ya | `CURRENT_DATE` | Tanggal efektif mutasi. |
| `remaining_packages_verified_zero` | `BOOLEAN` | Ya | `TRUE` | `CHECK (remaining_packages_verified_zero = TRUE)`. Bukti bahwa seluruh paket di cabang asal telah habis dipakai. |
| `approved_by_user_id` | `UUID` | Ya | — | `FK -> users(id)`. Owner/Admin yang menyetujui mutasi. |
| `notes` | `TEXT` | Tidak | `NULL` | Catatan mutasi. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pencatatan. |

---

## 6. Domain 3: Master Kurikulum, Katalog Buku & Daftar Isi Submateri

### 6.1 Diagram ERD Domain 3

```mermaid
erDiagram
    curriculum_grades ||--o{ books : "memiliki_katalog"
    books ||--o{ book_topics : "memiliki_submateri"

    curriculum_grades {
        uuid id PK
        varchar code UK
        varchar name
        school_level_enum school_level
        smallint grade_order
        varchar cover_color_name
        varchar cover_color_hex
        smallint target_books_per_year
        boolean has_official_certificate
        smallint min_coupons_for_cert
        smallint min_regular_books_for_cert
        smallint min_star_books_for_cert
        timestamptz created_at
    }

    books {
        uuid id PK
        uuid curriculum_grade_id FK
        varchar book_code UK
        varchar subject_prefix
        smallint serial_number
        varchar title
        book_category_enum category
        boolean is_star_book
        boolean has_ehb_test
        smallint total_pages
        smallint sequence_order
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    book_topics {
        uuid id PK
        uuid book_id FK
        smallint topic_number
        text title_id
        text title_en
        smallint start_page
        smallint end_page
        boolean is_ehb_section
        timestamptz created_at
    }
```

### 6.2 Spesifikasi Tabel Domain 3

#### 7. Tabel `curriculum_grades` (Master Tingkat Kurikulum Sakamoto)
Mendefinisikan tingkat kurikulum beserta parameter warna cover buku dan syarat kelulusan sertifikat per tingkat.

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `code` | `VARCHAR(20)` | Ya | — | `UNIQUE`. Contoh: `'TK'`, `'SD_G1'`..`'SD_G6'`, `'SMP_G7'`..`'SMP_G9'`. |
| `name` | `VARCHAR(60)` | Ya | — | Nama tingkat tampilan (contoh: `'Tingkat 1'`, `'Grade 4'`, `'SMP - Grade 7'`). |
| `school_level` | `school_level_enum` | Ya | — | `'TK'`, `'SD'`, atau `'SMP'`. |
| `grade_order` | `SMALLINT` | Ya | — | Nomor urut progresi tingkat (`0` untuk TK, `1..6` untuk SD, `7..9` untuk SMP). |
| `cover_color_name` | `VARCHAR(40)` | Tidak | `NULL` | Warna khas sampul fisik buku (contoh: `'Hijau'` G1, `'Merah'` G3, `'Kuning'` G4). |
| `cover_color_hex` | `VARCHAR(7)` | Tidak | `NULL` | Kode warna HEX untuk lencana UI aplikasi. |
| `target_books_per_year` | `SMALLINT` | Tidak | `15` | Rata-rata target buku tahunan (`35` untuk TK, `15` untuk SD). |
| `has_official_certificate` | `BOOLEAN` | Ya | `TRUE` | `TRUE` untuk SD, `FALSE` untuk SMP (SMP tidak memiliki sertifikat resmi Sakamoto Pusat). |
| `min_coupons_for_cert` | `SMALLINT` | Ya | `8` | Syarat minimal kupon lunas untuk sertifikat tingkat (`8` kupon). |
| `min_regular_books_for_cert` | `SMALLINT` | Ya | `10` | Syarat minimal buku reguler tuntas (`10` buku). |
| `min_star_books_for_cert` | `SMALLINT` | Ya | `1` | Syarat minimal buku bintang tuntas (`1` buku). |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |

#### 8. Tabel `books` (Master Katalog Buku Modul Sakamoto)
Memuat seluruh buku TK, SD (Reguler + Buku Bintang), dan SMP per kombinasi **Tingkat + Bahasa + Kode Buku** dari sumber master terbaru ([Google Sheets `MASTER BUKU` & `MASTER MATERI`](https://docs.google.com/spreadsheets/d/1fjflOIGDkk2XWIzLAI8bgoNsRfncFigOmTp8yvWunmc/edit?gid=1822351658#gid=1822351658)).

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `curriculum_grade_id` | `UUID` | Ya | — | `FK -> curriculum_grades(id)`. |
| `book_language` | `book_language_enum` | Ya | `'ID'` | Bahasa edisi buku (`'ID'`, `'EN'`, `'BILINGUAL'`). Bagian dari kunci unik komposit. |
| `book_code` | `VARCHAR(30)` | Ya | — | Kode resmi modul (contoh: `'FB-1'`, `'WHN-01'`, `'DEC-01'`, `'S&D-01'`, `'BSC-01'`). `UNIQUE (curriculum_grade_id, book_language, book_code)`. |
| `subject_prefix` | `VARCHAR(15)` | Ya | — | Kode singkatan rumpun topik (`'WHN'`, `'MSR'`, `'SHP'`, `'HCF'`, `'LCM'`, `'FB'`, `'BSC'`, `'STD'`, `'REV'`). |
| `serial_number` | `SMALLINT` | Tidak | `NULL` | Nomor seri buku dalam rumpunnya (contoh: `34` pada `WHN-34`). |
| `title` | `VARCHAR(200)` | Ya | — | Judul resmi buku (contoh: `'Whole Numbers <1>'`, `'Factors'`, `'FUN BOOK - 1'`). |
| `category` | `book_category_enum` | Ya | `'REGULAR'` | Klasifikasi: `'REGULAR'`, `'STAR_BOOK'`, `'FUN_BOOK'`, `'SERIOUS_BOOK'`, `'BASIC'`, `'STANDARD'`, `'REVIEW'`. |
| `is_star_book` | `BOOLEAN` | Ya | `FALSE` | Penanda eksplisit Buku Bintang pengayaan (prasyarat minimal 10 buku reguler tuntas). |
| `has_ehb_test` | `BOOLEAN` | Ya | `TRUE` | `TRUE` untuk SD & SMP; `FALSE` untuk TK. |
| `total_pages` | `SMALLINT` | Tidak | `NULL` | Jumlah halaman total buku. |
| `sequence_order` | `SMALLINT` | Ya | `1` | Urutan rekomendasi pengerjaan buku di dalam tingkat & bahasanya. |
| `notes` | `TEXT` | Tidak | `NULL` | Keterangan tambahan buku (`Keterangan` pada sheet `MASTER BUKU`). |
| `is_active` | `BOOLEAN` | Ya | `TRUE` | Status aktif modul dalam kurikulum. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |
| `updated_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembaruan terakhir. |

#### 9. Tabel `book_topics` (Master Daftar Isi / Submateri Halaman Buku — Option B)
Digunakan oleh formulir log harian guru untuk **menarik teks submateri secara otomatis** ketika guru menginput rentang halaman yang dipelajari siswa. Karena setiap edisi bahasa memiliki baris buku sendiri di `books`, setiap baris submateri hanya menyimpan satu kolom `title`.

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `book_id` | `UUID` | Ya | — | `FK -> books(id) ON DELETE CASCADE`. |
| `topic_number` | `SMALLINT` | Ya | — | Nomor urut bab/submateri pada daftar isi (`UNIQUE (book_id, topic_number)`). |
| `title` | `TEXT` | Ya | — | Judul submateri sesuai bahasa buku induknya. |
| `start_page` | `SMALLINT` | Ya | — | `CHECK (start_page > 0)`. Halaman awal dimulainya submateri. |
| `end_page` | `SMALLINT` | Tidak | `NULL` | `CHECK (end_page IS NULL OR end_page >= start_page)`. Halaman akhir submateri. |
| `topic_kind` | `book_topic_kind_enum` | Ya | `'MATERI'` | Jenis bagian (`'MATERI'`, `'EHB'`, `'REVIEW'`, `'TES'`) dari kolom `Jenis` sheet `MASTER MATERI`. |
| `is_ehb_section` | `BOOLEAN` | Ya | `FALSE` | `TRUE` bila `topic_kind IN ('EHB', 'TES')`. |
| `notes` | `TEXT` | Tidak | `NULL` | Catatan opsional dari kolom `Catatan` sheet `MASTER MATERI`. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |

---

## 7. Domain 4: Penjadwalan Guru-Sentris, Hari Libur, Reschedule & Presensi Sesi

### 7.1 Diagram ERD Domain 4

```mermaid
erDiagram
    branches ||--o{ teacher_schedule_slots : "memiliki_slot"
    users ||--o{ teacher_schedule_slots : "guru_pengampu"
    rooms |o--o{ teacher_schedule_slots : "ruangan"
    students ||--o{ student_recurring_schedules : "terjadwal_rutin"
    teacher_schedule_slots ||--o{ student_recurring_schedules : "alokasi_kursi"
    branches |o--o{ center_holidays : "kalender_libur"
    students ||--o{ reschedule_requests : "permohonan_ganti_jam"
    center_holidays |o--o{ reschedule_requests : "bebas_kuota_libur"
    teacher_schedule_slots |o--o{ reschedule_requests : "slot_pengganti"
    students ||--o{ class_sessions : "log_kehadiran_sesi"
    users ||--o{ class_sessions : "guru_aktual_sesi"
    reschedule_requests |o--o| class_sessions : "direalisasikan_pada"

    teacher_schedule_slots {
        uuid id PK
        uuid branch_id FK
        uuid teacher_id FK
        uuid room_id FK
        smallint day_of_week
        time start_time
        time end_time
        boolean is_happy_hour_slot
        smallint soft_capacity_limit
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    student_recurring_schedules {
        uuid id PK
        uuid branch_id FK
        uuid student_id FK
        uuid slot_id FK
        date effective_from
        date effective_until
        boolean is_reserved_during_leave
        boolean is_capacity_override
        uuid capacity_override_by FK
        text capacity_override_reason
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    center_holidays {
        uuid id PK
        uuid branch_id FK
        date holiday_date
        varchar name
        boolean is_national_holiday
        uuid created_by FK
        timestamptz created_at
    }

    reschedule_requests {
        uuid id PK
        uuid branch_id FK
        uuid student_id FK
        uuid original_slot_id FK
        date original_session_date
        smallint quota_month
        smallint quota_year
        reschedule_reason_enum reason_type
        uuid holiday_id FK
        boolean counts_toward_monthly_limit
        uuid replacement_slot_id FK
        date replacement_session_date
        boolean is_capacity_override
        uuid capacity_override_by FK
        text capacity_override_reason
        reschedule_status_enum status
        uuid processed_by_admin_id FK
        text notes
        timestamptz created_at
        timestamptz updated_at
    }

    class_sessions {
        uuid id PK
        uuid branch_id FK
        uuid student_id FK
        date session_date
        time start_time
        time end_time
        uuid primary_teacher_id FK
        uuid actual_teacher_id FK
        session_attendance_type_enum attendance_type
        smallint target_report_month
        smallint target_report_year
        smallint session_units_consumed
        uuid package_allocation_id FK
        uuid reschedule_request_id FK
        boolean wore_uniform
        smallint correct_worksheets_count
        text internal_substitute_note
        uuid recorded_by_user_id FK
        timestamptz created_at
        timestamptz updated_at
    }
```

### 7.2 Spesifikasi Tabel Domain 4

#### 10. Tabel `teacher_schedule_slots` (Master Slot Jadwal Mengajar Guru)
Merepresentasikan konvensi penamaan sesi Sakamoto: **`[Nama Guru] - [Hari] - [Jam]`** (mis. `Ms. Marlinne - Selasa - 15:00`).

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id) ON DELETE CASCADE`. |
| `teacher_id` | `UUID` | Ya | — | `FK -> users(id)`. Guru pemilik slot (`UNIQUE (teacher_id, day_of_week, start_time)`). |
| `room_id` | `UUID` | Tidak | `NULL` | `FK -> rooms(id)`. Ruangan default guru. |
| `day_of_week` | `SMALLINT` | Ya | — | `CHECK (day_of_week BETWEEN 1 AND 6)`. `1=Senin` s.d. `6=Sabtu` (Minggu tutup). |
| `start_time` | `TIME` | Ya | — | Jam mulai sesi (Sen–Jum: `11:00`, `13:00`..`17:00` [istirahat `12:00`]; Sabtu: `09:00`..`13:00`). |
| `end_time` | `TIME` | Ya | — | `CHECK (end_time > start_time)`. Jam selesai sesi (durasi standar 60 menit). |
| `is_happy_hour_slot` | `BOOLEAN` | Ya | `FALSE` | `TRUE` untuk slot promo sore pukul `17:00–18:00`. |
| `soft_capacity_limit` | `SMALLINT` | Ya | `5` | **Batas kuota standar (*soft cap*) 5 siswa**. Jika terlampaui, UI menampilkan *warning* dan membutuhkan *override* Admin. |
| `is_active` | `BOOLEAN` | Ya | `TRUE` | Status keaktifan slot guru. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |
| `updated_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembaruan terakhir. |

#### 11. Tabel `student_recurring_schedules` (Alokasi Jadwal Rutin Mingguan Siswa)
Menyimpan jadwal tetap siswa (standar 2 slot/minggu), menahan kursi saat siswa `ON_LEAVE`, dan menyimpan audit apabila Admin melakukan *override* kapasitas `> 5` siswa.

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. |
| `student_id` | `UUID` | Ya | — | `FK -> students(id) ON DELETE CASCADE`. |
| `slot_id` | `UUID` | Ya | — | `FK -> teacher_schedule_slots(id)`. |
| `effective_from` | `DATE` | Ya | `CURRENT_DATE` | Tanggal mulai berlakunya jadwal rutin ini. |
| `effective_until` | `DATE` | Tidak | `NULL` | Diisi tanggal berakhir apabila Admin mengubah hari tetap siswa untuk minggu-minggu berikutnya. |
| `is_reserved_during_leave` | `BOOLEAN` | Ya | `TRUE` | Menjamin kursi guru tetap dihitung terisi selama status siswa `ON_LEAVE` (Cuti). |
| `is_capacity_override` | `BOOLEAN` | Ya | `FALSE` | `TRUE` apabila penempatan ini melampaui `soft_capacity_limit` (5 siswa) atas persetujuan Admin. |
| `capacity_override_by` | `UUID` | Tidak | `NULL` | `FK -> users(id)`. Admin yang menyetujui *override* setelah melihat *warning*. |
| `capacity_override_reason` | `TEXT` | Tidak | `NULL` | Catatan alasan *override* kuota sesi. |
| `is_active` | `BOOLEAN` | Ya | `TRUE` | Menandai jadwal rutin yang sedang berlaku saat ini. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |
| `updated_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembaruan terakhir. |

#### 12. Tabel `center_holidays` (Kalender Hari Libur Nasional & Libur Resmi Center)
Digunakan untuk membebaskan pemotongan kuota 2x *reschedule* bulanan apabila sesi reguler bertepatan dengan hari libur.

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Tidak | `NULL` | `FK -> branches(id)`. `NULL` berarti berlaku serentak untuk seluruh cabang. |
| `holiday_date` | `DATE` | Ya | — | Tanggal merah / libur center. |
| `name` | `VARCHAR(150)` | Ya | — | Keterangan hari libur (contoh: `'Libur Nasional Kemerdekaan'`, `'Cuti Bersama Lebaran'`). |
| `is_national_holiday` | `BOOLEAN` | Ya | `TRUE` | Penanda hari libur nasional vs. libur internal cabang. |
| `created_by` | `UUID` | Tidak | `NULL` | `FK -> users(id)`. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |

#### 13. Tabel `reschedule_requests` (Pencatatan Reschedule *Admin-Assisted*)
Melacak batas toleransi maksimal 2x *reschedule* pribadi per bulan (dihitung berdasarkan bulan sesi asli yang dibatalkan).

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. |
| `student_id` | `UUID` | Ya | — | `FK -> students(id)`. |
| `original_slot_id` | `UUID` | Tidak | `NULL` | `FK -> teacher_schedule_slots(id)`. Slot asli yang ditinggalkan. |
| `original_session_date` | `DATE` | Ya | — | Tanggal sesi asli yang dibatalkan. |
| `quota_month` | `SMALLINT` | Ya | — | `CHECK (1..12)`. Bulan dari `original_session_date` sebagai basis kuota 2x/bulan. |
| `quota_year` | `SMALLINT` | Ya | — | Tahun dari `original_session_date`. |
| `reason_type` | `reschedule_reason_enum` | Ya | `'SICK_OR_PERMIT'` | Alasan perubahan jadwal. |
| `holiday_id` | `UUID` | Tidak | `NULL` | `FK -> center_holidays(id)`. Terisi otomatis jika tanggal asli adalah hari libur. |
| `counts_toward_monthly_limit` | `BOOLEAN` | Ya | `TRUE` | `FALSE` bila `reason_type IN ('CENTER_HOLIDAY', 'TEACHER_ABSENCE')` (tidak memotong jatah 2x). |
| `replacement_slot_id` | `UUID` | Tidak | `NULL` | `FK -> teacher_schedule_slots(id)`. Slot guru pengganti tujuan. |
| `replacement_session_date` | `DATE` | Tidak | `NULL` | Tanggal pelaksanaan sesi pengganti (*Susulan*). |
| `is_capacity_override` | `BOOLEAN` | Ya | `FALSE` | `TRUE` bila slot pengganti melebihi 5 siswa dan Admin menyetujui *warning override*. |
| `capacity_override_by` | `UUID` | Tidak | `NULL` | `FK -> users(id)`. |
| `capacity_override_reason` | `TEXT` | Tidak | `NULL` | Alasan *override* kapasitas pada tanggal pengganti. |
| `status` | `reschedule_status_enum` | Ya | `'SCHEDULED'` | `'PENDING'`, `'SCHEDULED'`, `'COMPLETED'`, atau `'CANCELLED'`. |
| `processed_by_admin_id` | `UUID` | Ya | — | `FK -> users(id)`. Wajib diproses melalui Admin cabang. |
| `notes` | `TEXT` | Tidak | `NULL` | Catatan konfirmasi WhatsApp orang tua. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |
| `updated_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembaruan terakhir. |

#### 14. Tabel `class_sessions` (Header Presensi & Log Sesi Harian Siswa)
Satu baris mewakili **1 kedatangan sesi (atau 1 kejadian sesi hangus)** untuk seorang siswa. Menegakkan aturan **Cek Durasi** agar pengerjaan `> 1` buku pada jam sesi yang sama tetap memotong kuota hanya 1 sesi.

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. |
| `student_id` | `UUID` | Ya | — | `FK -> students(id)`. `UNIQUE (student_id, session_date, start_time)` untuk mencegah dobel durasi. |
| `session_date` | `DATE` | Ya | — | Tanggal riil pelaksanaan sesi (ditampilkan transparan di Portal Orang Tua). |
| `start_time` | `TIME` | Ya | — | Jam mulai sesi. |
| `end_time` | `TIME` | Tidak | `NULL` | Jam selesai sesi. |
| `primary_teacher_id` | `UUID` | Ya | — | `FK -> users(id)`. Guru Utama siswa saat sesi berlangsung. |
| `actual_teacher_id` | `UUID` | Ya | — | `FK -> users(id)`. Guru yang mengajar aktual di kelas (jika `<> primary_teacher_id`, berarti sesi *Backup Teacher*). |
| `attendance_type` | `session_attendance_type_enum` | Ya | `'REGULAR_MONTHLY'` | Kategori sesi: `'REGULAR_MONTHLY'` (Bulan Ini), `'ADVANCE_CICIL'` (Cicil), `'MAKEUP_SUSULAN'` (Susulan), atau `'EXPIRED_HANGUS'` (Hangus). |
| `target_report_month` | `SMALLINT` | Ya | — | `CHECK (1..12)`. Bulan periode laporan yang dialokasikan menerima jatah sesi & materi ini. |
| `target_report_year` | `SMALLINT` | Ya | — | Tahun periode laporan terkait. |
| `session_units_consumed` | `SMALLINT` | Ya | `1` | `CHECK (session_units_consumed IN (1, 2))`. Bernilai `1` untuk sesi 1 jam standar (maupun 1 sesi hangus), atau `2` jika siswa langsung mengambil 2 jam beruntun. |
| `package_allocation_id` | `UUID` | Tidak | `NULL` | `FK -> enrollment_packages(id)`. Paket kursus yang didebet kuota sesinya. |
| `reschedule_request_id` | `UUID` | Tidak | `NULL` | `FK -> reschedule_requests(id)`. Terisi apabila sesi ini merupakan realisasi *Susulan*. |
| `wore_uniform` | `BOOLEAN` | Ya | `FALSE` | Apakah siswa memakai seragam resmi Sakamoto (`TRUE` memicu `+3` poin di `reward_points_ledger`). |
| `correct_worksheets_count` | `SMALLINT` | Ya | `0` | `CHECK (>= 0)`. Jumlah lembar latihan benar (`+1` poin per lembar di `reward_points_ledger`). |
| `internal_substitute_note` | `TEXT` | Tidak | `NULL` | Catatan serah-terima internal dari Guru Pengganti kepada Guru Utama. |
| `recorded_by_user_id` | `UUID` | Ya | — | `FK -> users(id)`. Staf/Guru penginput log. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |
| `updated_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembaruan terakhir. |

---

## 8. Domain 5: Progres Buku, Evaluasi Hasil Belajar (EHB) & Rapor Bulanan

### 8.1 Diagram ERD Domain 5

```mermaid
erDiagram
    students ||--o{ student_book_enrollments : "riwayat_modul"
    books ||--o{ student_book_enrollments : "modul_diambil"
    curriculum_grades ||--o{ student_book_enrollments : "tingkat_modul"
    class_sessions ||--o{ session_book_progress : "rincian_buku_sesi"
    student_book_enrollments ||--o{ session_book_progress : "progres_per_sesi"
    session_book_progress ||--o{ session_book_progress_topics : "daftar_submateri"
    book_topics ||--o{ session_book_progress_topics : "master_submateri"
    student_book_enrollments ||--o{ ehb_attempts : "percobaan_ehb"
    students ||--o{ monthly_reports : "rapor_bulanan"
    users ||--o{ monthly_reports : "guru_utama_penanda_tangan"
    monthly_reports ||--o{ monthly_report_book_items : "item_buku_rapor"
    monthly_reports ||--o{ monthly_report_aspect_ratings : "skor_5_aspek"
    assessment_aspects ||--o{ monthly_report_aspect_ratings : "master_aspek"
    monthly_reports ||--o{ monthly_report_targets : "butir_target"

    student_book_enrollments {
        uuid id PK
        uuid branch_id FK
        uuid student_id FK
        uuid book_id FK
        uuid sakamoto_grade_id FK
        book_progress_status_enum status
        date started_at
        date completed_at
        smallint final_ehb_score
        aspect_grade_enum qualitative_mastery
        text teacher_book_notes
        timestamptz created_at
        timestamptz updated_at
    }

    session_book_progress {
        uuid id PK
        uuid session_id FK
        uuid student_book_enrollment_id FK
        uuid book_id FK
        smallint page_start
        smallint page_end
        boolean is_review_mode
        book_progress_status_enum status_after_session
        text session_note
        timestamptz created_at
    }

    session_book_progress_topics {
        uuid session_book_progress_id PK,FK
        uuid book_topic_id PK,FK
    }

    ehb_attempts {
        uuid id PK
        uuid branch_id FK
        uuid student_id FK
        uuid book_id FK
        uuid student_book_enrollment_id FK
        uuid session_id FK
        smallint attempt_number
        date attempt_date
        smallint score
        boolean is_passed
        boolean visible_to_parent
        text weak_topics_remedial_note
        boolean physical_sheet_archived
        uuid graded_by_teacher_id FK
        timestamptz created_at
    }

    monthly_reports {
        uuid id PK
        uuid branch_id FK
        uuid student_id FK
        uuid primary_teacher_id FK
        smallint report_month
        smallint report_year
        book_language_enum report_language
        varchar sakamoto_grade_snapshot
        boolean show_ehb_score_snapshot
        smallint quota_sessions_total
        smallint sessions_regular_count
        smallint sessions_cicil_count
        smallint sessions_susulan_count
        smallint sessions_hangus_count
        smallint books_studied_count
        smallint books_completed_count
        smallint books_in_progress_count
        aspect_grade_enum learning_pace_predicate
        aspect_grade_enum overall_achievement_predicate
        text development_notes
        text parent_message
        boolean ai_draft_used
        report_status_enum status
        timestamptz published_at
        text pdf_file_url
        varchar public_access_token_hash UK
        timestamptz parent_first_viewed_at
        timestamptz created_at
        timestamptz updated_at
    }

    monthly_report_book_items {
        uuid id PK
        uuid monthly_report_id FK
        uuid book_id FK
        book_progress_status_enum book_status
        smallint ehb_score
        aspect_grade_enum mastery_predicate
        jsonb topics_snapshot_json
        smallint display_order
    }

    assessment_aspects {
        uuid id PK
        varchar code UK
        varchar name_id
        varchar name_en
        smallint display_order
        boolean is_active
    }

    monthly_report_aspect_ratings {
        uuid id PK
        uuid monthly_report_id FK
        uuid aspect_id FK
        aspect_grade_enum predicate
        text aspect_note
    }

    monthly_report_targets {
        uuid id PK
        uuid monthly_report_id FK
        smallint target_order
        text target_description
    }
```

### 8.2 Spesifikasi Tabel Domain 5

#### 15. Tabel `student_book_enrollments` (Status Penguasaan Buku per Siswa)
Melacak siklus hidup pengerjaan satu modul buku oleh seorang siswa dari mulai dibuka hingga lulus EHB (`COMPLETED`) atau dilewati (`SKIPPED`).

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. |
| `student_id` | `UUID` | Ya | — | `FK -> students(id) ON DELETE CASCADE`. |
| `book_id` | `UUID` | Ya | — | `FK -> books(id)`. |
| `sakamoto_grade_id` | `UUID` | Ya | — | `FK -> curriculum_grades(id)`. Tingkat buku modul (mendukung pencatatan akselerasi lintas tingkat). |
| `status` | `book_progress_status_enum` | Ya | `'IN_PROGRESS'` | `'IN_PROGRESS'`, `'COMPLETED'`, `'SKIPPED'` (jika loncat tingkat), atau `'REVIEWING'`. |
| `started_at` | `DATE` | Ya | `CURRENT_DATE` | Tanggal pertama kali buku dipelajari. |
| `completed_at` | `DATE` | Tidak | `NULL` | Tanggal buku tuntas (lulus EHB `>= 70`, atau selesai untuk TK). |
| `final_ehb_score` | `SMALLINT` | Tidak | `NULL` | `CHECK (final_ehb_score IS NULL OR (final_ehb_score BETWEEN 70 AND 100))`. Hanya menyimpan skor yang sudah lulus KKM `>= 70`. |
| `qualitative_mastery` | `aspect_grade_enum` | Tidak | `NULL` | Predikat penguasaan modul (wajib untuk TK; otomatis `'EXCELLENT'` [90–100] atau `'VERY_GOOD'` [70–89] untuk SD/SMP). |
| `teacher_book_notes` | `TEXT` | Tidak | `NULL` | Catatan capaian/kendala siswa selama mengerjakan buku ini (menjadi bahan *AI Narrative Drafter*). |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |
| `updated_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembaruan terakhir. |

#### 16. Tabel `session_book_progress` (Detail Buku & Halaman pada Log Sesi Harian)
Berelasi `N:1` ke `class_sessions` sehingga apabila siswa menyelesaikan akhir Buku A lalu membuka awal Buku B dalam 1 jam yang sama, keduanya tercatat rapi tanpa mendobel hitungan sesi kehadiran.

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `session_id` | `UUID` | Ya | — | `FK -> class_sessions(id) ON DELETE CASCADE`. |
| `student_book_enrollment_id` | `UUID` | Ya | — | `FK -> student_book_enrollments(id)`. |
| `book_id` | `UUID` | Ya | — | `FK -> books(id)`. |
| `page_start` | `SMALLINT` | Tidak | `NULL` | Halaman awal yang dipelajari pada sesi ini. |
| `page_end` | `SMALLINT` | Tidak | `NULL` | `CHECK (page_end IS NULL OR page_end >= page_start)`. Halaman akhir pada sesi ini. |
| `is_review_mode` | `BOOLEAN` | Ya | `FALSE` | `TRUE` bila sesi mengulang materi lama / review khusus SMP. |
| `status_after_session` | `book_progress_status_enum` | Ya | `'IN_PROGRESS'` | Jika dipilih `'COMPLETED'`, UI otomatis mewajibkan input `ehb_attempts` (untuk SD/SMP). |
| `session_note` | `TEXT` | Tidak | `NULL` | Catatan spesifik guru pada sesi ini. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |

#### 17. Tabel `session_book_progress_topics` (Relasi Submateri Daftar Isi per Sesi)
Tabel penghubung (*junction table*) yang diisi otomatis oleh backend berdasarkan kecocokan `page_start..page_end` terhadap `book_topics`.

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `session_book_progress_id` | `UUID` | Ya | — | `PK, FK -> session_book_progress(id) ON DELETE CASCADE`. |
| `book_topic_id` | `UUID` | Ya | — | `PK, FK -> book_topics(id) ON DELETE RESTRICT`. |

#### 18. Tabel `ehb_attempts` (Histori Ujian Evaluasi Hasil Belajar & Remedial Internal)
Menggunakan kolom terhitung (*generated columns*) PostgreSQL untuk memastikan nilai remedial `< 70` tersimpan aman bagi evaluasi internal guru tetapi **tidak pernah bocor ke rapor orang tua**.

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. |
| `student_id` | `UUID` | Ya | — | `FK -> students(id)`. |
| `book_id` | `UUID` | Ya | — | `FK -> books(id)`. |
| `student_book_enrollment_id` | `UUID` | Ya | — | `FK -> student_book_enrollments(id) ON DELETE CASCADE`. |
| `session_id` | `UUID` | Tidak | `NULL` | `FK -> class_sessions(id)`. Sesi saat ujian EHB dikerjakan. |
| `attempt_number` | `SMALLINT` | Ya | `1` | Nomor percobaan ke-1, ke-2 (remedial), dst. (`UNIQUE (student_book_enrollment_id, attempt_number)`). |
| `attempt_date` | `DATE` | Ya | `CURRENT_DATE` | Tanggal pengerjaan EHB (menggantikan log manual `EHB.tsv`). |
| `score` | `SMALLINT` | Ya | — | `CHECK (score BETWEEN 0 AND 100)`. Nilai kuantitatif EHB. |
| `is_passed` | `BOOLEAN` | Otomatis | `GENERATED ALWAYS AS (score >= 70) STORED` | Otomatis `TRUE` jika mencapai KKM `>= 70`. |
| `visible_to_parent` | `BOOLEAN` | Otomatis | `GENERATED ALWAYS AS (score >= 70) STORED` | Pengaman level database: nilai `< 70` otomatis `FALSE` (disembunyikan dari orang tua). |
| `weak_topics_remedial_note` | `TEXT` | Tidak | `NULL` | Catatan bagian soal yang salah dan wajib diulang siswa saat remedial. |
| `physical_sheet_archived` | `BOOLEAN` | Ya | `FALSE` | Konfirmasi bahwa lembar fisik EHB telah disimpan Admin untuk arsip Sakamoto Pusat. |
| `graded_by_teacher_id` | `UUID` | Ya | — | `FK -> users(id)`. Guru pemeriksa EHB. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |

#### 19. Tabel `monthly_reports` (Dokumen Rapor Bulanan Terpadu 3 Halaman)
Mengagregasi capaian bulanan siswa. Selalu ditandatangani oleh `primary_teacher_id` (Guru Utama) tanpa memerlukan tahapan *approval* supervisor bertingkat.

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. |
| `student_id` | `UUID` | Ya | — | `FK -> students(id)`. `UNIQUE (student_id, report_month, report_year)`. |
| `primary_teacher_id` | `UUID` | Ya | — | `FK -> users(id)`. Guru Pembimbing Utama penanda tangan rapor. |
| `report_month` | `SMALLINT` | Ya | — | `CHECK (report_month BETWEEN 1 AND 12)`. Bulan periode rapor. |
| `report_year` | `SMALLINT` | Ya | — | `CHECK (report_year >= 2024)`. Tahun periode rapor. |
| `report_language` | `book_language_enum` | Ya | `'ID'` | Bahasa template rapor (`'ID'` atau `'EN'`) saat diterbitkan. |
| `sakamoto_grade_snapshot` | `VARCHAR(40)` | Ya | — | Snapshot nama tingkat saat periode laporan (contoh: `'Grade 4'`). |
| `show_ehb_score_snapshot` | `BOOLEAN` | Ya | `TRUE` | Snapshot kebijakan cabang saat rapor terbit (`TRUE` tampilkan angka, `FALSE` tampilkan predikat). |
| `quota_sessions_total` | `SMALLINT` | Ya | `8` | Total jatah sesi periode ini (contoh: `8` sesi, atau `16` jika ambil 2 paket). |
| `sessions_regular_count` | `SMALLINT` | Ya | `0` | Rekap jumlah sesi `REGULAR_MONTHLY`. |
| `sessions_cicil_count` | `SMALLINT` | Ya | `0` | Rekap jumlah sesi `ADVANCE_CICIL`. |
| `sessions_susulan_count` | `SMALLINT` | Ya | `0` | Rekap jumlah sesi `MAKEUP_SUSULAN`. |
| `sessions_hangus_count` | `SMALLINT` | Ya | `0` | Rekap jumlah sesi `EXPIRED_HANGUS`. |
| `books_studied_count` | `SMALLINT` | Ya | `0` | Total modul yang dipelajari bulan ini. |
| `books_completed_count` | `SMALLINT` | Ya | `0` | Jumlah modul berstatus tuntas (`X Buku Tuntas`). |
| `books_in_progress_count` | `SMALLINT` | Ya | `0` | Jumlah modul berstatus berjalan (`Y Buku Berjalan`). |
| `learning_pace_predicate` | `aspect_grade_enum` | Tidak | `NULL` | Metrik kecepatan belajar bulanan (akomodasi format KBP). |
| `overall_achievement_predicate` | `aspect_grade_enum` | Tidak | `NULL` | Metrik capaian umum bulanan (akomodasi format KBP). |
| `development_notes` | `TEXT` | Tidak | `NULL` | Paragraf *Catatan Perkembangan Bulan Ini* (Halaman 3). |
| `parent_message` | `TEXT` | Tidak | `NULL` | Paragraf *Pesan untuk Orang Tua* (Halaman 3). |
| `ai_draft_used` | `BOOLEAN` | Ya | `FALSE` | Penanda apakah draf awal narasi dibantu oleh generator AI. |
| `status` | `report_status_enum` | Ya | `'DRAFT'` | `'DRAFT'` atau `'PUBLISHED'`. |
| `published_at` | `TIMESTAMPTZ` | Tidak | `NULL` | Waktu guru menekan tombol publikasi rapor. |
| `pdf_file_url` | `TEXT` | Tidak | `NULL` | *Canonical S3 object key* berkas PDF 3 halaman A4 di IDrive e2 (kategori `MONTHLY_REPORT_PDF`, referensi `storage_objects.object_key`). |
| `public_access_token_hash` | `VARCHAR(128)` | Tidak | `NULL` | `UNIQUE`. Hash token tautan aman untuk akses WhatsApp *Click-to-Chat* & QR Code verifikasi. |
| `parent_first_viewed_at` | `TIMESTAMPTZ` | Tidak | `NULL` | Waktu pertama kali orang tua membuka tautan rapor. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |
| `updated_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembaruan terakhir. |

#### 20. Tabel `monthly_report_book_items` (Snapshot Rincian Buku pada Rapor Bulanan)

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `monthly_report_id` | `UUID` | Ya | — | `FK -> monthly_reports(id) ON DELETE CASCADE`. |
| `book_id` | `UUID` | Ya | — | `FK -> books(id)`. |
| `book_status` | `book_progress_status_enum` | Ya | — | `'COMPLETED'` (`TUNTAS`) atau `'IN_PROGRESS'` (`PROSES`). |
| `ehb_score` | `SMALLINT` | Tidak | `NULL` | `CHECK (ehb_score IS NULL OR ehb_score >= 70)`. Skor EHB lulus. |
| `mastery_predicate` | `aspect_grade_enum` | Tidak | `NULL` | Konversi otomatis (`90–100 = EXCELLENT`, `70–89 = VERY_GOOD`) atau nilai kualitatif TK. |
| `topics_snapshot_json` | `JSONB` | Ya | `'[]'::jsonb` | Array daftar submateri buku yang dipelajari selama periode laporan. |
| `display_order` | `SMALLINT` | Ya | `1` | Urutan tampilan kartu modul pada Halaman 2 rapor. |

#### 21. Tabel `assessment_aspects` (Master 5 Aspek Taksonomi Belajar Standar)
Diisi *seed data* baku: `1. Pengetahuan`, `2. Pemahaman`, `3. Penerapan`, `4. Analisis`, `5. Ketelitian`.

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `code` | `VARCHAR(30)` | Ya | — | `UNIQUE`. Contoh: `'KNOWLEDGE'`, `'COMPREHENSION'`, `'APPLICATION'`, `'ANALYSIS'`, `'CAREFULNESS'`. |
| `name_id` | `VARCHAR(100)` | Ya | — | Label Bahasa Indonesia pada rapor. |
| `name_en` | `VARCHAR(100)` | Ya | — | Label Bahasa Inggris pada rapor versi English. |
| `display_order` | `SMALLINT` | Ya | — | Urutan baris 1 s.d. 5 pada tabel aspek. |
| `is_active` | `BOOLEAN` | Ya | `TRUE` | Status aktif aspek penilaian. |

#### 22. Tabel `monthly_report_aspect_ratings` (Nilai Predikat per Aspek pada Rapor)

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `monthly_report_id` | `UUID` | Ya | — | `FK -> monthly_reports(id) ON DELETE CASCADE`. `UNIQUE (monthly_report_id, aspect_id)`. |
| `aspect_id` | `UUID` | Ya | — | `FK -> assessment_aspects(id)`. |
| `predicate` | `aspect_grade_enum` | Ya | — | Predikat resmi: `'EXCELLENT'`, `'VERY_GOOD'`, `'GOOD'`, `'FAIR'`, atau `'NEED_IMPROVEMENT'`. |
| `aspect_note` | `TEXT` | Tidak | `NULL` | Catatan opsional per aspek. |

#### 23. Tabel `monthly_report_targets` (Butir Target Bulan Depan)

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `monthly_report_id` | `UUID` | Ya | — | `FK -> monthly_reports(id) ON DELETE CASCADE`. |
| `target_order` | `SMALLINT` | Ya | — | Nomor urut butir target (`1`, `2`, `3`, dst.). `UNIQUE (monthly_report_id, target_order)`. |
| `target_description` | `TEXT` | Ya | — | Deskripsi konkret target (contoh: `'Memperkuat hapalan perkalian'`). |

---

## 9. Domain 6: Paket Kursus, Invoice, Pelunasan, Cuti & Kupon Sertifikasi

### 9.1 Diagram ERD Domain 6

```mermaid
erDiagram
    students ||--o{ invoices : "menerima_tagihan"
    parents ||--o{ invoices : "penanggung_jawab_bayar"
    invoices ||--o{ invoice_payments : "riwayat_pelunasan"
    invoices ||--o{ enrollment_packages : "menerbitkan_paket_sesi"
    students ||--o{ enrollment_packages : "memiliki_kuota_paket"
    students ||--o{ student_leave_records : "riwayat_cuti"
    invoices |o--o| student_leave_records : "invoice_cuti_100rb"
    invoices ||--o{ student_coupon_ledger : "mencetak_kupon_saat_lunas"
    students ||--o{ student_coupon_ledger : "buku_besar_kupon"
    curriculum_grades ||--o{ student_coupon_ledger : "kupon_per_tingkat"
    students ||--o{ grade_certificate_milestones : "pelacak_sertifikat"
    curriculum_grades ||--o{ grade_certificate_milestones : "sertifikat_tingkat"

    invoices {
        uuid id PK
        uuid branch_id FK
        varchar invoice_number
        uuid student_id FK
        uuid parent_id FK
        invoice_type_enum invoice_type
        date issue_date
        timestamptz due_at
        varchar period_description
        smallint package_quantity
        bigint registration_fee_idr
        bigint subtotal_idr
        discount_promo_type_enum discount_type
        bigint discount_amount_idr
        bigint total_payable_idr
        invoice_status_enum status
        timestamptz paid_at
        text notes
        uuid created_by FK
        timestamptz created_at
        timestamptz updated_at
    }

    invoice_payments {
        uuid id PK
        uuid branch_id FK
        uuid invoice_id FK
        date payment_date
        timestamptz verified_at
        bigint amount_paid_idr
        payment_method_enum payment_method
        text transfer_reference_note
        text proof_image_url
        uuid verified_by_admin_id FK
        timestamptz created_at
    }

    enrollment_packages {
        uuid id PK
        uuid branch_id FK
        uuid student_id FK
        uuid invoice_id FK
        uuid sakamoto_grade_id FK
        smallint billing_month
        smallint billing_year
        smallint package_sequence_in_month
        smallint sessions_granted
        smallint sessions_used
        boolean is_paid
        timestamptz created_at
        timestamptz updated_at
    }

    student_leave_records {
        uuid id PK
        uuid branch_id FK
        uuid student_id FK
        uuid invoice_id FK
        smallint leave_month
        smallint leave_year
        bigint leave_fee_idr
        boolean seat_reserved
        timestamptz requested_at
        uuid approved_by_admin_id FK
        text notes
        timestamptz created_at
    }

    student_coupon_ledger {
        uuid id PK
        uuid branch_id FK
        uuid student_id FK
        uuid sakamoto_grade_id FK
        varchar academic_cycle_year
        uuid invoice_id FK
        smallint coupons_added
        boolean is_carried_over_past_july
        timestamptz granted_at
        text notes
        timestamptz created_at
    }

    grade_certificate_milestones {
        uuid id PK
        uuid branch_id FK
        uuid student_id FK
        uuid sakamoto_grade_id FK
        varchar academic_cycle_year
        smallint total_coupons_collected
        smallint regular_books_completed
        smallint star_books_completed
        boolean is_continued_from_prev_cycle
        certificate_status_enum status
        aspect_grade_enum final_predicate
        uuid verified_by_admin_id FK
        timestamptz verified_at
        date issued_date
        varchar certificate_number
        timestamptz created_at
        timestamptz updated_at
    }
```

### 9.2 Spesifikasi Tabel Domain 6

#### 24. Tabel `invoices` (Tagihan Kursus, Paket Multi-Bulan, Registrasi & Cuti)
Mengakomodasi struktur `invoice.tsv`, jatuh tempo tanggal 10 pukul 12:00 WIB, serta program diskon paket/referral (`get-student.tsv`).

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. |
| `invoice_number` | `VARCHAR(50)` | Ya | — | Nomor urut invoice resmi cabang (`UNIQUE (branch_id, invoice_number)`). |
| `student_id` | `UUID` | Ya | — | `FK -> students(id)`. |
| `parent_id` | `UUID` | Ya | — | `FK -> parents(id)`. |
| `invoice_type` | `invoice_type_enum` | Ya | `'COURSE_PACKAGE'` | Jenis tagihan (paket kursus, registrasi awal, biaya cuti Rp 100rb, atau pindah bahasa buku). |
| `issue_date` | `DATE` | Ya | `CURRENT_DATE` | Tanggal penerbitan invoice. |
| `due_at` | `TIMESTAMPTZ` | Ya | — | Batas jatuh tempo (**tanggal 10 pukul 12:00 WIB** untuk pembayaran lanjutan). |
| `period_description` | `VARCHAR(150)` | Ya | — | Keterangan periode (contoh: `'November 2026 - Januari 2027'`). |
| `package_quantity` | `SMALLINT` | Ya | `1` | `CHECK (package_quantity >= 0)`. Jumlah unit paket kursus (`1`, `2`, `3`, `6`, `12`; bernilai `0` untuk invoice cuti). Menentukan jumlah kupon saat lunas! |
| `registration_fee_idr` | `BIGINT` | Ya | `0` | Biaya pendaftaran siswa baru / registrasi ulang (contoh: `250000`, `500000`, atau `0`). |
| `subtotal_idr` | `BIGINT` | Ya | — | `CHECK (subtotal_idr >= 0)`. Subtotal biaya sebelum diskon (contoh: `1950000`). |
| `discount_type` | `discount_promo_type_enum` | Tidak | `NULL` | Kategori diskon (paket 3–12 bulan, *Happy Hour*, *Get Student* Rp 200rb, testimoni Rp 50rb, juara Rp 100rb). |
| `discount_amount_idr` | `BIGINT` | Ya | `0` | `CHECK (discount_amount_idr >= 0)`. Nominal potongan diskon (contoh: `100000`). |
| `total_payable_idr` | `BIGINT` | Otomatis | `GENERATED ALWAYS AS (registration_fee_idr + subtotal_idr - discount_amount_idr) STORED` | Total tagihan bersih yang wajib dibayar (contoh: `1850000`). |
| `status` | `invoice_status_enum` | Ya | `'UNPAID'` | `'DRAFT'`, `'UNPAID'`, `'PAID'`, `'OVERDUE'`, atau `'CANCELLED'`. |
| `paid_at` | `TIMESTAMPTZ` | Tidak | `NULL` | Waktu pelunasan disahkan (memicu pencetakan kupon otomatis bila `package_quantity > 0`). |
| `notes` | `TEXT` | Tidak | `NULL` | Catatan tambahan pada lembar invoice. |
| `created_by` | `UUID` | Ya | — | `FK -> users(id)`. Admin pembuat invoice. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |
| `updated_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembaruan terakhir. |

#### 25. Tabel `invoice_payments` (Catatan Pelunasan & Verifikasi Bukti Transfer)

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. |
| `invoice_id` | `UUID` | Ya | — | `FK -> invoices(id) ON DELETE RESTRICT`. |
| `payment_date` | `DATE` | Ya | — | Tanggal transaksi pembayaran oleh orang tua (mengacu `pelunasan.tsv`). |
| `verified_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu verifikasi oleh Admin. |
| `amount_paid_idr` | `BIGINT` | Ya | — | `CHECK (amount_paid_idr > 0)`. Nominal yang dibayarkan. |
| `payment_method` | `payment_method_enum` | Ya | `'BANK_TRANSFER'` | Transfer Bank, QRIS, Debit, Kartu Kredit EDC, atau Tunai. |
| `transfer_reference_note` | `TEXT` | Tidak | `NULL` | Berita transfer (`Nama Anak + Bulan Pembayaran`). |
| `proof_image_url` | `TEXT` | Tidak | `NULL` | *Canonical S3 object key* unggahan bukti transfer di IDrive e2 (kategori `PAYMENT_PROOF`, referensi `storage_objects.object_key`). |
| `verified_by_admin_id` | `UUID` | Ya | — | `FK -> users(id)`. Admin pemeriksa pembayaran. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |

#### 26. Tabel `enrollment_packages` (Alokasi Paket Sesi Bulanan & Paket Ganda / *Top-Up*)
Mendukung pembelian multi-bulan (1 invoice 3 bulan dipecah menjadi 3 baris paket bulanan) maupun pembelian **multi-paket di bulan kalender yang sama** (`package_sequence_in_month = 2`).

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. |
| `student_id` | `UUID` | Ya | — | `FK -> students(id)`. |
| `invoice_id` | `UUID` | Ya | — | `FK -> invoices(id)`. |
| `sakamoto_grade_id` | `UUID` | Ya | — | `FK -> curriculum_grades(id)`. |
| `billing_month` | `SMALLINT` | Ya | — | `CHECK (1..12)`. Bulan alokasi paket. |
| `billing_year` | `SMALLINT` | Ya | — | Tahun alokasi paket. |
| `package_sequence_in_month` | `SMALLINT` | Ya | `1` | `CHECK (>= 1)`. Bernilai `1` untuk paket normal, `2` untuk *top-up* paket kedua di bulan yang sama (`UNIQUE (student_id, billing_month, billing_year, package_sequence_in_month)`). |
| `sessions_granted` | `SMALLINT` | Ya | `8` | Kuota sesi per paket (standar `8` sesi). |
| `sessions_used` | `SMALLINT` | Ya | `0` | `CHECK (sessions_used >= 0)`. Jumlah sesi yang telah terpakai (termasuk *Cicil* yang mewajibkan pelunasan). |
| `is_paid` | `BOOLEAN` | Ya | `FALSE` | Menjadi `TRUE` saat invoice terkait lunas. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |
| `updated_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembaruan terakhir. |

#### 27. Tabel `student_leave_records` (Pencatatan Cuti Siswa Rp 100.000/Bulan)
Menegakkan aturan maksimal 2x cuti per tahun, larangan cuti 2 bulan berturut-turut, penahanan kursi guru, dan `0` kupon sertifikat.

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. |
| `student_id` | `UUID` | Ya | — | `FK -> students(id)`. `UNIQUE (student_id, leave_month, leave_year)`. |
| `invoice_id` | `UUID` | Tidak | `NULL` | `FK -> invoices(id)`. Tagihan administrasi cuti Rp 100.000. |
| `leave_month` | `SMALLINT` | Ya | — | `CHECK (1..12)`. Bulan cuti (1 bulan kalender penuh). |
| `leave_year` | `SMALLINT` | Ya | — | Tahun cuti (divalidasi aplikasi/trigger: maks. 2 baris per `(student_id, leave_year)` dan tidak bersebelahan dengan bulan cuti sebelumnya). |
| `leave_fee_idr` | `BIGINT` | Ya | `100000` | Biaya pemeliharaan NIS ke Sakamoto Pusat. |
| `seat_reserved` | `BOOLEAN` | Ya | `TRUE` | Kursi jadwal reguler bersama Guru Utama tetap ditahan (*Reserved Seat*). |
| `requested_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pengajuan cuti (wajib sebelum tanggal 10). |
| `approved_by_admin_id` | `UUID` | Ya | — | `FK -> users(id)`. |
| `notes` | `TEXT` | Tidak | `NULL` | Alasan cuti siswa. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |

#### 28. Tabel `student_coupon_ledger` (Buku Besar Kupon Sertifikat)
Mencatat perolehan kupon seketika saat pembayaran paket berstatus `PAID` (terlepas dari realisasi presensi), serta mendukung pengecualian *carry-over* melewati 1 Juli bila siswa melanjutkan buku tingkat lama.

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. |
| `student_id` | `UUID` | Ya | — | `FK -> students(id)`. |
| `sakamoto_grade_id` | `UUID` | Ya | — | `FK -> curriculum_grades(id)`. Tingkat kurikulum tempat kupon diakumulasikan. |
| `academic_cycle_year` | `VARCHAR(9)` | Ya | — | Siklus tahun sertifikasi Juli–Juni (contoh: `'2026/2027'`). |
| `invoice_id` | `UUID` | Ya | — | `FK -> invoices(id)`. `UNIQUE (invoice_id)` agar 1 invoice lunas hanya mencetak kupon satu kali. |
| `coupons_added` | `SMALLINT` | Ya | — | `CHECK (coupons_added > 0)`. Sama dengan `invoices.package_quantity` (`1`, `2`, `3`, `6`, atau `12`). |
| `is_carried_over_past_july` | `BOOLEAN` | Ya | `FALSE` | `TRUE` jika kupon ini dipertahankan melintasi pergantian 1 Juli karena anak masih menuntaskan buku tingkat lama. |
| `granted_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Tanggal pengesahan kupon (saat invoice `PAID`). |
| `notes` | `TEXT` | Tidak | `NULL` | Catatan audit kupon. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |

#### 29. Tabel `grade_certificate_milestones` (Pelacak Kelulusan Sertifikat Tingkat Tahunan)

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. |
| `student_id` | `UUID` | Ya | — | `FK -> students(id)`. `UNIQUE (student_id, sakamoto_grade_id)`. |
| `sakamoto_grade_id` | `UUID` | Ya | — | `FK -> curriculum_grades(id)`. |
| `academic_cycle_year` | `VARCHAR(9)` | Ya | — | Tahun ajaran sertifikasi aktif (contoh: `'2026/2027'`). |
| `total_coupons_collected` | `SMALLINT` | Ya | `0` | Akumulasi kupon sah pada tingkat ini (syarat SD: `>= 8`). |
| `regular_books_completed` | `SMALLINT` | Ya | `0` | Akumulasi buku reguler tuntas pada tingkat ini (syarat SD: `>= 10`). |
| `star_books_completed` | `SMALLINT` | Ya | `0` | Akumulasi buku bintang tuntas pada tingkat ini (syarat SD: `>= 1`). |
| `is_continued_from_prev_cycle` | `BOOLEAN` | Ya | `FALSE` | `TRUE` bila siswa memilih melanjutkan sisa buku tingkat ini melewati tanggal 1 Juli (kupon tidak di-reset). |
| `status` | `certificate_status_enum` | Ya | `'IN_PROGRESS'` | Otomatis menjadi `'ELIGIBLE_PENDING_ADMIN'` saat ketiga syarat terpenuhi, atau `'FORFEITED_SKIPPED'` jika siswa memilih loncat tingkat. |
| `final_predicate` | `aspect_grade_enum` | Tidak | `NULL` | Predikat akhir pada sertifikat resmi Sakamoto Pusat. |
| `verified_by_admin_id` | `UUID` | Tidak | `NULL` | `FK -> users(id)`. Admin cabang yang memverifikasi pengajuan ke Pusat. |
| `verified_at` | `TIMESTAMPTZ` | Tidak | `NULL` | Waktu verifikasi Admin. |
| `issued_date` | `DATE` | Tidak | `NULL` | Tanggal penerbitan sertifikat resmi dari Sakamoto Pusat. |
| `certificate_number` | `VARCHAR(60)` | Tidak | `NULL` | Nomor seri sertifikat fisik dari Pusat. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |
| `updated_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembaruan terakhir. |

---

## 10. Domain 7: Gamifikasi & Buku Besar Poin Hadiah (*Reward Points Ledger*)

### 10.1 Diagram ERD Domain 7

```mermaid
erDiagram
    branches ||--o{ reward_catalog_items : "katalog_hadiah_cabang"
    students ||--o{ reward_points_ledger : "buku_besar_poin"
    class_sessions |o--o{ reward_points_ledger : "sumber_poin_harian"
    reward_catalog_items |o--o{ reward_points_ledger : "hadiah_ditukar"
    users ||--o{ reward_points_ledger : "dicatat_staf"

    reward_catalog_items {
        uuid id PK
        uuid branch_id FK
        varchar name
        integer points_cost
        integer stock_qty
        text image_url
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    reward_points_ledger {
        uuid id PK
        uuid branch_id FK
        uuid student_id FK
        uuid session_id FK
        uuid reward_item_id FK
        reward_tx_type_enum tx_type
        integer points_delta
        integer balance_after
        text description
        uuid created_by_user_id FK
        timestamptz created_at
    }
```

### 10.2 Spesifikasi Tabel Domain 7

#### 30. Tabel `reward_catalog_items` (Katalog Hadiah Penukaran Poin per Cabang)

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id) ON DELETE CASCADE`. |
| `name` | `VARCHAR(150)` | Ya | — | Nama barang/hadiah fisik di center. |
| `points_cost` | `INTEGER` | Ya | — | `CHECK (points_cost > 0)`. Jumlah poin yang dibutuhkan untuk menukar hadiah ini. |
| `stock_qty` | `INTEGER` | Tidak | `NULL` | Sisa stok barang di lemari hadiah cabang (`NULL` jika tidak melacak stok). |
| `image_url` | `TEXT` | Tidak | `NULL` | *Canonical S3 object key* foto hadiah di IDrive e2 (kategori `REWARD_PRIZE_IMAGE`, referensi `storage_objects.object_key`). |
| `is_active` | `BOOLEAN` | Ya | `TRUE` | Status ketersediaan hadiah. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembuatan baris. |
| `updated_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pembaruan terakhir. |

#### 31. Tabel `reward_points_ledger` (Buku Besar Mutasi Poin Siswa — *Immutable Ledger*)
Terpisah sepenuhnya dari tabel `monthly_reports` (sesuai kesepakatan pemisahan ranah akademik dan gamifikasi). Dapat diinput oleh `TEACHER` maupun `BRANCH_ADMIN` dengan jejak audit penuh.

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Ya | — | `FK -> branches(id)`. |
| `student_id` | `UUID` | Ya | — | `FK -> students(id) ON DELETE CASCADE`. |
| `session_id` | `UUID` | Tidak | `NULL` | `FK -> class_sessions(id) ON DELETE SET NULL`. Terisi otomatis bila poin berasal dari seragam (`+3`) atau lembar benar (`+1/lbr`). |
| `reward_item_id` | `UUID` | Tidak | `NULL` | `FK -> reward_catalog_items(id)`. Terisi apabila mutasi berupa penukaran hadiah fisik. |
| `tx_type` | `reward_tx_type_enum` | Ya | — | `'EARN_UNIFORM'`, `'EARN_WORKSHEET'`, `'REDEEM_PRIZE'`, `'DISCIPLINARY_PENALTY'` (mis. `-100` di KBP), atau `'ADMIN_ADJUSTMENT'`. |
| `points_delta` | `INTEGER` | Ya | — | `CHECK (points_delta <> 0)`. Nilai positif (`+`) untuk penambahan dan negatif (`-`) untuk penukaran/penalti. |
| `balance_after` | `INTEGER` | Ya | — | Saldo berjalan (*running balance*) siswa sesaat setelah transaksi ini dibukukan. |
| `description` | `TEXT` | Ya | — | Keterangan mutasi untuk transparansi di menu *Checkpoint* & Portal Orang Tua. |
| `created_by_user_id` | `UUID` | Ya | — | `FK -> users(id)`. Guru atau Admin pencatat mutasi. |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu pencatatan mutasi (bersifat *append-only*). |

---

## 11. Indeks Kinerja, *Partial Unique Indexes* & Kebijakan *Row-Level Security*

Untuk menjamin kecepatan kueri serta ketepatan aturan bisnis di PostgreSQL, berikut adalah definisi indeks dan kebijakan keamanan basis data yang direkomendasikan:

```sql
-- 1. Pencarian cepat submateri daftar isi dari rentang halaman pada input harian guru
CREATE INDEX idx_book_topics_page_lookup
    ON book_topics (book_id, start_page, end_page);

-- 1b. Keunikan buku komposit (tingkat, bahasa, kode) case-insensitive, pencarian trigram katalog & FK buku mulai siswa (migrasi 0012 + 0014)
CREATE UNIQUE INDEX uq_books_grade_lang_code_upper ON books (curriculum_grade_id, book_language, UPPER(book_code));
CREATE INDEX idx_books_grade_lang_seq ON books (curriculum_grade_id, book_language, sequence_order);
CREATE INDEX idx_books_code_trgm ON books USING GIN (book_code gin_trgm_ops);
CREATE INDEX idx_books_title_trgm ON books USING GIN (title gin_trgm_ops);
CREATE INDEX idx_books_prefix_trgm ON books USING GIN (subject_prefix gin_trgm_ops);
CREATE INDEX idx_book_topics_title_trgm ON book_topics USING GIN (title gin_trgm_ops);
CREATE INDEX idx_students_starting_book ON students (starting_book_id) WHERE starting_book_id IS NOT NULL;

-- 2. Partial Unique Index: mencegah siswa memiliki 2 jadwal rutin aktif di slot yang sama
CREATE UNIQUE INDEX uq_active_student_recurring_slot
    ON student_recurring_schedules (student_id, slot_id)
    WHERE is_active = TRUE AND effective_until IS NULL;

-- 3. Indeks perhitungan cepat okupansi kursi guru (termasuk kursi siswa ON_LEAVE) untuk deteksi Soft Cap 5 siswa
CREATE INDEX idx_recurring_slot_occupancy
    ON student_recurring_schedules (slot_id, is_active)
    WHERE is_active = TRUE;

-- 4. Indeks agregasi log sesi bulanan (menarik sesi Reguler, Cicil & Susulan sesuai bulan periode rapor)
CREATE INDEX idx_class_sessions_report_period
    ON class_sessions (branch_id, student_id, target_report_year, target_report_month);

-- 5. Indeks penghitungan kuota 2x reschedule bulanan per siswa (hanya yang memotong kuota)
CREATE INDEX idx_reschedule_monthly_quota
    ON reschedule_requests (student_id, quota_year, quota_month)
    WHERE counts_toward_monthly_limit = TRUE AND status <> 'CANCELLED';

-- 6. Indeks pemantauan invoice jatuh tempo (cut-off tanggal 10 pukul 12:00 WIB)
CREATE INDEX idx_invoices_unpaid_due
    ON invoices (branch_id, status, due_at)
    WHERE status = 'UNPAID';

-- 7. Indeks riwayat buku besar poin per siswa secara kronologis menurun
CREATE INDEX idx_reward_ledger_student_timeline
    ON reward_points_ledger (student_id, created_at DESC);

-- 8. Contoh Kebijakan PostgreSQL Row-Level Security (RLS) untuk Isolasi Cabang Total
ALTER TABLE students ENABLE ROW LEVEL SECURITY;

CREATE POLICY branch_isolation_students_policy ON students
    USING (
        current_setting('app.current_user_role', true) = 'OWNER'
        OR branch_id = current_setting('app.current_branch_id', true)::uuid
    );
```

---

## 12. Tabel Infrastruktur Penyimpanan Objek S3 (`storage_objects`)

Seluruh gambar dan dokumen yang dikelola SAKURA disimpan di bucket privat **IDrive e2 (S3-compatible)** dan dicatat pada tabel registri **`storage_objects`** dengan kebijakan PostgreSQL RLS (migrasi `0003_storage_objects.sql`). Lihat panduan lengkap di [Panduan Setup IDrive e2 S3 Storage](/architecture/idrive-e2-s3-setup/).

- **ENUM `storage_category_enum`**: `'BRANCH_LOGO'`, `'DIRECTOR_SIGNATURE'`, `'TEACHER_SIGNATURE'`, `'USER_AVATAR'`, `'UPT_WORKSHEET'`, `'MONTHLY_REPORT_PDF'`, `'PAYMENT_PROOF'`, `'REWARD_PRIZE_IMAGE'`.
- **ENUM `storage_object_status_enum`**: `'UPLOADED'`, `'DELETED'`.

| Nama Kolom | Tipe PostgreSQL | Wajib | Default | Keterangan & Aturan Bisnis |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Ya | `gen_random_uuid()` | Primary Key. |
| `branch_id` | `UUID` | Tidak | `NULL` | `FK -> branches(id) ON DELETE SET NULL`. Cabang pemilik berkas untuk isolasi RLS. |
| `uploaded_by_user_id` | `UUID` | Tidak | `NULL` | `FK -> users(id) ON DELETE SET NULL`. Pengguna pengunggah berkas. |
| `category` | `storage_category_enum` | Ya | — | Kategori bisnis berkas (menentukan izin peran, format *magic bytes*, dan batas ukuran). |
| `bucket` | `VARCHAR(120)` | Ya | — | Nama bucket S3 tujuan (contoh: `'sakura'`). |
| `object_key` | `TEXT` | Ya | — | `UNIQUE`. *Canonical object key* di S3 (`{prefix}/branches/{branchId}/{folder}/{uuid}.{ext}` atau `{prefix}/users/{userId}/{folder}/{uuid}.{ext}`). |
| `original_filename` | `VARCHAR(255)` | Ya | — | Nama file asli yang telah disanitasi. |
| `content_type` | `VARCHAR(120)` | Ya | — | Tipe MIME hasil deteksi *magic bytes* (`image/png`, `image/jpeg`, `image/webp`, `application/pdf`). |
| `size_bytes` | `BIGINT` | Ya | — | `CHECK (> 0)`. Ukuran berkas dalam byte. |
| `sha256` | `VARCHAR(64)` | Ya | — | Checksum SHA-256 isi berkas untuk integritas & audit. |
| `status` | `storage_object_status_enum` | Ya | `'UPLOADED'` | Status siklus hidup objek (`'UPLOADED'` atau `'DELETED'`). |
| `created_at` | `TIMESTAMPTZ` | Ya | `NOW()` | Waktu unggah. |
| `deleted_at` | `TIMESTAMPTZ` | Tidak | `NULL` | Waktu penghapusan (*soft delete* di DB + `DeleteObject` di S3). |
