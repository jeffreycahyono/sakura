# Panduan Wawancara Klien (Client Interview Guide)
## Pengembangan Aplikasi Web Pelaporan Belajar Murid Sakamoto (*Parent Progress Report*)

Dokumen ini disusun sebagai panduan wawancara mendalam (*in-depth interview*) kepada pihak manajemen/tim Sakamoto (Center Director / Head Teacher / Admin). Hasil wawancara ini akan menjadi fondasi utama dalam penyusunan **Proposal Rancangan Perangkat Lunak (Software Requirement & Architecture Document)** dan **Pemodelan Basis Data (Entity Relationship Diagram - ERD)**.

---

### Daftar Isi
1. [Profil Bisnis & Ruang Lingkup Organisasi](#1-profil-bisnis--ruang-lingkup-organisasi)
2. [Manajemen Pengguna & Hak Akses (User Roles & Access Control)](#2-manajemen-pengguna--hak-akses-user-roles--access-control)
3. [Manajemen Master Data (Siswa, Guru, Kurikulum Sakamoto)](#3-manajemen-master-data-siswa-guru-kurikulum-sakamoto)
4. [Struktur Data & Komponen Rapor Belajar (Kebutuhan Skema Database)](#4-struktur-data--komponen-rapor-belajar-kebutuhan-skema-database)
5. [Alur Kerja & Siklus Hidup Rapor (Workflow & Approval)](#5-alur-kerja--siklus-hidup-rapor-workflow--approval)
6. [Portal Orang Tua & Mekanisme Pengiriman (Delivery & Notification)](#6-portal-orang-tua--mekanisme-pengiriman-delivery--notification)
7. [Kebutuhan Cetak, Ekspor & Riwayat Data (PDF & Historical Data)](#7-kebutuhan-cetak-ekspor--riwayat-data-pdf--historical-data)
8. [Kebutuhan Non-Fungsional & Teknis (Non-Functional Requirements)](#8-kebutuhan-non-fungsional--teknis-non-functional-requirements)
9. [Prioritas Fitur (MVP vs Fase Lanjutan)](#9-prioritas-fitur-mvp-vs-fase-lanjutan)

---

## 1. Profil Bisnis & Ruang Lingkup Organisasi
*Tujuan: Memastikan apakah sistem dirancang untuk sistem multi-cabang (multi-tenant/franchise) atau satu center tunggal.*

1. **Struktur Cabang / Center:**
   - Apakah aplikasi ini ditujukan untuk **satu cabang saja** (misalnya khusus Center KBP atau JMC Kopo TKI), atau akan digunakan secara **terpusat oleh banyak cabang/franchise** Sakamoto?
   - Jika multi-cabang, apakah setiap cabang memiliki logo, kop surat, data guru, dan data siswa yang terisolasi sendiri-sendiri?
   - *Implikasi Basis Data:* Kebutuhan tabel `tenants` / `centers` / `branches` dan *foreign key* `branch_id` pada seluruh data operasional.

2. **Periode Pelaporan:**
   - Seberapa sering rapor diterbitkan? Apakah murni **bulanan** (*monthly report*), per term/triwulan, atau setiap kali siswa menuntaskan modul tertentu?
   - Apakah periode cut-off pelaporan serentak di akhir bulan kalender?
   - *Implikasi Basis Data:* Relasi tabel `report_periods` (nama periode, bulan, tahun, tanggal cut-off, status aktif/tutup buku).

---

## 2. Manajemen Pengguna & Hak Akses (User Roles & Access Control)
*Tujuan: Menentukan matriks otorisasi (RBAC) dan antarmuka pengguna.*

1. **Aktor / Peran Pengguna dalam Sistem:**
   - Siapa saja yang akan berinteraksi dengan sistem web ini? Apakah mencakup:
     - **Super Admin / Owner Center**: Pengaturan umum, akun, laporan analitik.
     - **Admin Operasional**: Input data siswa, jadwal, pendaftaran modul.
     - **Guru Pembimbing (Teacher/Instructor)**: Input penilaian modul, rating, catatan perkembangan.
     - **Head Teacher / Supervisor**: Melakukan review & verifikasi (approval) rapor sebelum dikirim.
     - **Orang Tua / Wali Murid**: Melihat laporan, mengunduh PDF, memberi tanggapan.
   - *Implikasi Basis Data:* Skema tabel `users`, `roles`, `user_roles`, `permissions`.

2. **Batasan Akses Antar Guru:**
   - Apakah seorang guru hanya boleh melihat dan menginput rapor untuk **siswa yang mereka bimbing**, atau semua guru dapat saling mengedit?
   - Bagaimana jika satu siswa dibimbing oleh lebih dari satu guru (misal guru pengganti)?
   - *Implikasi Basis Data:* Tabel relasi `class_sessions` atau `student_teachers` dengan status aktif/periode.

---

## 3. Manajemen Master Data (Siswa, Guru, Kurikulum Sakamoto)
*Tujuan: Merancang tabel referensi master data yang fleksibel.*

1. **Data Profil Siswa:**
   - Informasi apa saja yang wajib dicatat pada profil siswa?
     - Nama lengkap & nama panggilan
     - Jenjang sekolah formal (*School Grade*: TK, G-1 s.d. G-6, SMP)
     - Asal sekolah formal
     - Tanggal lahir / Usia
     - Status keanggotaan (Aktif, Cuti, Lulus, Drop Out)
     - Preferensi bahasa rapor (*Language Version*: Bahasa Indonesia atau English)
   - Apakah satu akun orang tua bisa menaungi lebih dari 1 siswa (kakak-beradik)?
   - *Implikasi Basis Data:* Relasi `parents` (1) ke `students` (N), kolom `language_preference` pada `students`.

2. **Master Modul & Kurikulum Sakamoto:**
   - Bagaimana struktur kurikulum Sakamoto diklasifikasikan dalam sistem?
     - Kategori Level/Grade: (contoh: Level 1 - 6)
     - Tipe Buku: Modul Reguler (misal: *Whole Number 14, Graphs 3*), Buku Soal Cerita / Aplikasi Logika, Buku Bintang (*Star Book*), dsb.
     - Kode Modul & Judul Modul.
   - Apakah materi latihan di dalam setiap buku memiliki daftar standar (misal: *Latihan 1 - 4*, *Mixed Operations*, *Materi Bilangan Besar*) atau bebas diketik oleh guru?
   - *Implikasi Basis Data:* Tabel `curriculum_levels`, `books` / `modules`, dan opsional `module_topics` / `learning_objectives`.

---

## 4. Struktur Data & Komponen Rapor Belajar (Kebutuhan Skema Database)
*Tujuan: Membedah entitas dan atribut spesifik dari lembar laporan (mengacu pada sampel berkas laporan Sakamoto).*

1. **Rincian Modul yang Dipelajari (*Module Mastery Detail*):**
   - Dalam satu bulan, berapa banyak buku yang biasanya dipelajari oleh seorang siswa? (Bisa 1, 2, atau lebih?)
   - Untuk setiap buku yang dievaluasi, data apa saja yang dicatat?
     - Kode/Nama Buku
     - Rincian Materi / Fokus Pembelajaran (*Learning Focus*)
     - Status: Selesai (*Completed*), Sedang Berjalan (*In Progress*), atau Mengulang (*Review*)?
     - Nilai Evaluasi: Apakah berupa angka kuantitatif (0–100), skala bintang (⭐⭐⭐⭐⭐), deskripsi kualitatif (*Autonomous / Guided*), atau kombinasi keduanya?
     - Tanggal Evaluasi modul tersebut.
   - *Implikasi Basis Data:* Tabel `student_reports` (1) ke `report_module_items` (N).

2. **Ringkasan Performa & Kehadiran (*Performance & Attendance*):**
   - Bagaimana pencatatan kehadiran (*Attendance*)?
     - Apakah dihitung otomatis dari sistem presensi harian (misal `8/8 pertemuan`), atau diinput manual oleh guru saat membuat rapor?
   - Bagaimana parameter *Learning Pace* (Kecepatan Belajar) dinilai? (Skala 1–5: *Fast, Steady, Slow*?)
   - Bagaimana pencapaian keseluruhan (*Overall Achievement*) ditentukan? (*Excellent, Very Good, Good, Need Improvement*)?
   - *Implikasi Basis Data:* Kolom `attendance_present`, `attendance_total`, `learning_pace_score`, `overall_achievement` pada `student_reports`.

3. **Aspek Penilaian Karakter & Soft Skills (*Assessment Aspects*):**
   - Berdasarkan sampel, terdapat aspek penilaian:
     - **Pemahaman Materi** (*Concept Understanding*)
     - **Kemandirian** (*Independence / Autonomy*)
     - **Fokus & Ketelitian** (*Focus & Carefulness*)
     - **Memahami Instruksi** (*Following Instructions / Problem Comprehension*)
   - Apakah daftar aspek penilaian ini **sudah baku/tetap** atau perlu dibuat dinamis agar sewaktu-waktu admin bisa menambah/mengubah aspek?
   - Apakah setiap aspek selalu memiliki rating (1–5 bintang) DAN kolom catatan khusus?
   - Apakah kolom *"Kemampuan yang Harus Ditingkatkan / Fokus Bulan Depan"* wajib diisi?
   - *Implikasi Basis Data:* Tabel `assessment_aspects` (master) dan `report_aspect_ratings` (transaksi per laporan).

4. **Uraian Perkembangan & Analisis Kendala Spesifik (*Teacher's Conclusion & Case Study*):**
   - Pada format Sakamoto, terdapat catatan kasus/contoh soal nyata (misal: *Soal Perbandingan, Soal Cerita Pola Geometri, Jawaban Siswa vs Jawaban Seharusnya*).
   - Apakah analisis contoh soal ini berupa **teks bebas (rich text / markdown)** atau membutuhkan form terstruktur (Input Soal, Input Jawaban Siswa, Input Jawaban Solusi/Kunci)?
   - Apakah guru perlu mengunggah foto lembar kerja siswa atau gambar diagram coretan siswa?
   - *Implikasi Basis Data:* Kolom `evaluation_notes` (rich text/JSON), atau tabel anak `report_case_examples` (relasi 1-N).

5. **Syarat Sertifikasi & Sistem Kupon (*Certification Tracker*):**
   - Terdapat aturan: *Kupon Minimal (8 kupon, 1 bulan = 1 kupon), Target Buku (10 buku reguler + 1 buku bintang)*.
   - Apakah sistem perlu menghitung akumulasi kupon dan progres buku menuju sertifikat secara otomatis (*auto-calculation*), atau hanya catatan manual dari guru?
   - *Implikasi Basis Data:* Tabel `student_certificate_progress` atau `coupons_ledger` jika dihitung otomatis.

6. **Catatan Khusus untuk Orang Tua (*Message to Parents*):**
   - Apakah pesan apresiasi untuk orang tua menggunakan template standar yang bisa dipilih cepat oleh guru (*predefined message templates*), atau selalu ditulis manual dari nol?
   - *Implikasi Basis Data:* Tabel `feedback_templates` untuk mempercepat kerja guru.

---

## 5. Alur Kerja & Siklus Hidup Rapor (Workflow & Approval)
*Tujuan: Memetakan status siklus hidup data (*state machine*) pada tabel laporan.*

1. **Status Alur Rapor:**
   - Bagaimana alur pembuatan rapor dari awal hingga sampai ke orang tua?
     - `DRAFT`: Guru sedang mengisi penilaian.
     - `SUBMITTED`: Guru selesai mengisi, menunggu verifikasi kepala cabang / supervisor.
     - `REVISED`: Supervisor meminta perbaikan catatan/nilai ke guru.
     - `APPROVED`: Disetujui untuk diterbitkan.
     - `PUBLISHED / SENT`: Rapor aktif dan sudah dapat diakses orang tua.
     - `READ`: Orang tua sudah membuka/membaca laporan.
   - Apakah perlu mekanisme approval bertingkat, atau guru bisa langsung menerbitkan (*publish*) sendiri?
   - *Implikasi Basis Data:* Kolom `status`, `approved_by`, `approved_at`, `published_at` pada `student_reports`.

2. **Tanda Tangan & Pengesahan:**
   - Apakah rapor membutuhkan tanda tangan digital (tanda tangan grafis / barcode verifikasi) dari Guru Pembimbing dan/atau Center Director?
   - *Implikasi Basis Data:* Penyimpanan URL aset `signature_image_url` pada profil guru/center atau *hash validation token*.

---

## 6. Portal Orang Tua & Mekanisme Pengiriman (Delivery & Notification)
*Tujuan: Menentukan UX akses orang tua dan integrasi pihak ketiga.*

1. **Model Autentikasi Orang Tua:**
   - Bagaimana cara orang tua melihat rapor anak?
     - **Opsi A (Aplikasi Akun Terdaftar):** Orang tua login menggunakan No. WhatsApp / Email + Password / OTP.
     - **Opsi B (Tautan Rahasia / Magic Link):** Orang tua menerima link aman via WhatsApp/Email dengan token unik (misal: `sakamoto.app/r/abc789xyz`) tanpa perlu mengingat password.
     - **Opsi C (Kombinasi):** Magic link untuk akses cepat satu rapor, login akun jika ingin melihat riwayat seluruh bulan & multi-anak.
   - *Implikasi Keamanan & DB:* Tabel `report_access_tokens` (token, expired_at, view_count, last_accessed_at).

2. **Kanal Notifikasi:**
   - Media apa yang akan digunakan untuk mengirim pengumuman bahwa rapor sudah terbit?
     - WhatsApp Gateway (Fonnte, Wablas, Twilio, dll.)
     - Email (Resend, SendGrid, SMTP)
     - Notifikasi internal / SMS
   - *Implikasi Biaya & Integrasi:* Kebutuhan webhook, logging pengiriman pesan (`notification_logs`).

3. **Interaksi Dua Arah (Feedback Orang Tua):**
   - Apakah orang tua dapat memberikan feedback balik di aplikasi?
     - Konfirmasi tanda terima (*"Sudah dibaca"* / Tombol konfirmasi)
     - Komentar / Catatan balasan dari orang tua untuk guru
     - Rating kepuasan pelayanan / bimbingan
   - *Implikasi Basis Data:* Tabel `report_acknowledgements` atau `report_comments`.

---

## 7. Kebutuhan Cetak, Ekspor & Riwayat Data (PDF & Historical Data)
*Tujuan: Menentukan kebutuhan komputasi rendering dokumen dan retensi data.*

1. **Cetak & Unduh PDF:**
   - Apakah orang tua dan guru tetap membutuhkan file fisik/PDF dengan tata letak rapi (*print-ready layout* / A4) seperti berkas PDF Sakamoto saat ini?
   - Apakah PDF digenerate secara otomatis di server (*server-side rendering* misal Puppeteer/Typst/wkhtmltopdf) atau dicetak lewat browser (*print to PDF*)?
   - *Implikasi Arsitektur:* Kebutuhan antrean background worker (*queue job*) jika PDF digenerate otomatis dalam jumlah besar.

2. **Dukungan Multi-Bahasa Laporan:**
   - Sebagaimana sampel ada laporan berbahasa Indonesia dan laporan versi *English*, apakah format label template laporan harus mendukung lokalisasi (i18n: ID & EN)?
   - *Implikasi UI/DB:* Template label bilingual pada sistem pelaporan.

3. **Grafik Perkembangan Belajar (Historical Analytics):**
   - Apakah orang tua dapat melihat grafik perkembangan anak dari bulan ke bulan (misal: tren kemandirian, tren ketelitian, jumlah buku yang diselesaikan per semester)?
   - *Implikasi Basis Data:* Desain kueri agregasi time-series berbasis `period_date`.

---

## 8. Kebutuhan Non-Fungsional & Teknis (Non-Functional Requirements)
*Tujuan: Menentukan infrastruktur, performa, dan regulasi privasi.*

1. **Perangkat yang Digunakan Pengguna:**
   - Guru menginput rapor mayoritas menggunakan perangkat apa? (Smartphone saat di kelas, iPad/Tablet, atau Laptop/Komputer kantor)?
   - *Implikasi Frontend:* Responsivitas UI (utamakan *Mobile-Friendly* untuk orang tua, dan *Dashboard/Tablet-optimized* untuk input guru).

2. **Privasi & Keamanan Data Anak:**
   - Bagaimana kebijakan perlindungan data siswa (nama, foto, catatan perilaku)?
   - Apakah ada enkripsi data sensitif atau kebijakan penghapusan data siswa yang sudah keluar (*soft delete*)?

3. **Kesiapan Infrastruktur & Anggaran Server:**
   - Berapa estimasi total siswa aktif saat ini dan target 1–3 tahun ke depan?
   - Apakah sudah memiliki domain dan server/hosting sendiri (misal: VPS, Cloud, Shared Hosting), atau perlu rekomendasi paket arsitektur cloud (misal: Vercel + Supabase/PostgreSQL, atau VPS Linux)?

---

## 9. Prioritas Fitur (MVP vs Fase Lanjutan)
*Gunakan lembar kerja ini saat wawancara untuk memberi tanda ceklis [x] pada fitur yang disepakati:*

| Modul Fitur | Kategori | Prioritas Klien (P1: Wajib / P2: Nanti) |
| :--- | :--- | :---: |
| **Manajemen Siswa, Guru & Cabang** | Master Data | [ ] P1 &nbsp;&nbsp; [ ] P2 |
| **Form Input Rapor Bulanan Fleksibel (Modul, Bintang, Nilai)** | Core Feature | [ ] P1 &nbsp;&nbsp; [ ] P2 |
| **Analisis Catatan & Kendala Belajar (Contoh Soal)** | Core Feature | [ ] P1 &nbsp;&nbsp; [ ] P2 |
| **Pilihan Bahasa Rapor (Indonesia / English)** | Core Feature | [ ] P1 &nbsp;&nbsp; [ ] P2 |
| **Approval Workflow (Draft -> Approved -> Published)** | Workflow | [ ] P1 &nbsp;&nbsp; [ ] P2 |
| **Akses Rapor Orang Tua via Link WhatsApp (Tanpa Login Rumit)** | Portal Ortu | [ ] P1 &nbsp;&nbsp; [ ] P2 |
| **Portal Akun Khusus Orang Tua (Login multi-anak)** | Portal Ortu | [ ] P1 &nbsp;&nbsp; [ ] P2 |
| **Ekspor / Unduh PDF Rapor Otomatis Desain Resmi** | Output | [ ] P1 &nbsp;&nbsp; [ ] P2 |
| **Notifikasi Otomatis via WhatsApp Gateway API** | Integrasi | [ ] P1 &nbsp;&nbsp; [ ] P2 |
| **Tanda Tangan Digital Guru & Center Director** | Pengesahan | [ ] P1 &nbsp;&nbsp; [ ] P2 |
| **Pelacak Progres Sertifikat & Kupon Otomatis** | Advanced | [ ] P1 &nbsp;&nbsp; [ ] P2 |
| **Grafik Tren Perkembangan Belajar Siswa (Historical Chart)** | Analytics | [ ] P1 &nbsp;&nbsp; [ ] P2 |
| **Fitur Tanggapan / Feedback dari Orang Tua** | Engagement | [ ] P1 &nbsp;&nbsp; [ ] P2 |

---

### Tips untuk Pewawancara:
> 💡 **Rekomendasi Pendekatan:**  
> Bawalah sampel berkas laporan yang sudah ada (*Alhanan Dzikri Ataki.pdf* dan *David Prasaja Yunus.pdf*) saat wawancara. Tunjukkan bagian-bagian laporan tersebut satu per satu kepada klien sambil mengonfirmasi: *"Apakah bagian ini selalu ada di setiap murid, atau hanya opsional?"* Hal ini akan sangat mempercepat validasi kolom database (apakah atribut bersifat `NOT NULL` atau `NULLABLE`).
