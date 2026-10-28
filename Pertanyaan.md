# ❓ Daftar Pertanyaan & Klarifikasi Kebutuhan Klien
## Proyek: Sistem Informasi Pelaporan Belajar & Operasional Sakamoto (JMC Kopo TKI & KBP)

Dokumen ini memuat daftar pertanyaan mendalam untuk mengklarifikasi hal-hal yang masih ambigu atau belum jelas dari **Wawancara Klien (MoM 06-10-2026)** dan **Sampel Berkas Excel Administrasi**. Klarifikasi ini sangat krusial karena setiap jawaban akan menentukan keputusan **desain arsitektur perangkat lunak** (skema basis data, *state machine*, mekanisme *concurrency/locking*, *background worker*, serta model otorisasi & keamanan).

---

## 📑 Daftar Isi
1. [Sistem Kupon, Paket Belajar & Skema Finansial](#1-sistem-kupon-paket-belajar--skema-finansial)
2. [Kurikulum, Grading & Modul Buku (Buku Reguler vs. Buku Bintang)](#2-kurikulum-grading--modul-buku-buku-reguler-vs-buku-bintang)
3. [Arsitektur Multi-Cabang & Batas Isolasi Data (Multi-Tenancy)](#3-arsitektur-multi-cabang--batas-isolasi-data-multi-tenancy)
4. [Arsitektur Penjadwalan, Kapasitas & Reschedule Engine](#4-arsitektur-penjadwalan-kapasitas--reschedule-engine)
5. [Alur Kerja Pelaporan Belajar & Siklus Hidup Rapor (Dual-Track Reporting)](#5-alur-kerja-pelaporan-belajar--siklus-hidup-rapor-dual-track-reporting)
6. [Portal Orang Tua, Autentikasi & Mekanisme Pengiriman](#6-portal-orang-tua-autentikasi--mekanisme-pengiriman)
7. [Mekanisme Gamifikasi & Poin Hadiah (Reward Points Ledger)](#7-mekanisme-gamifikasi--poin-hadiah-reward-points-ledger)
8. [Integrasi AI Narrative Drafter & Privasi Data Siswa](#8-integrasi-ai-narrative-drafter--privasi-data-siswa)
9. [Matriks Ringkasan Keputusan Arsitektur](#9-matriks-ringkasan-keputusan-arsitektur)

---

## 1. Sistem Kupon, Paket Belajar & Skema Finansial

### 1. Pencatatan Kupon vs. Pembayaran di Muka vs. Kehadiran Sesi
* **Pertanyaan untuk Klien:**
  > **Jika seorang anak mengambil kelas reguler (misal Rp 750.000/bulan), apakah jika orang tua bayar Rp 1.500.000 berarti anak tersebut langsung tercatat di sistem sudah mengumpulkan 2 kupon, ATAUKAH baru pada saat anak membereskan 16 jam pertemuan baru tercatat 2 kupon?**
  - Bagaimana jika orang tua membayar paket multi-bulan berdiskon (seperti pada sampel `invoice.tsv`: paket 3 bulan Nov 2026 – Jan 2027 normal Rp 1.950.000 didiskon menjadi Rp 1.850.000)? Apakah kupon dicatat 3 kupon sekaligus di awal, atau bertahap 1 kupon per bulan?
  - Apakah kupon sah sejak pembayaran berstatus lunas (*Paid*), atau bergantung pada presensi kehadiran tuntas (*Attended*)?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Skema Database:** Menentukan apakah entitas `coupon_ledger` berelasi langsung dengan transaksi pembayaran (`invoices` / `enrollment_packages`), ataukah merupakan agregasi dari kehadiran presensi (`session_attendances`).
  - **Data Integrity:** Kupon tidak boleh dihitung dengan membagi nominal rupiah (`amount_paid / tuition_fee`) karena adanya diskon (promo *Get Student*, multi-paket, dsb.), melainkan harus dicatat sebagai unit kuantitas paket (`package_quantity`).

---

### 2. Kebijakan Sisa Sesi Pertemuan: Masa Berlaku (*Carry-Over*) vs. Hangus (*Expired*)
* **Pertanyaan untuk Klien:**
  > **Satu paket bulanan berisi 8 sesi pertemuan. Jika dalam 1 bulan siswa hanya hadir 6 sesi (karena sakit/izin tanpa sempat reschedule), apakah 2 sesi yang tersisa akan hangus di akhir bulan, atau boleh diakumulasikan/dibawa (*carry-over*) ke bulan berikutnya?**
  - Jika boleh dibawa ke bulan berikutnya, apakah tagihan SPP berikutnya tetap diterbitkan tanggal 10 setiap bulan secara kalender, atau baru ditagih ketika sisa kuota sesi anak habis (model saldo sesi / *punch-card wallet*)?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Session Quota Modeling:** Apakah hak akses belajar dimodelkan berbasis periode waktu tetap (`valid_until: end_of_month`) atau berbasis saldo token (`session_credits_balance`).
  - **Billing Automation:** Menentukan *trigger* pembuatan invoice otomatis bulanan via *Scheduled Cron Job*.

---

### 3. Siklus Reset Kupon: Kalender Sakamoto Pusat (Juli–Juni) vs. Kenaikan Grade Siswa
* **Pertanyaan untuk Klien:**
  > **Siklus sertifikat Sakamoto Pusat berjalan dari Juli hingga Juni tahun berikutnya (minimal 8 kupon). Jika seorang siswa baru mendaftar di bulan Januari di Grade 3, dan pada akhir Juni baru mengumpulkan 6 kupon serta menyelesaikan 6 buku:**
  - Apakah akumulasi kupon anak tersebut otomatis di-reset menjadi 0 pada tanggal 1 Juli?
  - Ataukah kupon tetap berlanjut dan baru di-reset saat anak resmi menuntaskan seluruh materi Grade 3 dan dipromosikan ke Grade 4?
  - Jika kupon di-reset setiap 1 Juli, apakah siswa yang masuk di semester 2 tidak akan pernah bisa mendapatkan sertifikat kelulusan grade kecuali mengambil paket ganda?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Ledger Lifecycle:** Menentukan *trigger* reset kupon: apakah menggunakan *Scheduled Cron Job* tahunan setiap 30 Juni (`annual_academic_year_reset`), atau *Event Trigger* mutasi jenjang siswa (`student_grade_promotion_event`).
  - **Audit Retention:** Kebutuhan tabel arsip riwayat kupon tahunan (`coupon_ledger_history`) untuk audit Owner.

---

### 4. Kebijakan Cuti Siswa (*Leave of Absence* - Rp 100.000/bln) & Penahanan Slot Guru
* **Pertanyaan untuk Klien:**
  > **Siswa yang cuti membayar Rp 100.000/bulan untuk memelihara nomor anggota di pusat (status cuti = 0 kupon, rapor ditiadakan).**
  - Apakah kursi/slot jadwal belajar siswa bersama guru pilihan tetap disimpan (*reserved*), atau dilepas ke siswa lain (*pool released*) selama masa cuti?
  - Apakah sistem harus otomatis mengonversi tagihan bulanan menjadi tagihan cuti Rp 100.000 jika orang tua mengajukan cuti sebelum tanggal 10?
  - Berapa batas maksimal cuti berturut-turut sebelum status siswa otomatis menjadi `INACTIVE` / `DROP_OUT`?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **State Machine Siswa:** Transisi status `ACTIVE` -> `ON_LEAVE` -> `ACTIVE` atau `ACTIVE` -> `ON_LEAVE` -> `INACTIVE`.
  - **Kapasitas Kelas:** Jika kursi dilepas saat cuti, sistem harus mengeksekusi pelepasan alokasi jadwal agar kapasitas guru (maks. 5 siswa) terbuka untuk siswa lain.

---

## 2. Kurikulum, Grading & Modul Buku (Buku Reguler vs. Buku Bintang)

### 5. Kelanjutan Pembelajaran Siswa Lintas Tahun Ajaran (*Curriculum Continuity vs. School Grade*)
* **Pertanyaan untuk Klien:**
  > **Jika seorang siswa kelas satu SD hanya mampu menyelesaikan sampai buku WHN-10 (yang seharusnya ditargetkan sampai WHN-15), lalu di tahun ajaran baru sekolah formal dia naik ke kelas 2 SD:**
  - Saat masuk kembali ke Sakamoto di tahun ajaran baru, apakah siswa tersebut **belajar meneruskan ke buku WHN-11** (mengikuti ritme kemampuan individualnya), ataukah **langsung loncat ke WHN-16** untuk kelas 2?
  - Jika langsung loncat ke WHN-16, bagaimana penanganan materi prasyarat yang belum tuntas di WHN-11 s.d. WHN-15?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Modul Prasyarat (*Prerequisites Engine*):** Menentukan apakah relasi antar-buku bersifat *Strict Linear Dependency* (wajib tuntas buku sebelumnya untuk membuka buku berikutnya) atau *Independent Assignment* (guru/admin bebas menentukan buku awal siswa).
  - **Pemisahan Entitas:** Memisahkan atribut `school_grade` (jenjang sekolah formal) dengan `current_sakamoto_grade` dan `active_book_id` pada tabel `students`.

---

### 6. Identifikasi Master Data Buku: Buku Reguler vs. Buku Bintang (*Star Book*)
* **Pertanyaan untuk Klien:**
  > **Di berkas contoh master data buku (`SD.tsv`, `SMP.tsv`), belum ada keterangan mana buku reguler dan mana Buku Bintang (*Star Book*).**
  - Apakah di rekaman video diperlihatkan contoh fisik atau daftar nama buku reguler VS buku bintang?
  - Bagaimana cara membedakan Buku Reguler dan Buku Bintang di sistem kurikulum Sakamoto: apakah Buku Bintang memiliki kodefikasi unik tersendiri (misal berawalan `STB` / `STAR`), ataukah merupakan nomor urut buku tertentu dalam serial WHN/SHP?
  - Kapan persisnya Buku Bintang diberikan: apakah tepat setelah menuntaskan 10 buku reguler, atau di akhir grade sebagai buku penutup?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Katalog Kurikulum:** Penambahan atribut `is_star_book` (boolean) atau enum `book_type` (`REGULAR`, `STAR_BOOK`, `FUN_BOOK`) pada tabel `books`.
  - **Sertifikasi Engine:** Logika validasi otomatis syarat sertifikat: `COUNT(regular_books_completed) >= 10 AND COUNT(star_books_completed) >= 1 AND coupon_count >= 8`.

---

### 7. Pengulangan Materi EHB (*Achievement Test KKM 70*) & Riwayat Skor
* **Pertanyaan untuk Klien:**
  > **KKM EHB ditetapkan 70. Jika siswa mendapat nilai < 70, siswa mengulang bagian latihan yang salah (bukan mengulang 1 buku utuh).**
  - Jika anak mengulang bagian yang salah, apakah guru menginput nilai EHB yang baru (revisi nilai) menimpa nilai lama, atau sistem mencatat riwayat beberapa kali tes (*multiple test attempts*)?
  - Apakah ada batas maksimal pengulangan tes EHB sebelum anak diwajibkan mengulang buku secara menyeluruh?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Skema EHB:** Apakah tabel `student_book_reports` menyimpan 1 baris per buku (*latest score only*), atau ada tabel riwayat `book_test_attempts` (mencatat attempt 1, attempt 2, tanggal, dan nilai).

---

## 3. Arsitektur Multi-Cabang & Batas Isolasi Data (Multi-Tenancy)

### 8. Model Isolasi Data Cabang (JMC Kopo TKI vs. Center KBP)
* **Pertanyaan untuk Klien:**
  > **Sistem akan digunakan bersama oleh cabang JMC Kopo TKI dan KBP.**
  - Apakah data operasional antara cabang Kopo TKI dan cabang KBP harus **terisolasi total** (guru dan admin TKI tidak boleh melihat siswa, jadwal, dan keuangan KBP, begitu pula sebaliknya), dengan pengecualian Owner yang dapat melihat seluruh cabang?
  - Apakah ada guru atau admin yang bertugas di kedua cabang sekaligus (misal Senin–Rabu di TKI, Kamis–Sabtu di KBP)?
  - Jika ada siswa yang pindah cabang (dari TKI ke KBP), apakah data nilai EHB, histori buku, kupon, dan poin reward otomatis terbawa (*migrated*) ke cabang baru?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Multi-Tenancy Pattern:** Menggunakan **Row-Level Tenancy (Single Database dengan kolom `branch_id` pada seluruh tabel data operasional)** dengan *PostgreSQL Row Level Security (RLS)*, bukan multi-database terpisah.
  - **Global vs. Branch Master Data:** Tabel kurikulum modul (`books`) bersifat global, sedangkan siswa (`students`), staf (`users`), jadwal (`class_sessions`), dan pembayaran (`invoices`) terikat pada `branch_id`.

---

### 9. Entitas Legal, Rekening Pembayaran & Kop Surat Cetak
* **Pertanyaan untuk Klien:**
  > **Pada sampel invoice TKI, rekening bank tertera atas nama CV Kreatif Tangkas Logika (BCA 5151386688).**
  - Apakah cabang KBP memiliki nama rekening bank, nomor rekening, alamat center, dan nomor WhatsApp admin yang berbeda?
  - Apakah format penomoran invoice (misal `INV-TKI-...`) dan NIS siswa (misal `SS07028...`) memiliki prefix/kode unik per cabang?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Branch Profile Schema:** Tabel `branches` wajib menyimpan field konfigurasi: `legal_entity_name`, `bank_name`, `bank_account_number`, `bank_account_holder`, `logo_url`, `stamp_image_url`, `invoice_prefix`, dan `nis_prefix`.

---

## 4. Arsitektur Penjadwalan, Kapasitas & Reschedule Engine

### 10. Pola Penjadwalan: Sesi Berulang (*Recurring Rule*) vs. Kalender Dinamis
* **Pertanyaan untuk Klien:**
  > **Siswa belajar 2 sesi seminggu (1 jam/sesi). Guru mengajar maraton dengan kapasitas maks. 5 siswa per sesi.**
  - Apakah jadwal siswa selalu **tetap dan berulang setiap minggu** (contoh: David selalu datang setiap Selasa & Kamis pukul 15:00 bersama Miss Marlin)?
  - Bagaimana penanganan sesi yang jatuh pada **hari libur nasional / cuti bersama**: apakah sesi otomatis ditiadakan dan dialihkan ke jadwal pengganti, atau kuota bulan tersebut disesuaikan?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Schedule Modeling:** Tabel aturan jadwal berulang mingguan (`student_recurring_schedules`) yang memproyeksikan sesi harian riil (`session_instances`) via *background worker*.
  - **Holiday Calendar Service:** Tabel `center_holidays` untuk mencegah sistem menandai siswa absen (*absent*) pada hari libur resmi center.

---

### 11. Validasi Reschedule (Maks. 2x/Bulan) & Pencegahan *Race Condition*
* **Pertanyaan untuk Klien:**
  > **Toleransi reschedule dibatasi maksimal 2 kali per bulan kalender.**
  - Apakah permohonan reschedule diajukan sendiri oleh orang tua melalui Web Portal (*Self-service Reschedule*), atau **wajib melalui Admin** yang mengubah jadwal di sistem setelah konfirmasi via WhatsApp?
  - Jika orang tua bisa memilih sendiri jadwal pengganti di Web Portal:
    - Berapa jam batas minimal pengajuan sebelum kelas dimulai (*cut-off time*, misal minimal 4 jam sebelumnya)?
    - Bagaimana jika ada 2 orang tua secara bersamaan memilih 1 sisa kursi terakhir yang kosong di slot guru yang sama (*race condition*)?
  - Apakah kuota 2 kali reschedule dihitung berdasarkan bulan terjadinya sesi yang dibatalkan, atau bulan pelaksanaan sesi pengganti?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Concurrency Locking:** Diperlukan *pessimistic locking* (`SELECT ... FOR UPDATE`) atau *distributed lock* saat proses klaim kursi reschedule agar kapasitas maks. 5 tidak pernah jebol.
  - **Quota Enforcement:** Tabel `reschedule_logs` dengan fungsi agregasi `COUNT()` berfilter `student_id` dan bulan terkait.

---

## 5. Alur Kerja Pelaporan Belajar & Siklus Hidup Rapor (Dual-Track Reporting)

### 12. Siklus Hidup & Otorisasi Rapor (*Report Approval Workflow*)
* **Pertanyaan untuk Klien:**
  > **Vanny menyatakan tidak ada struktur supervisor guru bertingkat di Sakamoto.**
  - Bagaimana alur penerbitan rapor bulanan sebelum sampai ke tangan orang tua:
    - **Opsi A (Direct Publish):** Guru menginput nilai dan catatan, lalu langsung menekan tombol *Publish*. Orang tua seketika dapat melihat rapor.
    - **Opsi B (Review Admin/Owner):** Guru menyimpan draf (`SUBMITTED`), Admin/Owner meninjau kelayakan tata bahasa, lalu menyetujui (*Approve & Publish*).
  - Jika rapor sudah terlanjur dipublikasikan ke orang tua, apakah Guru atau Admin masih boleh mengedit jika ada koreksi nilai? Apakah revisi tersebut dicatat dalam riwayat perubahan (*audit log*)?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **State Machine Rapor:** `DRAFT` -> `PUBLISHED` (Opsi A) atau `DRAFT` -> `SUBMITTED` -> `APPROVED` -> `PUBLISHED` (Opsi B).
  - **Cache Invalidation:** Jika ada revisi pasca-terbit, berkas PDF di *storage* harus di-generate ulang (*cache busting*).

---

### 13. Penanganan Guru Pengganti (*Backup / Substitute Teacher*)
* **Pertanyaan untuk Klien:**
  > **Guru diizinkan melihat murid center lain untuk kebutuhan mengajar cadangan jika guru utama berhalangan hadir.**
  - Jika seorang siswa diajar oleh Guru Pengganti selama 2–3 pertemuan dalam satu bulan:
    - Siapa yang menandatangani rapor bulanan dan menyusun narasi evaluasi perkembangan?
    - Apakah Guru Pengganti hanya bertugas menginput nilai EHB modul yang tuntas saat ia mengajar, sedangkan narasi akhir bulan tetap dibuat oleh Guru Utama?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Schema Separation:** Tabel `student_book_reports` mencatat `evaluated_by_teacher_id` (guru riil yang menguji EHB), sedangkan `monthly_reports` menyimpan `primary_teacher_id` dan `signer_teacher_id`.

---

### 14. Format Input Studi Kasus Kendala Soal (*Mistake Analysis*)
* **Pertanyaan untuk Klien:**
  > **Pada sampel rapor TKI (Alhanan), terdapat contoh soal nyata (Soal Perbandingan & Pola Geometri) lengkap dengan soal, jawaban siswa, dan solusi benar. Pada sampel KBP (David), bagian ini tidak ada.**
  - Apakah studi kasus kesalahan soal ini **wajib ada pada seluruh rapor bulanan murid**, atau bersifat **opsional** (hanya jika ada kendala menonjol)?
  - Bagaimana bentuk formulir input guru:
    - Apakah berupa teks bebas (*Rich Text / Markdown Editor*)?
    - Apakah formulir terstruktur (Field: Judul Materi, Teks Soal, Jawaban Siswa, Solusi/Kunci)?
    - Apakah guru perlu mengunggah foto lembar coretan fisik anak?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Entity Modeling:** Jika terstruktur, membutuhkan tabel anak `report_case_studies` (1 rapor memiliki N studi kasus). Jika teks bebas, cukup 1 kolom teks/JSONB pada `monthly_reports`.
  - **Storage Integration:** Jika mendukung foto lembar kerja, diperlukan integrasi *Object Storage* (Cloudflare R2 / AWS S3) dan *image compression* di sisi browser.

---

### 15. Harmonisasi Metrik Khas KBP vs. Format TKI
* **Pertanyaan untuk Klien:**
  > **Klien sepakat format laporan diseragamkan.**
  - Apakah metrik khas KBP seperti *Learning Pace* (Fast/Steady/Slow), *Overall Achievement* (Excellent/Very Good/Good), dan *Catatan Apresiasi Orang Tua (Thank you note)* akan tetap dipertahankan pada template rapor terpadu?
  - Apakah pesan apresiasi untuk orang tua menggunakan template standar yang bisa dipilih cepat oleh guru (*predefined message templates*), atau selalu ditulis manual?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Schema Attributes:** Kolom enum `learning_pace`, `overall_achievement`, dan tabel master `feedback_templates`.

---

## 6. Portal Orang Tua, Autentikasi & Mekanisme Pengiriman

### 16. Model Autentikasi Orang Tua & Penanganan Akun Kakak-Beradik (*Multi-Child*)
* **Pertanyaan untuk Klien:**
  > **Diinginkan akses yang mudah bagi orang tua tanpa password yang rumit, namun orang tua juga memerlukan dasbor untuk memantau riwayat anak, sisa pertemuan, dan poin.**
  - Bagaimana metode akses orang tua ke sistem:
    - **Opsi 1 (Magic Link per Laporan):** Link unik via WhatsApp (misal `sakamoto.id/r/token123`) yang langsung membuka rapor tanpa login.
    - **Opsi 2 (Akun Portal Mandiri):** Login menggunakan Nomor WhatsApp + Password / OTP.
    - **Opsi 3 (Sistem Hibrida):** Magic link untuk akses cepat satu rapor, login akun jika ingin melihat dasbor lengkap seluruh bulan & riwayat kakak-beradik.
  - Jika 1 orang tua memiliki 2–3 anak di Sakamoto, apakah dasbor mereka otomatis menampilkan *switcher* profil seluruh anaknya di bawah satu nomor kontak orang tua?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Auth Architecture:** Jika opsi Hibrida, skema tabel `parents` memiliki relasi 1-ke-Banyak terhadap `students`. Tabel `report_access_tokens` menyimpan *secure token* dengan batas masa aktif (*expiry date*).
  - **Security:** Token harus berupa string kriptografi acak (*hash-based*) untuk mencegah eksploitasi enumerasi URL.

---

### 17. Otomasi Pengiriman Pesan WhatsApp (API Gateway vs. Click-to-Chat)
* **Pertanyaan untuk Klien:**
  > **Admin terbiasa berkomunikasi manual via chat WhatsApp pribadi.**
  - Untuk rilis awal (MVP), apakah sistem wajib terintegrasi dengan **WhatsApp Gateway API Otomatis** (seperti Fonnte, Wablas, atau Twilio) yang mengirim pesan otomatis langsung dari server?
  - Ataukah cukup tombol **"Kirim WhatsApp"** di dasbor Admin/Guru yang membuka aplikasi WhatsApp Web/Mobile dengan teks draf dan tautan rapor yang sudah terisi otomatis (*Click-to-Chat*)?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Infrastructure & Cost:** API Gateway memerlukan langganan pihak ketiga, penanganan nomor anti-banned, dan *asynchronous background queue* (BullMQ / Redis).
  - **Architecture Simplicity:** Tombol Click-to-Chat berjalan sepenuhnya di sisi *frontend* tanpa infrastruktur server tambahan pada tahap MVP.

---

## 7. Mekanisme Gamifikasi & Poin Hadiah (Reward Points Ledger)

### 18. Waktu & PIC Penginputan Poin Harian (*Mencegah Bottleneck Guru*)
* **Pertanyaan untuk Klien:**
  > **Poin diberikan setiap sesi: +3 poin memakai seragam, +1 poin per lembar latihan benar. Namun, guru mengajar maraton tanpa jeda istirahat.**
  - Kapan dan oleh siapa poin harian ini diinput ke sistem:
    - Apakah Guru menginput cepat (*quick checklist* seragam & jumlah lembar) di 2 menit terakhir sesi kelas?
    - Ataukah Admin (Dina) yang mencatat poin seragam saat presensi di depan, sedangkan poin lembar latihan direkap secara berkala?
  - Berapa rata-rata lembar kerja yang diselesaikan anak per sesi (apakah guru menghitung lembar satu per satu setiap hari, atau diakumulasikan per buku)?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **UI/UX Input Flow:** Jika dilakukan guru di kelas, antarmuka entri poin harus berupa *one-tap stepper counter* yang sangat cepat di tablet/ponsel tanpa reload halaman.
  - **Ledger Schema:** Tabel `reward_point_transactions` mencatat `student_id`, `session_id`, `points_earned`, `transaction_type` (`UNIFORM` / `WORKSHEET`), dan `created_by`.

---

### 19. Mekanisme Penukaran Hadiah (*Reward Redemption*)
* **Pertanyaan untuk Klien:**
  > **Orang tua dan anak sering menanyakan akumulasi poin untuk ditukarkan hadiah fisik di center.**
  - Apakah sistem membutuhkan **Katalog Hadiah Digital** di portal orang tua (bisa melihat foto hadiah, stok, dan mengajukan klaim tukar poin)?
  - Ataukah penukaran murni dilakukan fisik di meja center, dan Admin hanya mencatatkan transaksi pengurangan saldo poin (*debit redeem*) di aplikasi?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Scope Management:** Jika katalog digital masuk ke MVP, dibutuhkan tabel master `reward_items` (foto, stok, poin) dan tabel transaksi `reward_redemptions`. Jika offline, cukup formulir mutasi debet poin sederhana.

---

## 8. Integrasi AI Narrative Drafter & Privasi Data Siswa

### 20. Model Eksekusi AI Drafter: On-Demand vs. Scheduled Batch
* **Pertanyaan untuk Klien:**
  > **Diusulkan fitur AI untuk mengompilasikan catatan per-buku dan nilai EHB menjadi draf narasi evaluasi bulanan yang profesional.**
  - Bagaimana alur kerja yang diinginkan guru:
    - **On-Demand:** Guru mengklik tombol *"Generate AI Draft"* di formulir rapor saat sedang menilai siswa tersebut, lalu menyunting hasilnya?
    - **Batch Processing:** Sistem otomatis men-generate draf narasi untuk seluruh siswa aktif pada tanggal cut-off akhir bulan, sehingga saat guru membuka sistem, draf narasi sudah siap ditinjau?
  - Apakah bahasa hasil draf narasi harus otomatis menyesuaikan dengan preferensi bahasa siswa (Bahasa Indonesia untuk murid reguler, Bahasa Inggris untuk murid kelas English Version)?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Compute & Timeout:** Pemanggilan AI On-Demand membutuhkan streaming SSE (*Server-Sent Events*) atau endpoint asinkron agar tidak terkena HTTP timeout (30–60 detik) saat LLM melakukan inferensi.
  - **Multi-Lingual Prompts:** Template prompt LLM harus memiliki parameter lokalitas bahasa (`target_language: 'id' | 'en'`).

---

### 21. Keamanan & Kepatuhan Perlindungan Data Pribadi Anak (*Data Privacy*)
* **Pertanyaan untuk Klien & Tim Pengembang:**
  > **Penggunaan LLM pihak ketiga (Google Gemini / OpenAI) melibatkan transmisi data ke cloud eksternal.**
  - Apakah nama lengkap siswa, usia, dan riwayat kendala belajar aman dikirimkan ke API AI pihak ketiga?
  - Ataukah arsitektur backend wajib melakukan **penyamaran data sensitif (*PII Masking / Anonymization*)** sebelum dikirim ke AI (misal: mengganti nama siswa menjadi `[Murid]` dan mengembalikannya ke nama asli setelah respons diterima)?
* **Implikasi Desain Arsitektur Perangkat Lunak:**
  - **Security Middleware:** Membangun *Prompt Sanitizer Middleware* pada AI service layer untuk memastikan kepatuhan privasi data anak.

---

## 9. Matriks Ringkasan Keputusan Arsitektur

Berikut adalah pemetaan bagaimana jawaban klien terhadap pertanyaan-pertanyaan di atas akan menentukan komponen teknis utama sistem:

| No | Domain Masalah | Komponen Arsitektur Terdampak | Pilihan Solusi A | Pilihan Solusi B |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Kupon & Billing** | Desain Ledger & Formula Kupon | Terikat pada Unit Paket Pembelian (`package_quantity`) | Dihitung dari Total Kehadiran Sesi Presensi |
| **2** | **Sisa Sesi Belajar** | Session Quota Management | Hangus di Akhir Bulan Kalender (*Strict Monthly*) | Saldo Sesi Akumulatif (*Punch-Card Carry-Over*) |
| **3** | **Reset Kupon Tahunan**| Ledger Reset Scheduler | Cron Job Tetap per 1 Juli (Kalender Pusat) | Event Trigger Kenaikan Jenjang Grade Siswa |
| **4** | **Cuti Siswa (Rp 100k)**| State Machine & Kapasitas Kelas | Kursi Tetap Ditahan (*Reserved Seat*) | Kursi Dilepas ke Murid Lain (*Released Seat*) |
| **5** | **Kelanjutan Buku** | Modul Prerequisites Engine | Strict Linear (Harus Lulus Buku Sebelumnya) | Fleksibel / Manual Override oleh Guru/Admin |
| **6** | **Master Buku Bintang** | Schema Katalog Kurikulum | Kolom Flag `is_star_book` pada Tabel `books` | Tabel Terpisah Khusus Star Books |
| **7** | **Multi-Cabang** | Model Isolasi Database | Single Database Multi-Tenant (`branch_id` + RLS) | Database / Schema Terpisah per Cabang |
| **8** | **Mekanisme Reschedule**| Concurrency & Capacity Locking | Self-Service di Portal Ortu (Pessimistic Lock) | Manual Assisted via Chat Admin WhatsApp |
| **9** | **Approval Rapor** | State Machine Pelaporan | Direct Publish oleh Guru (`DRAFT -> PUBLISHED`) | Verifikasi Bertingkat (`DRAFT -> REVIEW -> PUBLISH`) |
| **10**| **Studi Kasus Soal** | Schema Laporan & Asset Storage | Formulir Terstruktur (DB Child Table) + Foto S3 | 1 Kolom Teks Bebas (Rich Text / Markdown) |
| **11**| **Akses Orang Tua** | Authentication & Security Service | Magic Link Tokenized URL (Akses Cepat) | Akun Portal Login Penuh (WhatsApp/OTP) |
| **12**| **Notifikasi WhatsApp** | Message Queue & Integrasi API | WhatsApp Gateway API Otomatis (BullMQ Queue) | Frontend Click-to-Chat URL (Tanpa Biaya API) |
| **13**| **Poin Gamifikasi** | Ledger Transaksi Poin | Quick Stepper Counter di Layar Guru Kelas | Rekapitulasi Manual di Meja Presensi Admin |
| **14**| **AI Narrative Drafter**| LLM Integration & Middleware | On-Demand SSE Streaming + PII Sanitizer | Background Scheduled Batch Queue Akhir Bulan |

---

*Dokumen ini siap digunakan sebagai lembar kerja panduan resmi pada sesi wawancara klarifikasi berikutnya bersama pihak manajemen Sakamoto.*
