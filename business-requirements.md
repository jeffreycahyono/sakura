# 📘 Dokumen Spesifikasi Kebutuhan Perangkat Lunak (SRS / BRD)
## Business Requirements Document & Software Requirements Specification
### Sistem Manajemen Pelaporan Belajar Siswa (*Sakamoto Parent Progress Report*) & Portal Operasional Center

---

## 📑 Lembar Kontrol & Metadata Dokumen

| Parameter Dokumen | Informasi Spesifikasi |
| :--- | :--- |
| **Judul Proyek** | Sistem Informasi Pelaporan Belajar Siswa Terpadu (*Sakamoto Parent Progress Report & Center Management System*) |
| **Klien / Pemangku Kepentingan** | **Sakamoto Center** (Cabang JMC Kopo TKI & Cabang KBP)<br>• **Ms. Vanny** (*Center Owner & Director*)<br>• **Ms. Dina** (*Admin Operasional Cabang*) |
| **Lead Developer & System Analyst** | **Jeff** (*Lead Architect & Software Developer*) |
| **Versi Dokumen** | **Versi 1.0 (Final Draft for Client Approval)** |
| **Tanggal Pembaruan Terakhir** | 26 Oktober 2026 |
| **Status Dokumen** | Diserahkan untuk Penelaahan & Persetujuan Klien (*Ready for Formal Review*) |
| **Tujuan Dokumen** | Memastikan kesamaan pemahaman mutlak antara pihak pengembang (software developer) dan pihak klien (*owner* & admin) mengenai seluruh alur proses bisnis, kebutuhan fungsional per domain/modul, matriks hak akses, serta batasan teknis sebelum perancangan arsitektur basis data dan kode program dimulai. |
| **Dokumen Sumber & Rujukan** | • [Notulensi Wawancara Mendalam (MoM 06-10-2026)](file:///home/albertus/sandbox/Sakamoto%20Vanny/client-interviews/2026-10-06-Minute-of-Meeting-Jeff-Vanny-Dina.md)<br>• [Transkrip Wawancara Klien (06-10-2026)](file:///home/albertus/sandbox/Sakamoto%20Vanny/client-interviews/2026-10-06%20Jeff-Vanny-Dina.txt)<br>• [Spesifikasi Fitur Sistem](file:///home/albertus/sandbox/Sakamoto%20Vanny/fitur.md)<br>• [Proposal Perancangan Perangkat Lunak](file:///home/albertus/sandbox/Sakamoto%20Vanny/Proposal-Perancangan-Perangkat-Lunak-Sakamoto.md)<br>• [Sistem Kupon & Sertifikasi Sakamoto](file:///home/albertus/sandbox/Sakamoto%20Vanny/Sistem-Kupon-dan-Sertifikasi-Sakamoto.md)<br>• [Daftar Klarifikasi Kebutuhan Klien](file:///home/albertus/sandbox/Sakamoto%20Vanny/Pertanyaan.md)<br>• Sampel Data Riil: [siswa.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/siswa.tsv), [EHB.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/EHB.tsv), [pembayaran-biaya-kursus-2026.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/pembayaran-biaya-kursus-2026.tsv), [invoice.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/invoice.tsv), [pelunasan.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/pelunasan.tsv), [get-student.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/get-student.tsv)<br>• Sampel Rapor Eksisting: [Alhanan Dzikri Ataki.md](file:///home/albertus/sandbox/Sakamoto%20Vanny/Sample%20Reports/Alhanan%20Dzikri%20Ataki.md), [David Prasaja Yunus.md](file:///home/albertus/sandbox/Sakamoto%20Vanny/Sample%20Reports/David%20Prasaja%20Yunus.md)<br>• Katalog Kurikulum Modul: [TK.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/buku-sakamoto/TK.tsv), [SD.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/buku-sakamoto/SD.tsv), [SMP.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/buku-sakamoto/SMP.tsv) |

---

## 🎯 Ringkasan Eksekutif & Latar Belakang Bisnis

### 1. Konteks Lembaga Sakamoto
Sakamoto adalah lembaga pendidikan matematika spesialis metode penalaran logika (*thinking math method*) yang berasal dari Jepang. Pembelajaran berfokus pada pemahaman konsep yang mendalam dan sistematis menggunakan pemodelan diagram logika dan soal cerita bertingkat (*word problems*). Jenjang pendidikan yang dilayani mencakup:
* **Taman Kanak-Kanak (TK)**: Pengenalan konsep ruang, pola, perbandingan visual, dan motorik kognitif (total 35 modul).
* **Sekolah Dasar (SD / Grade 1 s.d. 6)**: Mayoritas siswa (populasi terbesar). Setiap grade memiliki kurikulum bertingkat (~15 modul/tahun) mencakup *Whole Numbers* (WHN), *Shapes* (SHP), *Measurement* (MSR), *Graphs* (GRPH), *Percentage* (PER), serta **Buku Bintang (*Star Book*)** untuk pengayaan tingkat lanjut.
* **Sekolah Menengah Pertama (SMP / Grade 7 s.d. 9)**: Pembelajaran aljabar lanjutan, geometri analitik, dan logika terapan.

### 2. Permasalahan Nyata di Lapangan (*Pain Points*)
Berdasarkan wawancara mendalam bersama Ms. Vanny (*Owner*) dan Ms. Dina (*Admin*):
1. **Beban Administratif Guru**: Guru mengajar secara maraton dari pukul 11:00 hingga 18:00 WIB (Senin–Jumat) kadang tanpa jeda jam luang. Mengetik draf rapor satu per satu peranak menyita banyak waktu di luar jam kerja (*burnout risk*).
2. **Ketidakmungkinan Pelaporan Harian**: Pelaporan harian per pertemuan terbukti tidak layak (*unfeasible*) karena jadwal kelas yang padat. Dibutuhkan strategi pelaporan yang berfokus pada **ketuntasan modul per-buku** dan **rapor komprehensif bulanan**.
3. **Disparitas Format Pelaporan Antar Cabang**: Cabang JMC Kopo TKI menyajikan narasi kualitatif dan studi kasus soal ([Alhanan Dzikri Ataki.md](file:///home/albertus/sandbox/Sakamoto%20Vanny/Sample%20Reports/Alhanan%20Dzikri%20Ataki.md)), sedangkan cabang KBP menyajikan ringkasan metrik performa ringkas ([David Prasaja Yunus.md](file:///home/albertus/sandbox/Sakamoto%20Vanny/Sample%20Reports/David%20Prasaja%20Yunus.md)). Pihak manajemen menghendaki **format tunggal terstandarisasi**.
4. **Kebutuhan Transparansi Bagi Orang Tua**: Orang tua murid memerlukan sarana digital yang elegan dan mudah diakses melalui ponsel pintar (*mobile-friendly*) untuk memantau buku yang sedang dipelajari anak, nilai ujian Evaluasi Hasil Belajar (EHB), sisa sesi pertemuan, dan akumulasi poin hadiah.
5. **Kompleksitas Aturan Sertifikasi Resmi Sakamoto Pusat**: Adanya aturan ganda yang ketat mengenai syarat sertifikat tahunan (siklus Juli s.d. Juni) yang mewajibkan akumulasi **minimal 8 kupon pembayaran** dan **minimal 10 buku reguler + 1 buku bintang**, serta perbedaan penanganan siswa cepat (*fast learners*) dan kebijakan cuti (*leave of absence*).

### 3. Visi Solusi & Prinsip Modularitas
Sistem dirancang sebagai **Aplikasi Web Terpadu** yang memisahkan secara tegas antara:
* ⭐ **Fitur Utama (Core Focus)**: Manajemen Pelaporan Belajar Siswa kepada Orang Tua (*Dual-Track Progress Reporting*), Asistensi Draf Narasi AI (*Teacher Co-Pilot*), serta Portal Progres Orang Tua (*Mobile Web*).
* ⚙️ **Fitur Pendukung (Supporting Features)**: Tata kelola operasional center mencakup kontrol kapasitas kelas (maks. 5 siswa/guru), presensi cepat, gamifikasi poin, pelacakan kupon sertifikasi, dan administrasi paket kursus.

> [!IMPORTANT]
> **Prinsip Pembagian Modul (Domain-Driven Architecture)**:
> Seluruh kebutuhan dalam dokumen ini dikelompokkan ke dalam 11 domain permasalahan mandiri (MOD-01 sampai MOD-11). Setiap modul memiliki batas dependensi yang jelas, sehingga memungkinkan tim developer mengerjakan terlebih dahulu modul-modul esensial (*Fase 1: MVP Core Reporting*) dan meluncurkan modul operasional serta kecerdasan buatan pada fase berikutnya tanpa merombak struktur dasar.

---

## 👥 Analisis Pengguna & Matriks Hak Akses (RBAC)

Sistem melayani empat aktor utama dengan isolasi hak akses (*Role-Based Access Control*) yang ketat:

```mermaid
flowchart TD
    subgraph Aktor Sistem Sakamoto
        SA["👑 Super Admin / Center Owner<br>(Ms. Vanny - Multi Cabang)"]
        AD["💼 Admin Cabang Operasional<br>(Ms. Dina - 1 Staf per Cabang)"]
        TC["👩‍🏫 Guru Pembimbing / Teacher<br>(Pengajar Kelas & Mode Backup)"]
        PR["👨‍👩‍👧 Orang Tua / Siswa<br>(Parent - Akses Mobile Tanpa Password)"]
    end

    subgraph Domain Kebutuhan
        D_CORE["⭐ Domain Utama: Manajemen Rapor Belajar & Nilai"]
        D_OPS["⚙️ Domain Operasional: Siswa, Jadwal, Presensi, Billing & Kupon"]
    end

    SA -->|Supervisi Multi-Cabang & Mutu Rapor| D_CORE
    SA -->|Kontrol Finansial, Kurikulum & Kupon Global| D_OPS

    AD -->|Otorisasi Terbit & Notifikasi Ortu| D_CORE
    AD -->|Operasional Harian, Kuota Kelas & Kasir| D_OPS

    TC -->|Input Skor EHB, 5 Aspek Belajar & Draf AI| D_CORE
    TC -->|Input Poin Sesi & Mode Backup Murid| D_OPS

    PR -->|Pantau Rapor, Unduh PDF A4, Linimasa Modul| D_CORE
    PR -->|Cek Sisa Sesi, Jadwal & Saldo Poin Hadiah| D_OPS
```

### Matriks Otorisasi Fungsional Terperinci

| Kode Modul | Domain Fungsional | Super Admin (Owner) | Admin Cabang (Dina) | Guru (Teacher) | Orang Tua (Parent) |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **MOD-01** | Master Kurikulum & Modul Buku | **CRUD Penuh** | 👁️ Lihat Katalog | 👁️ Lihat Katalog | ❌ Tidak Ada Akses |
| **MOD-02** | Master Siswa, Ortu & Status Keaktifan | **CRUD Penuh** | **CRUD Penuh** | 👁️ Siswa Cabang (Mode Backup) | 👁️ Profil Anak Sendiri |
| **MOD-03A**| Input Nilai EHB Per-Buku (KKM 70) | Audit / Koreksi | 👁️ Pantau Progres | **Input / Edit Nilai** | 👁️ Riwayat Nilai Anak |
| **MOD-03B**| Input Rubrik 5 Aspek & Rapor Bulanan | Audit / Koreksi | 👁️ Pantau Status | **Input / Edit Rapor** | 👁️ Rapor Terbit |
| **MOD-03C**| Otorisasi Publikasi Rapor (*Publish*) | **Otorisasi** | **Otorisasi & Kirim** | 📝 Ajukan (*Submit Draft*) | ❌ Tidak Ada Akses |
| **MOD-03D**| Unduh Dokumen Resmi Rapor PDF (A4) | Seluruh Cabang | Seluruh Siswa Cabang | Siswa Binaan Sendiri | Dokumen Anak Sendiri |
| **MOD-04** | AI Narrative Drafter (*Teacher Co-Pilot*)| Konfigurasi Prompt | ❌ Tidak Ada Akses | **Generate & Koreksi Draf** | ❌ Tidak Ada Akses |
| **MOD-05** | Portal Progres Orang Tua (*Mobile-First*) | 👁️ Preview Portal | 👁️ Preview Portal | ❌ Tidak Ada Akses | **Akses Penuh (Magic Link)** |
| **MOD-06** | Buku Besar Kupon & Sertifikasi Grade | **Audit & Ajukan Pusat** | **Entri Paket / Cuti** | 👁️ Pantau Target Buku | 👁️ Progress Bar Sertifikat |
| **MOD-07** | Penjadwalan & Kuota Kelas (Maks. 5) | Konfigurasi Aturan | **Plotting & Reschedule** | 👁️ Jadwal Mengajar | 👁️ Jadwal Anak Terdaftar |
| **MOD-08** | Presensi Harian & Saldo Kuota Sesi | Audit Rekapitulasi | **Eksekusi Presensi** | 👁️ Lihat Kehadiran Sesi | 👁️ Pantau Sisa Pertemuan |
| **MOD-09** | Billing, Invoice, Diskon & Pelunasan | Rekap Konsolidasi | **Kelola Invoice & Kasir** | ❌ Tidak Ada Akses | 👁️ Rincian Tagihan Mandiri |
| **MOD-10** | Gamifikasi Poin Seragam & Worksheet | Audit Saldo Hadiah | **Catat Tukar Hadiah** | **Input Poin Harian Sesi** | 👁️ Saldo Dompet Poin |
| **MOD-11** | Multi-Cabang (*Branch Switcher*) | **Peralihan Instan** | ❌ Terkunci di Cabang | ❌ Terkunci di Cabang | ❌ Terkunci di Cabang Anak |

*Keterangan: CRUD = Create, Read, Update, Delete; 👁️ = Read Only; 📝 = Submit Draft.*

---

## 🧩 Spesifikasi Kebutuhan Fungsional per Domain Permasalahan (Modular Breakdown)

Dokumen ini membagi sistem ke dalam 11 modul spesifik untuk memfasilitasi arsitektur bertahap (*modular phased implementation*):

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        ARSITEKTUR MODULAR SISTEM SAKAMOTO WEB                          │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  FASE 1: MVP UTAMA (CORE REPORTING & PARENT ENGAGEMENT)                                │
│  ├─ [MOD-01] Domain Kurikulum, Modul Buku & Ujian Penempatan Tingkat (UPT)             │
│  ├─ [MOD-02] Domain Manajemen Siswa, Kontak Orang Tua & Akun Keluarga                  │
│  ├─ [MOD-03] Domain Sistem Pelaporan Belajar Dua Jalur & Generator PDF A4 (CORE FOCUS) │
│  └─ [MOD-05] Domain Portal Progres Orang Tua (Mobile-First & Frictionless Magic Link)  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  FASE 2: OPERASIONAL CENTER & WORKSPACE (SUPPORTING FEATURES)                          │
│  ├─ [MOD-06] Domain Sistem Kupon Pembayaran & Kesiapan Sertifikasi Grade SD (MERGED)   │
│  ├─ [MOD-07] Domain Penjadwalan, Batas Kapasitas Kelas (Maks 5) & Engine Reschedule    │
│  ├─ [MOD-08] Domain Presensi Harian & Saldo Kuota Sesi Kursus                          │
│  ├─ [MOD-09] Domain Billing, Invoice Generator, Skema Diskon & Kasir Pelunasan         │
│  └─ [MOD-10] Domain Gamifikasi & Buku Besar Poin Hadiah Anak                           │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  FASE 3: PENYEMPURNAAN, KECERDASAN BUATAN & MULTI-CABANG                               │
│  ├─ [MOD-04] Domain Asistensi Draf Narasi Berbasis AI (Teacher Co-Pilot)               │
│  └─ [MOD-11] Domain Tata Kelola Multi-Cabang & Mode Guru Pengganti (Backup Teacher)    │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

### [MOD-01] Domain Kurikulum, Modul Buku & Ujian Penempatan Tingkat (UPT)

#### 1. Deskripsi Domain & Kebutuhan Bisnis
Modul ini mengelola seluruh katalog akademik resmi Sakamoto yang bersifat linear dan bertingkat, memisahkan secara tegas antara jenjang kelas sekolah formal murid dengan tingkat modul yang sedang dikerjakan di bimbingan belajar.

#### 2. Kebutuhan Fungsional (Functional Requirements)
* **FR-01.01 (Struktur Modul TK)**: Sistem wajib memuat 35 modul kurikulum TK mengacu berkas [TK.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/buku-sakamoto/TK.tsv), yang terbagi atas:
  * 5 *Fun Book* (`FB-1` s.d. `FB-5`) untuk stimulasi pengenalan konsep dan motorik (diselesaikan pada 2–3 bulan awal).
  * 30 *Serious Book* mencakup latihan fokus penalaran logika: `DC` (*Dot Connection*), `CJ` (*Comparison & Judgment*), `SP` (*Space & Position*), `PM` (*Position Memorizing*), `SR` (*Space Recognition*), `NBB` (*Number of Building Blocks*), `BBQ` (*Building Block Question*), `OS` (*Overlapping Shape*), `NQ` (*Number & Quantities*), `WC` (*Weight Comparison*), `QC` (*Quantity Comparison*), dan `SKS` (*Same Kind of Shape*).
* **FR-01.02 (Struktur Modul SD)**: Sistem wajib memuat katalog serial modul bertingkat SD mengacu berkas [SD.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/buku-sakamoto/SD.tsv) (>90 modul), mencakup kode subjek resmi:
  * `WHN` (*Whole Numbers*): serial penomoran kontinu (Grade 1: WHN 01–15; Grade 2: WHN 16–30; Grade 3: WHN 31–45; dst.).
  * `SHP` (*Shapes* & Bangun Datar/Ruang).
  * `MSR` (*Measurement* - Waktu, Panjang, Berat, Luas).
  * `GRPH` (*Graphs* - Membaca Tabel dan Grafik Logika).
  * `PER` (*Percentage* - Pecahan dan Persentase).
* **FR-01.03 (Buku Bintang / Star Book)**: Sistem wajib mendukung penandaan khusus atribut `is_star_book = TRUE` pada modul pengayaan tingkat tinggi di tiap grade SD. Buku Bintang hanya dapat dibuka jika siswa telah menuntaskan minimal 10 buku reguler pada grade tersebut.
* **FR-01.04 (Katalog Modul SMP)**: Sistem wajib mendukung kurikulum jenjang SMP (Grade 7 s.d. 9) mengacu [SMP.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/buku-sakamoto/SMP.tsv).
* **FR-01.05 (Pencatatan Ujian Penempatan Tingkat - UPT)**:
  * Sistem wajib menyediakan formulir input hasil UPT saat pendaftaran murid baru: tanggal UPT, skor logika diagnostik, serta penentuan *Starting Book* (buku titik awal mulai belajar).
  * Tersedia opsi *Bypass UPT*: Siswa dapat langsung diarahkan ke buku pertama (WHN 01) tanpa tes penempatan jika orang tua/admin mengidentifikasi fondasi dasar anak masih membutuhkan bimbingan awal.
* **FR-01.06 (Independensi Tingkat vs Kelas Formal - No Downgrade Policy)**:
  * Sistem tidak menerapkan penurunan kelas formal (*no downgrade grade*). Jika anak kelas 4 SD memiliki konsep dasar lemah, jenjang sekolah formalnya tetap dicatat Grade 4, namun buku belajarnya dimulai dari modul yang sesuai kapasitasnya (misal WHN 01 atau WHN 16).
  * Sistem wajib mendukung siswa akselerasi (*fast learners*), contohnya siswa kelas 3 SD yang cerdas diperbolehkan mengambil modul tingkat kelas 4 (seperti kasus David Prasaja Yunus yang mengerjakan WHN 34).

#### 3. Aturan Bisnis (Business Rules)
* **BR-01.01 (Ambang Batas KKM EHB)**: Evaluasi Hasil Belajar (EHB) pada modul SD dan SMP menggunakan skala angka kuantitatif 0–100 dengan **KKM = 70**.
  * Skor $\ge 70$: Status modul dinyatakan `PASSED (Lulus)`, sistem membuka hak siswa melangkah ke modul berikutnya.
  * Skor $< 70$: Status modul dinyatakan `REMEDIAL_REVIEW (Perbaikan)`, siswa wajib mengulang lembar latihan submateri yang salah (bukan mengulang 1 buku utuh dari halaman awal).
* **BR-01.02 (Penilaian Modul TK)**: Siswa jenjang TK tidak mengikuti ujian tertulis EHB, melainkan dinilai menggunakan skala bintang (1–5).

---

### [MOD-02] Domain Manajemen Siswa, Kontak Orang Tua & Akun Keluarga

#### 1. Deskripsi Domain & Kebutuhan Bisnis
Mengelola basis data induk siswa (*Student CRM*) yang saat ini tersebar pada berkas [siswa.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/siswa.tsv), memastikan kelengkapan identitas akademik, bahasa pengantar modul, tipe kelas, preferensi kontak orang tua, serta pengelompokan akun keluarga.

#### 2. Kebutuhan Fungsional (Functional Requirements)
* **FR-02.01 (Entri Master Profil Siswa)**: Sistem wajib menyediakan formulir pencatatan siswa baru dengan atribut lengkap:
  * Nomor Induk Siswa Sakamoto (NIS): Format unik resmi (contoh: `SS070280001`).
  * Nama Lengkap & Nama Pendek/Panggilan (*Nickname*).
  * Jenis Kelamin (`L` / `P`) dan Tanggal Lahir (kalkulasi usia otomatis).
  * Asal Sekolah Formal & Jenjang Kelas Sekolah Formal (*Grade 1–6 SD / Grade 7–9 SMP / TK*).
  * Pilihan Versi Bahasa Modul (*Language Preference*): **Bahasa Indonesia**, **B.Inggris (English Version)**, atau **Bilingual (TK)**.
  * Tipe Kelas Terdaftar: **Reguler** atau **Happy Hour** (kelas diskon sore 17:00–18:00 WIB).
  * Bulan & Tahun Masuk (kalkulasi masa bergabung / lama kursus).
* **FR-02.02 (Manajemen Kontak Orang Tua & Akun Keluarga / Family Link)**:
  * Input Nama Orang Tua/Wali Murid.
  * Nomor Telepon/WhatsApp Utama (kontak aktif pengiriman notifikasi dan magic link).
  * Nomor Telepon/WhatsApp Cadangan (nomor kontak kedua/ayah).
  * Alamat Email & Alamat Lengkap Domisili Rumah.
  * **Fitur Hubungan Saudara (*Sibling / Family Link*)**: Memungkinkan dua atau lebih siswa (kakak-beradik) berelasi pada satu entitas orang tua yang sama, sehingga orang tua cukup menggunakan satu akses untuk mengelola seluruh anaknya.
* **FR-02.03 (Siklus Hidup Status Keaktifan Siswa)**:
  * Mendukung 4 status siswa: `ACTIVE` (Aktif), `ON_LEAVE` (Cuti), `GRADUATED` (Lulus), dan `INACTIVE` (Keluar/Berhenti).
  * **Penghapusan Bersyarat (*Soft Delete*)**: Penonaktifan siswa tidak boleh menghapus rekam jejak nilai modul, rapor, kupon, maupun riwayat transaksi keuangan anak.

---

### [MOD-03] Domain Sistem Pelaporan Belajar Dua Jalur & Generator PDF A4 (CORE FOCUS)

#### 1. Deskripsi Domain & Kebutuhan Bisnis
Ini adalah **Pusat dan Jantung dari Seluruh Sistem (*Core Focus*)**. Modul ini menggantikan proses pembuatan rapor manual via spreadsheet Excel dan pengetikan pesan WhatsApp yang selama ini membebani guru. Pelaporan harian per pertemuan ditiadakan dan diganti dengan arsitektur **Pelaporan Dua Jalur (*Dual-Track Reporting System*)**:

```mermaid
flowchart TD
    subgraph S1 ["Jalur 1 : Laporan Progres Per-Buku (Setiap Modul Tuntas)"]
        J1_A["Siswa Menyelesaikan 1 Modul Buku"] --> J1_B["Guru Mengoreksi Lembar Tes EHB Akhir Buku"]
        J1_B --> J1_C["Guru Input Skor EHB 0-100 & Catatan Singkat"]
        J1_C --> J1_D{"Apakah Nilai >= 70?"}
        J1_D -->|Ya| J1_E["Status: PASSED / Lulus -> Naik Buku Berikutnya"]
        J1_D -->|Tidak| J1_F["Status: REMEDIAL_REVIEW -> Ulang Materi yang Salah"]
        J1_E --> J1_G["Notifikasi Cepat ke Ortu: Buku Selesai & Linimasa Terupdate"]
    end

    subgraph S2 ["Jalur 2 : Rapor Komprehensif Bulanan Terpadu (Standar Acuan Rapor Leandra)"]
        J2_A["Sistem Agregasi Modul Tuntas, In-Progress, Presensi 4 Status & Saldo Poin"] --> J2_B["Guru Input Rubrik 5 Aspek Belajar Taksonomi & 3 Target Numerik"]
        J2_B --> J2_C["Guru Menyusun Catatan Evaluasi & Pesan Ortu / Dibantu AI Co-Pilot"]
        J2_C --> J2_D["Guru Submit Draf Rapor Bulanan - REVIEWED"]
        J2_D --> J2_E["Admin / Owner Verifikasi & Otorisasi Terbit - PUBLISHED"]
        J2_E --> J2_F["Orang Tua Akses Rapor Interaktif & Unduh PDF Resmi 3 Halaman A4"]
    end

    J1_G -.-> J2_A
```

#### 2. Kebutuhan Fungsional (Functional Requirements)

##### A. Jalur 1: Laporan Progres Per-Buku (*Per-Book Progress Report*)
* **FR-03.01 (Pemicu Pelaporan Buku)**: Diinput oleh guru sesaat setelah seorang siswa menyelesaikan seluruh latihan materi dan lembar ujian EHB pada satu modul buku fisik.
* **FR-03.02 (Entri Nilai & Evaluasi Buku)**:
  * Pemilihan judul modul buku dari katalog (misal `WHN 14`, `WHN 15`, `SHP 01`).
  * Tanggal penyelesaian evaluasi (*Completion Date*).
  * Input nilai kuantitatif EHB (0–100) untuk SD/SMP, atau rating bintang (1–5) untuk TK.
  * Validasi KKM otomatis: Nilai $\ge 70$ status `PASSED`; Nilai $< 70$ status `REMEDIAL_REVIEW`.
  * Input 1–2 kalimat catatan singkat guru mengenai performa atau kendala konsep spesifik pada buku tersebut.
* **FR-03.03 (Pembaruan Linimasa Instan)**: Data yang disimpan seketika masuk ke linimasa peta modul (*Book Roadmap Timeline*) anak tanpa menunggu tanggal cut-off akhir bulan.

##### B. Jalur 2: Rapor Komprehensif Bulanan (*Monthly Comprehensive Report*)
* **FR-03.04 (Otomasi Penarikan Modul, Presensi 4 Status & Poin Gamifikasi)**:
  * **Modul Tuntas**: Sistem secara otomatis menarik seluruh modul yang diselesaikan di bulan bersangkutan lengkap dengan nilai ujian akhir EHB-nya (contoh: `HCF-01: Factors (Nilai EHB: 80)`).
  * **Modul Aktif (*In-Progress*) & Submateri Kurikulum**: Menampilkan modul yang sedang aktif dipelajari beserta daftar bab/submateri kurikulum yang sedang dikerjakan anak (contoh: `LCM-01: Multiples` dengan submateri: *1. Kelipatan, 2. Kelipatan Persekutuan & KPK, 3. Cara Mendapatkan Kelipatan Utama 2–7, 4. Kelipatan Utama 8–25, 5. Soal Cerita*).
  * **Rekap Pertemuan 4 Kategori Sesi**: Sistem menghitung total rasio kehadiran (misal `8 / 8 sesi`) beserta rincian 4 status presensi:
    * `Cicil` : Sesi belajar yang telah dicicil/diambil mendahului jadwal periode.
    * `Bulan Ini` : Sesi belajar reguler kuota bulan kalender aktif.
    * `Susulan` : Sesi belajar pengganti (*reschedule / make-up class*).
    * `Hangus` : Sesi yang hangus/kedaluwarsa karena tidak digunakan dalam batas toleransi.
    * *Aturan Bisnis Presensi*: "Hangus termasuk Cicil/Bulan Ini/Susulan; tidak dihitung dua kali."
  * **Metrik Gamifikasi Poin Sakamoto**:
    * `POINT BULAN INI` : Total poin yang dikumpulkan anak pada bulan berjalan (+3 poin pemakaian kaos seragam Sakamoto, +1 poin per lembar latihan benar).
    * `Saldo Tersedia` : Akumulasi saldo dompet poin aktif anak yang siap ditukarkan merchandise/hadiah di center.
* **FR-03.05 (Rubrik 5 Aspek Baku Belajar & Keterangan Predikat)**:
  * Guru memberikan evaluasi kualitatif berbobot pada **5 Pilar Taksonomi & Karakter Belajar Baku Sakamoto**:
    1. **Pengetahuan (*Knowledge*)** : Penguasaan konsep dasar, definisi, dan formula matematika.
    2. **Pemahaman (*Comprehension*)** : Kecepatan mencerna logika dan menginterpretasikan diagram matematika baru.
    3. **Penerapan (*Application*)** : Kemampuan mengaplikasikan konsep pada latihan soal secara mandiri.
    4. **Analisis (*Analysis*)** : Daya nalar kritis dalam memecahkan soal logika bertingkat dan soal cerita (*word problems*).
    5. **Ketelitian (*Accuracy / Carefulness*)** : Konsentrasi, kerapian pengerjaan, dan minimnya kesalahan ceroboh (*careless mistakes* dalam berhitung).
  * **Skala 5 Tingkat Predikat Baku & Legenda Resmi**:
    * `EXCELLENT` : Sangat menguasai materi, konsisten dan mandiri.
    * `VERY GOOD` : Sangat baik, hanya sesekali perlu arahan.
    * `GOOD` : Sesuai harapan, dengan sedikit bimbingan.
    * `FAIR` : Mulai berkembang, masih perlu latihan rutin.
    * `NEED IMPROVEMENT` : Perlu pendampingan dan latihan terarah.
* **FR-03.06 (Harmonisasi Format Rapor Terpadu & Fitur Komprehensif)**:
  * **Ringkasan Materi & Capaian**: Agregat statistik instan (contoh: *"2 buku dipelajari; 1 tuntas; 5 materi dicatat. Selesai: HCF-01. Masih dikerjakan: LCM-01"*).
  * **Catatan Perkembangan Bulan Ini**: Uraian naratif komprehensif dari guru pembimbing mengenai kekuatan dan aspek yang berkembang pada diri anak.
  * **Target Bulan Depan Terstruktur (*Action Items*)**: 3 butir target berbobot numerik terarah (Target 1, Target 2, Target 3) untuk memfokuskan perbaikan anak.
  * **Pesan Apresiasi untuk Orang Tua (*Teacher's Message to Parents*)**: Pesan personal kemitraan guru dan orang tua.
  * **Riwayat Ujian EHB Bulan Ini**: Tabel penegasan hasil tes evaluasi akhir modul yang dilaksanakan pada bulan berjalan.
  * **Widget Progres Sertifikat Kelulusan Tingkat (Grade Certificate Milestone)**:
    * Tingkat & Masa Belajar: `Grade 4 | 4 bulan | DALAM PROSES`.
    * Progres Buku: `Reguler 2/10 | Bintang 0/1`.
    * Sisa Masa Belajar / Komitmen Kupon: `Sisa 4 bulan` (menuju syarat kelulusan minimal 8 kupon pembayaran).
    * Status Verifikasi: *"Status sertifikat menunggu verifikasi admin."*
  * **Analisis Studi Kasus Soal (Opsional)**: Lampiran analisis kasus kesalahan pengerjaan soal logika tertentu jika guru mengidentifikasi kendala berpikir spesifik.
  * **Dukungan Dwibahasa (*Bilingual Mode*)**: Template mendukung Bahasa Indonesia (`TKI Bandung`) dan Bahasa Inggris (`KBP Bandung`) sesuai preferensi bahasa belajar anak.
* **FR-03.07 (Siklus Hidup Status Dokumen Rapor)**:
  * `DRAFT`: Sedang disusun oleh guru pembimbing.
  * `REVIEWED`: Penilaian telah lengkap diinput guru dan diajukan ke admin (*Submit*).
  * `PUBLISHED`: Telah diverifikasi admin/owner dan dapat dibuka oleh orang tua.
  * `READ`: Sistem mencatat *read receipt* (stempel waktu saat orang tua pertama kali membuka rapor di portal web).

##### C. Mesin Cetak Rapor Digital PDF (*Print-Ready Engine*)
* **FR-03.08 (Generator PDF Resmi Ukuran A4 3-Halaman / Executive 3-Page Layout)**:
  * Rapor digital web dapat diekspor otomatis menjadi dokumen PDF standar cetak A4 3-halaman profesional (*Golden Reference*: [Monthly_Report_Leandra_Mathilda_Kaurrany_10_2026.pdf](file:///home/albertus/sandbox/Sakamoto%20Vanny/Sample%20Reports/Monthly_Report_Leandra_Mathilda_Kaurrany_10_2026.pdf)):
    * **Halaman 1 (The Super Learner Cover Page)**:
      * Kop Lembaga Sakamoto & Nama Cabang (*Sakamoto | TKI Bandung | Monthly Learning Adventure*).
      * Judul Hero: *MONTHLY REPORT - A Month of Learning & Growing* dengan Badge Periode (Bulan & Tahun).
      * Maskot Ilustrasi Karakter Ceria Edukatif Sakamoto.
      * Kartu Penghargaan Siswa: *"THIS MONTH'S SUPER LEARNER"* (Nama Lengkap, Jenjang Kelas & Versi Bahasa).
      * Footer Slogan: *"Keep learning, keep shining! Make Math Fun, Make Kids Brighter!"*.
    * **Halaman 2 (Profil Siswa, Buku & Penilaian Aspek Belajar)**:
      * Identitas Siswa (Nama, Tingkat/Versi, Periode).
      * Tiga Kartu Metrik Utama: *Rekap Pertemuan (dengan 4 status sesi), Buku Tuntas, dan Point Bulan Ini + Saldo Tersedia*.
      * Daftar Buku & Materi Bulan Ini: Kartu Buku Tuntas (dengan nilai EHB) & Kartu Buku Proses (lengkap dengan 5 submateri/bab kurikulum).
      * Tabel Penilaian 5 Aspek Belajar dengan Badge Predikat Berwarna (`Excellent`, `Very Good`, `Fair`, `Need Improvement`).
    * **Halaman 3 (Catatan Guru, Milestone Sertifikat & Pengesahan)**:
      * Catatan Perkembangan Belajar Bulan Ini (Paragraf Evaluasi Guru).
      * Ringkasan Materi & Capaian.
      * Tiga Target Bulan Depan (Butir 1, 2, 3).
      * Pesan Apresiasi untuk Orang Tua.
      * Riwayat Ujian EHB Bulan Ini.
      * Tabel Keterangan Predikat (Legenda Panduan Pemahaman Orang Tua).
      * Widget Progres Sertifikat Tingkat (Grade, tenure bulan, progres buku reguler/bintang, sisa bulan/kupon, status verifikasi).
      * Pengesahan Guru Pembimbing & Center Director.
      * **QR Code Verifikasi Keabsahan Kriptografis (Magic Link Token)**: QR code di pojok dokumen untuk memvalidasi keaslian rapor dan akses cepat ke portal web interaktif.

---

### [MOD-04] Domain Asistensi Draf Narasi Berbasis AI (Teacher Co-Pilot)

#### 1. Deskripsi Domain & Kebutuhan Bisnis
Guru di Sakamoto mengajar maraton hingga 7 jam sehari sehingga tidak memiliki waktu luang untuk merangkai kalimat evaluasi naratif yang panjang. Modul kecerdasan buatan (*AI-Assisted Narrative Drafter*) dirancang sebagai *asisten co-pilot* yang meringankan beban pengetikan guru tanpa menghilangkan sentuhan personal guru (*human-in-the-loop*).

#### 2. Kebutuhan Fungsional (Functional Requirements)
* **FR-04.01 (Generator Draf Narasi Otomatis 1-Klik)**:
  * Guru hanya perlu menginput skor EHB buku, memilih predikat pada 5 aspek belajar, dan mengetik poin-poin kendala singkat (*bullet points*, misal: *"perkalian susun lancar, masih sering teledor di operasi simpan"*).
  * Guru menekan tombol **"✨ Buat Draf Narasi dengan AI"**.
  * Sistem memproses data tersebut menggunakan mesin AI (dengan prompt baku berstandar Sakamoto) dan menghasilkan draf narasi evaluasi lengkap, berbobot, santun, memotivasi, dan objektif dalam hitungan detik.
* **FR-04.02 (Kontrol Penuh Manusia / Human-in-the-Loop)**:
  * Teks yang dihasilkan AI ditampilkan langsung ke dalam kolom teks yang dapat disunting (*editable text area*).
  * Guru wajib meninjau, menyempurnakan, atau menambahkan kata-kata pribadi sebelum mengajukan draf laporan. Sistem tidak pernah mempublikasikan teks AI secara otomatis tanpa peninjauan guru.
* **FR-04.03 (Perlindungan Privasi Data Anak / PII Scrubbing)**:
  * Pemanggilan API AI dilarang mengirimkan data sensitif anak (seperti nama lengkap, nomor telepon, alamat, nomor induk siswa, identitas finansial). Sistem hanya mengirimkan data kontekstual: nama panggilan anak, grade, daftar modul yang dipelajari, skor angka, predikat 5 aspek belajar, dan poin observasi singkat.

---

### [MOD-05] Domain Portal Progres Orang Tua (Mobile-First & Frictionless Magic Link)

#### 1. Deskripsi Domain & Kebutuhan Bisnis
Mayoritas orang tua siswa mengakses informasi melalui ponsel pintar (*smartphone*). Modul ini menyediakan antarmuka web khusus orang tua yang sangat ringan, elegan, responsif, dan bebas dari kerumitan mengingat kata sandi (*frictionless access*).

#### 2. Kebutuhan Fungsional (Functional Requirements)
* **FR-05.01 (Akses Tautan Aman Tanpa Password / Secure Magic Link)**:
  * Orang tua dapat membuka laporan belajar anak secara langsung melalui tautan unik aman bertoken terenkripsi (*scoped access token*) yang dikirimkan melalui WhatsApp/Email.
  * Tautan langsung membuka dasbor progres anak tanpa meminta username/password yang merepotkan.
* **FR-05.02 (Opsi Login Mandiri No. WhatsApp + OTP)**:
  * Tersedia halaman login alternatif bagi orang tua yang ingin mengakses secara mandiri menggunakan Nomor WhatsApp terdaftar + kode OTP/PIN.
* **FR-05.03 (Pengalih Multi-Anak / Multi-Child Switcher)**:
  * Untuk orang tua yang mendaftarkan lebih dari satu anak (kakak-beradik), sistem menyediakan tombol *switcher* satu-klik untuk berpindah melihat progres masing-masing anak secara terpisah.
* **FR-05.04 (Komponen Dasbor Progres Orang Tua)**:
  * **Kartu Identitas Akademik**: Foto/avatar, nama anak, NIS, tingkat Sakamoto, cabang center, nama guru pembimbing aktif, dan sisa sesi bulan ini.
  * **Kartu Rapor Terkini**: Ringkasan capaian bulan terakhir, visualisasi grafik 5 aspek belajar taksonomi, dan tombol satu-klik **"📄 Unduh Rapor Resmi (PDF)"**.
  * **Peta Linimasa Modul (*Book Roadmap Timeline*)**: Linimasa visual riwayat buku yang telah diselesaikan anak lengkap dengan skor EHB dan tanggal lulus, serta penunjuk buku yang sedang aktif dipelajari saat ini.
  * **Radar / Trend Perkembangan Karakter**: Grafik tren kemandirian dan ketelitian anak dari bulan ke bulan.
  * **Indikator Kuota Sesi & Presensi**: Informasi sisa kuota sesi pertemuan paket kursus aktif.
  * **Dompet Poin Sakamoto**: Menampilkan akumulasi poin reward seragam & latihan yang siap ditukar hadiah di center.
  * **Indikator Progres Sertifikasi Kelulusan Tingkat**: Menampilkan capaian kupon dan buku menuju sertifikat resmi pusat.

---

### [MOD-06] Domain Sistem Kupon Pembayaran & Kesiapan Sertifikasi Grade SD (MERGED)

> [!NOTE]
> *Section ini menggabungkan seluruh konsep, aturan bisnis, logika perhitungan, serta integrasi teknis dari dokumen spesifikasi [Sistem-Kupon-dan-Sertifikasi-Sakamoto.md](file:///home/albertus/sandbox/Sakamoto%20Vanny/Sistem-Kupon-dan-Sertifikasi-Sakamoto.md) secara utuh dan terpadu.*

#### 1. Definisi & Konsep Fundamental Kupon di Sakamoto
Di Sakamoto, **Kupon bukanlah voucher promosi belanja atau diskon potongan harga**, melainkan:
* **Satuan unit bukti keaktifan pembayaran paket kursus bulanan** siswa.
* **Tolok ukur durasi masa komitmen belajar siswa** dalam satu jenjang/grade.
* **Syarat mutlak administratif** untuk penerbitan **Sertifikat Kelulusan Tingkat (Grade Certificate)** resmi yang diterbitkan setahun sekali oleh kantor pusat **Sakamoto Indonesia**.

#### 2. Syarat Sertifikat Kelulusan Tingkat (Grade SD)
Untuk berhak memperoleh Sertifikat Kelulusan Grade resmi dari Sakamoto Pusat, setiap siswa wajib memenuhi dua kriteria utama secara bersamaan:

| No | Syarat Kriteria | Ketentuan Minimal | Keterangan Bisnis |
| :---: | :--- | :---: | :--- |
| 1 | **Kupon Pembayaran** | **Minimal 8 Kupon** | Akumulasi paket kursus bulanan yang diselesaikan dalam 1 tahun ajaran/grade. |
| 2 | **Ketuntasan Modul Buku** | **Minimal 10 Buku Reguler + 1 Buku Bintang** | Total minimal 11 modul (10 buku standar materi kurikulum + 1 buku pengayaan bintang). |

#### 3. Aturan Bisnis & Pengecualian Sertifikasi
* **BR-06.01 (Aturan Siswa Berkecepatan Tinggi / Fast Learners)**:
  Jika seorang anak sangat cerdas dan mampu menyelesaikan 11–12 buku hanya dalam waktu 4 bulan (baru mengumpulkan 4 kupon pembayaran), anak tersebut **belum berhak menerima sertifikat kelulusan grade**. Siswa tetap harus menyelesaikan komitmen minimal 8 kupon pembayaran.
* **BR-06.02 (Aturan Reset Kupon per Grade)**:
  Penghitungan kupon **direset kembali ke 0** setiap kali siswa resmi naik ke jenjang kelas/grade baru. Kupon dari jenjang sebelumnya tidak dapat diakumulasikan ke jenjang berikutnya.
* **BR-06.03 (Siklus Tahun Ajaran Sakamoto Pusat)**:
  Siklus tahun ajaran sertifikasi Sakamoto dihitung dari **Juli hingga Juni tahun berikutnya** (siklus 12 bulan).
* **BR-06.04 (Siswa Baru Masuk di Tengah Tahun Ajaran)**:
  Jika siswa baru bergabung pada bulan Oktober, secara kalender ia hanya memiliki 9 bulan tersisa. Namun, jika siswa mengambil paket ganda/intensif, ia tetap dapat mengejar akumulasi 8 kupon sebelum bulan Juni dan berhak memperoleh sertifikat grade.

#### 4. Logika Perhitungan & Akumulasi Kupon
* **Paket Standar**:
  * 1 paket kursus standar berisi **8 sesi pertemuan** (umumnya 2 sesi per minggu).
  * Pembayaran dan pengambilan 1 paket bulanan standar = **1 Kupon**.
* **Paket Ganda / Kursus Intensif**:
  * Apabila anak hadir intensif (misal 2 jam berturut-turut per kedatangan atau 3–4 kali per minggu) sehingga kuota 8 sesi tuntas dalam 2 minggu:
    * Orang tua dapat membayar paket kedua di bulan berjalan yang sama.
    * Sistem mencatat entri ganda: **2 paket dalam 1 bulan kalender = 2 Kupon**.
* **Kebijakan Cuti Siswa (*Leave of Absence*)**:
  * Jika siswa berhalangan hadir selama 1 bulan penuh (misalnya liburan panjang atau urusan sekolah), orang tua membayar biaya administrasi cuti sebesar **Rp100.000 / bulan** untuk memelihara nomor keanggotaan aktif (*active student ID*) di Sakamoto Pusat.
  * Status keanggotaan siswa ditandai sebagai `ON_LEAVE`.
  * **Dampak terhadap Kupon & Pelaporan**:
    * Bulan dengan status cuti **TIDAK MENGHASILKAN KUPON SERTIFIKAT (+0 Kupon)**.
    * Rapor bulanan **ditiadakan (tidak diterbitkan)** selama masa cuti.

#### 5. Diagram Alur Logika Kupon & Kesiapan Sertifikasi

```mermaid
flowchart TD
    A([Siswa Mendaftar / Masuk Grade Baru]) --> B[Kupon Direset ke 0]
    B --> C{Aktivitas Bulanan Siswa}
    
    C -->|Paket Kursus Reguler 8 Sesi| D[+1 Kupon]
    C -->|Paket Ganda / Tambahan Intensif| E[+2 Kupon atau Lebih]
    C -->|Izin Cuti / Leave of Absence - Rp100k| F[Status ON_LEAVE: +0 Kupon]
    
    D --> G[(Buku Besar Kupon: student_coupon_ledger)]
    E --> G
    F --> G
    
    G --> H{Cek Syarat Kelulusan Grade SD}
    I[Pengerjaan Buku: Reguler & Bintang] --> H
    
    H -->|Kupon >= 8 DAN Buku Reguler >= 10 DAN Buku Bintang >= 1| J[Status: ELIGIBLE FOR CERTIFICATE]
    H -->|Kupon < 8 ATAU Buku Reguler < 10 ATAU Belum Bintang| K[Status: IN PROGRESS / Belum Memenuhi Syarat]
    
    J --> L[Pengajuan Sertifikat Kolektif ke Sakamoto Pusat Akhir Siklus Juni]
```

#### 6. Kebutuhan Fungsional Teknis Kupon & Sertifikasi
* **FR-06.01 (Entri Paket Pembayaran Sederhana)**: Admin mencatat pembayaran berdasarkan unit paket kursus (`package_count`) dan periode bulan (mengacu lembar [pembayaran-biaya-kursus-2026.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/pembayaran-biaya-kursus-2026.tsv)), tanpa membebani admin dengan kalkulasi akuntansi yang rumit. Sistem mengonversi paket menjadi kupon (`coupon_units`) secara otomatis.
* **FR-06.02 (Buku Besar Kupon Siswa / Coupon Ledger)**: Menyimpan riwayat mutasi penambahan kupon per tahun ajaran berjalan lengkap dengan tanggal perolehan dan id paket sumber.
* **FR-06.03 (Indikator Progres Sertifikasi / Certification Progress Bar)**:
  Tampil secara transparan dan terukur pada:
  1. **Dashboard Admin & Owner**: Memantau eligibility sertifikasi seluruh siswa cabang menjelang batas akhir tahun ajaran (Juni).
  2. **Portal Guru**: Membantu guru mengatur laju target pengerjaan buku siswa agar tidak terlambat menuju target sertifikasi.
  3. **Portal Orang Tua**: Memberikan kepastian capaian progres anak, contohnya:
     * **Progres Kupon Pembayaran**: `6 / 8 Kupon` (75% terpenuhi).
     * **Progres Buku Reguler**: `9 / 10 Buku` (90% terpenuhi).
     * **Progres Buku Bintang**: `1 / 1 Buku Bintang` (100% tuntas).

---

### [MOD-07] Domain Penjadwalan, Batas Kapasitas Kelas (Maks 5) & Engine Reschedule

#### 1. Deskripsi Domain & Kebutuhan Bisnis
Mengelola alokasi ruangan dan penugasan waktu mengajar guru. Sesuai karakteristik metode Sakamoto yang mengandalkan bimbingan individual mendalam, kapasitas kelas dibatasi secara ketat dan penjadwalan berpusat pada ketersediaan guru (*teacher-centric scheduling*).

#### 2. Kebutuhan Fungsional (Functional Requirements)
* **FR-07.01 (Alur Penjadwalan Berbasis Guru / Teacher-Centric Booking)**:
  * Pendaftaran jadwal siswa baru tidak dilakukan secara acak. Admin dan orang tua berkonsultasi terlebih dahulu untuk memilih guru pembimbing yang cocok berdasarkan karakter anak (misal guru yang sabar untuk anak pemula).
  * Setelah guru ditetapkan, admin memilih slot jam kosong pada jadwal mingguan guru tersebut.
* **FR-07.02 (Validasi Keras Kapasitas / Hard Limit Maksimal 5 Siswa)**:
  * Durasi setiap sesi adalah **1 jam (60 menit)**.
  * **Batas Maksimal**: Tepat **5 siswa per sesi per guru**.
  * **Deteksi Slot Penuh (*Auto-Detect Full*)**: Jika sebuah sesi telah terisi 5 siswa, sistem secara otomatis mengunci slot tersebut dan melarang penambahan siswa baru tanpa persetujuan khusus admin.
* **FR-07.03 (Konfigurasi Jam Operasional Center)**:
  * **Senin s.d. Jumat**: 11:00 – 18:00 WIB (sesi terakhir pukul 17:00–18:00 WIB).
  * **Jam Istirahat Guru (Senin–Jumat)**: 12:00 – 13:00 WIB (slot dikunci, tidak ada kelas).
  * **Sabtu**: 09:00 – 14:00 WIB (sesi terakhir pukul 13:00–14:00 WIB).
* **FR-07.04 (Engine Manajemen Reschedule Jadwal)**:
  * Siswa memiliki hak kompensasi izin maksimal **2 kali reschedule per bulan kalender**.
  * Fitur pemindahan sesi sementara (*Temporary Reschedule*): Admin dapat memindahkan jadwal pertemuan siswa yang berhalangan ke slot guru lain (atau hari lain) yang kapasitasnya masih tersedia ($< 5$ anak).
  * Pemindahan sementara tidak merusak jadwal master mingguan permanen siswa.

---

### [MOD-08] Domain Presensi Harian & Saldo Kuota Sesi Kursus

#### 1. Deskripsi Domain & Kebutuhan Bisnis
Mengelola pencatatan kehadiran fisik murid di center serta sinkronisasi saldo sisa pertemuan secara otomatis ke portal orang tua.

#### 2. Kebutuhan Fungsional (Functional Requirements)
* **FR-08.01 (Form Presensi Cepat Admin)**:
  * Admin (Dina) membuka tampilan daftar hadir harian berdasarkan slot jam sesi.
  * Admin mencatat status kehadiran dengan satu centangan cepat: `Hadir (Present)`, `Izin (Excused)`, `Reschedule`, atau `Alpa (Absent)`.
  * **Efisiensi Kerja**: Tidak diperlukan fitur pengunggahan foto fisik kehadiran anak ke dalam sistem web.
* **FR-08.02 (Penghitung Sisa Sesi Otomatis / Session Counter)**:
  * Setiap paket bulanan standar berisi **8 sesi pertemuan** (2 sesi per minggu).
  * Setiap kali status kehadiran anak dicentang `Hadir`, saldo kuota sesi anak otomatis berkurang 1.
  * Sisa kuota sesi terkini (misal: *"Tersisa 3 dari 8 pertemuan"*) langsung tersinkronisasi ke portal orang tua secara real-time.
* **FR-08.03 (Batasan Sistem - Komunikasi Penjemputan)**:
  * Notifikasi anak terlambat (15 menit) atau pemberitahuan penjemputan anak dikelola secara mandiri oleh admin melalui chat personal WhatsApp, dan berada di luar cakupan otomatisasi web (*out of scope*).

---

### [MOD-09] Domain Billing, Invoice Generator, Skema Diskon & Kasir Pelunasan

#### 1. Deskripsi Domain & Kebutuhan Bisnis
Mengotomasi pembuatan tagihan kursus, mengelola skema diskon promosi (*loyalty marketing*), serta mencatat pelunasan transfer bank berdasarkan verifikasi data riil pada berkas [invoice.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/invoice.tsv), [pelunasan.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/pelunasan.tsv), dan [get-student.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/get-student.tsv).

#### 2. Kebutuhan Fungsional (Functional Requirements)
* **FR-09.01 (Master Struktur Tarif Kursus)**:
  * TK dan SD (Bahasa Indonesia): **Rp650.000 / bulan**.
  * TK dan SD (English Version): **Rp750.000 / bulan**.
  * SMP (Bahasa Indonesia): **Rp750.000 / bulan**.
  * SMP (English Version): **Rp850.000 / bulan**.
  * Biaya Cuti Siswa (*Leave of Absence*): **Rp100.000 / bulan**.
  * Skema Diskon Khusus Kelas Promo *Happy Hour* (17:00–18:00 WIB).
  * *Catatan Kebijakan*: Seluruh tarif kursus sudah mencakup penyediaan buku fisik modul Sakamoto (gratis/include kursus), kecuali perpindahan bahasa pengantar.
* **FR-09.02 (Master Skema Diskon & Loyalty Marketing)**: Mengintegrasikan skema reward promosi mengacu berkas [get-student.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/get-student.tsv):
  * **Program Get Student**: Diskon **Rp200.000** bagi orang tua yang mereferensikan siswa baru.
  * **Reward Prestasi Juara Sakamoto**: Diskon **Rp50.000 s.d. Rp150.000** bagi siswa peraih juara kompetisi matematika (Agustus / Wosamac).
  * **Reward Testimoni Media Sosial**: Diskon **Rp50.000** untuk ulasan Google Maps, postingan/story Instagram, atau testimoni chat.
* **FR-09.03 (Generator Invoice Tagihan Kursus)**:
  * Pembuatan invoice berkala untuk paket 1 bulan, 3 bulan, 6 bulan, atau 1 tahun mengacu format riil [invoice.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/invoice.tsv).
  * Komponen invoice: Nomor Invoice otomatis, Tanggal Tagihan, NIS, Nama Siswa, Tingkat, Versi Buku, Rincian Periode Bulan, Subtotal, Nilai Potongan Diskon, Total Bayar, Nomor Rekening Resmi BCA Center (`5151386688`), dan Status Pembayaran (`Belum Lunas` / `Lunas`).
* **FR-09.04 (Pencatatan Kasir Pelunasan / Payment Recording)**:
  * Mengacu kolom transaksi [pelunasan.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/pelunasan.tsv): mencatat tanggal transaksi, tanggal dana masuk mutasi bank, nama siswa, keterangan bulan kursus, nominal pelunasan, dan metode bayar (Transfer BCA / Tunai).

---

### [MOD-10] Domain Gamifikasi & Buku Besar Poin Hadiah Anak

#### 1. Deskripsi Domain & Kebutuhan Bisnis
Sakamoto menjalankan sistem apresiasi harian berbasis poin yang sangat disukai anak-anak dan dipantau oleh orang tua untuk memotivasi kedisiplinan dan akurasi pengerjaan soal.

#### 2. Kebutuhan Fungsional (Functional Requirements)
* **FR-10.01 (Aturan Standar Perolehan Poin Hadiah)**:
  * Hadir sesi belajar mengenakan kaos/seragam resmi Sakamoto: **+3 Poin**.
  * Mengerjakan lembar latihan dengan benar (*worksheet points*): **+1 Poin per lembar latihan benar**.
* **FR-10.02 (Input Cepat Poin Sesi)**: Guru atau admin dapat menginput perolehan poin anak di akhir jam sesi kelas dengan formulir ringkas (contoh: seragam dicentang [+3], jumlah lembar benar diisi 4 [+4], total sesi hari ini = +7 poin).
* **FR-10.03 (Dompet Poin & Pencatatan Penukaran Hadiah)**:
  * Sistem mencatat mutasi poin pada buku besar `student_reward_points` (perolehan harian vs penukaran).
  * Orang tua dapat melihat saldo akumulasi poin anak pada dasbor mobile.
  * Admin dapat mencatat transaksi penukaran (*Redemption*) saat anak menukarkan poin akumulasinya dengan hadiah merchandise fisik di center.

---

### [MOD-11] Domain Tata Kelola Multi-Cabang & Mode Guru Pengganti (Backup Teacher)

#### 1. Deskripsi Domain & Kebutuhan Bisnis
Memfasilitasi kepemilikan multi-center oleh Center Owner (cabang JMC Kopo TKI dan cabang KBP), memastikan isolasi data operasional antar-cabang, serta mendukung fleksibilitas ruang kelas saat terjadi pergantian guru mendadak.

#### 2. Kebutuhan Fungsional (Functional Requirements)
* **FR-11.01 (Peralihan Konteks Multi-Cabang / Branch Switcher)**:
  * Pengguna dengan peran Center Owner (Ms. Vanny) dapat berpindah konteks antar-cabang secara instan melalui *dropdown switcher* tanpa perlu login berulang.
  * Tersedia tampilan dasbor eksekutif konsolidasi yang merangkum jumlah siswa aktif, okupansi kapasitas kelas, dan performa pelaporan kedua cabang secara komparatif.
* **FR-11.02 (Isolasi Data Operasional Cabang)**:
  * Akun Admin Cabang dan Guru terkunci secara ketat hanya dapat melihat dan mengelola data operasional pada cabang tempat mereka ditugaskan.
* **FR-11.03 (Mode Guru Pengganti / Backup Teacher Mode)**:
  * Dalam kondisi guru tetap berhalangan hadir atau sakit, guru pengganti diberikan wewenang untuk mencari dan membuka rekam jejak buku seluruh murid di center tersebut (*center-wide student lookup*).
  * Guru pengganti dapat mengetahui posisi modul terakhir dan catatan belajar siswa yang dibackup sehingga proses bimbingan belajar tetap berjalan berkesinambungan.

---

## 🔄 Integrasi Alur Kerja Proses Bisnis (End-to-End Workflow)

Berikut adalah diagram alur proses bisnis menyeluruh yang menghubungkan seluruh pemangku kepentingan mulai dari pendaftaran murid hingga penerbitan laporan dan sertifikasi resmi:

```mermaid
sequenceDiagram
    autonumber
    actor Ortu as 👨‍👩‍👧 Orang Tua Siswa (Parent)
    actor Admin as 💼 Admin Cabang (Ms. Dina)
    actor Guru as 👩‍🏫 Guru Pembimbing (Teacher)
    actor Owner as 👑 Center Owner (Ms. Vanny)

    %% 1. Pendaftaran & Penjadwalan
    rect rgb(240, 248, 255)
    Note over Ortu,Admin: FASE 1: Registrasi Siswa Baru & Penjadwalan Berbasis Guru
    Ortu->>Admin: Datang mendaftar & konsultasi karakter anak
    Admin->>Admin: Input Master Siswa (NIS, TTL, Bahasa ID/EN, Tipe Kelas) [MOD-02]
    alt Siswa Membutuhkan UPT
        Admin->>Admin: Input Skor UPT & Tentukan Starting Book [MOD-01]
    else Fondasi Perlu Dibenahi
        Admin->>Admin: Bypass UPT -> Mulai dari WHN-01 / Buku Awal
    end
    Admin->>Ortu: Konsultasi penentuan Guru Pembimbing yang cocok
    Admin->>Admin: Cek kuota jadwal guru (Maks. 5 anak/sesi) & Kunci Slot [MOD-07]
    Admin->>Admin: Terbitkan Invoice Kursus (Potongan Get Student/Juara) [MOD-09]
    Admin->>Ortu: Kirimkan Invoice tagihan & Konfirmasi Jadwal Tetap
    end

    %% 2. Sesi Pembelajaran & Presensi
    rect rgb(245, 255, 245)
    Note over Admin,Guru: FASE 2: Pembelajaran Kelas, Presensi & Gamifikasi Harian
    Ortu->>Admin: Siswa datang ke center untuk sesi bimbingan (1 jam)
    Admin->>Admin: Centang Presensi Cepat -> Saldo Sesi Otomatis Berkurang (dari 8 Sesi) [MOD-08]
    Guru->>Guru: Bimbingan individual materi modul (Maksimal 5 anak)
    Guru->>Guru: Input Poin Harian (+3 Poin Seragam, +1 Poin per Lembar Benar) [MOD-10]
    end

    %% 3. Ketuntasan Modul (Jalur 1)
    rect rgb(255, 250, 240)
    Note over Guru,Ortu: FASE 3: Ketuntasan Modul & Evaluasi EHB (JALUR 1)
    Guru->>Guru: Siswa menuntaskan 1 Modul Buku -> Ujian EHB di Lembar Akhir Modul
    Guru->>Guru: Input Nilai Angka EHB (0-100, KKM 70) & Catatan Logika [MOD-03A]
    alt Skor EHB >= 70
        Guru->>Guru: Status PASSED -> Anak Naik ke Buku Berikutnya
    else Skor EHB < 70
        Guru->>Guru: Status REMEDIAL_REVIEW -> Ulangi Lembar Soal yang Salah
    end
    Guru->>Admin: Modul tuntas tersimpan di sistem
    Admin-->>Ortu: Notifikasi Cepat Buku Selesai -> Linimasa Modul Terupdate Instan [MOD-05]
    end

    %% 4. Rapor Bulanan & AI (Jalur 2)
    rect rgb(255, 245, 255)
    Note over Guru,Ortu: FASE 4: Penyusunan Rapor Bulanan & AI Co-Pilot (JALUR 2)
    Guru->>Guru: Cut-off Akhir Bulan: Sistem otomatis tarik daftar buku selesai
    Guru->>Guru: Input Predikat 5 Aspek Belajar (Skala Predikat Baku) [MOD-03B]
    opt Menggunakan AI Co-Pilot
        Guru->>Guru: Klik "✨ Buat Draf Narasi dengan AI" [MOD-04]
        Guru->>Guru: Review & Personalisasi Hasil Draf Narasi Guru
    end
    Guru->>Admin: Submit Draf Rapor Bulanan (Status: REVIEWED)
    Admin->>Admin: Review Rapor & Verifikasi Publikasi (Status: PUBLISHED)
    Admin-->>Ortu: Kirimkan Secure Magic Link via WhatsApp
    Ortu->>Ortu: Buka Portal Mobile, Pantau Rapor & Unduh PDF Standar A4 [MOD-05]
    end

    %% 5. Siklus Kupon & Sertifikasi
    rect rgb(255, 240, 245)
    Note over Admin,Owner: FASE 5: Pembayaran Paket, Kupon & Sertifikasi Tahunan (MERGED)
    Admin->>Admin: Catat Pembayaran Paket Kursus (+1 Kupon / Cuti = +0 Kupon) [MOD-06]
    Ortu->>Ortu: Pantau Progress Bar Sertifikat (Kupon & Buku Reguler + Bintang)
    Admin->>Owner: Rekapitulasi Akhir Siklus Juni: Siswa Memenuhi >=8 Kupon & 11 Buku
    Owner->>Owner: Verifikasi Kelayakan Kolektif & Otorisasi Pengajuan ke Sakamoto Pusat
    end
```

---

## 🛡️ Batasan Sistem, Kebutuhan Non-Fungsional & Regulasi (Constraints & NFR)

### 1. Batasan Bisnis & Regulasi Lembaga (*Business Constraints*)
* **BC-01 (Kapasitas Maksimal Kelas)**: Kapasitas per sesi kelas dibatasi mutlak **maksimal 5 siswa per guru**. Sistem harus menolak penambahan siswa pada slot yang telah terisi 5 siswa.
* **BC-02 (Siklus Kalender Sertifikasi)**: Perhitungan akumulasi kupon sertifikasi berjalan dalam siklus 12 bulan (Juli hingga Juni tahun berikutnya).
* **BC-03 (Aturan Reset Kupon)**: Kupon pembayaran tidak dapat diakumulasikan lintas grade. Kupon direset menjadi 0 setiap kali siswa naik ke jenjang grade baru.
* **BC-04 (Batas Reschedule Siswa)**: Hak kompensasi kehadiran siswa dibatasi maksimal 2 kali reschedule per bulan kalender.
* **BC-05 (Siswa Cuti)**: Siswa dengan status cuti dikenakan biaya administrasi Rp100.000/bulan, tidak mendapatkan penambahan kupon sertifikat, dan tidak diterbitkan rapor bulanan.

### 2. Kebutuhan Non-Fungsional (*Non-Functional Requirements*)
* **NFR-01 (Performa & Kecepatan Akses)**:
  * Waktu muat halaman portal orang tua harus di bawah 2 detik pada koneksi internet seluler standar 4G.
  * Generator berkas PDF rapor harus selesai di-render dalam waktu kurang dari 3 detik.
* **NFR-02 (Keamanan & Privasi Data Anak / PII)**:
  * Seluruh komunikasi web wajib menggunakan protokol terenkripsi HTTPS / SSL.
  * Nomor kontak orang tua dan data pribadi siswa tidak boleh dapat diakses oleh publik.
  * Tautan akses cepat orang tua (*Magic Link*) wajib dilindungi dengan token terenkripsi dengan masa berlaku terkelola (*TTL Scoped Token*).
  * Modul integrasi AI wajib melakukan *sanitization* data untuk memastikan tidak ada informasi pribadi sensitif (*PII scrubbing*) yang terkirim ke server penyedia AI pihak ketiga.
* **NFR-03 (Keandalan & Integritas Data)**:
  * Seluruh transaksi perubahan status siswa dan mutasi nilai modul menerapkan mekanisme *Soft Delete* untuk menjamin rekam jejak akademik tersimpan aman untuk audit pusat.
  * Basis data menerapkan prinsip isolasi transaksi (*ACID compliance*) untuk mencegah benturan jadwal atau kelebihan kuota siswa saat admin melakukan plotting paralel.
* **NFR-04 (Desain Responsif / Multi-Perangkat)**:
  * Portal Orang Tua dirancang dengan paradigma **Mobile-First** agar tampil sempurna dan nyaman dibaca pada layar smartphone berbagai ukuran.
  * Ruang Kerja Guru dan Portal Admin dioptimalkan untuk perangkat tablet (iPad) dan komputer desktop/laptop.

---

## 🗺️ Rencana Implementasi & Strategi Peluncuran Modular (Phased Delivery)

Untuk memitigasi risiko keterlambatan dan memastikan klien segera memperoleh manfaat nyata, pengembangan sistem dibagi ke dalam 3 fase terukur:

```mermaid
gantt
    title Roadmap Pelaksanaan Pengembangan Modular Sistem Sakamoto
    dateFormat  YYYY-MM-DD
    axisFormat  %d-%b
    
    section Fase 1: MVP Core Reporting
    Perancangan Skema DB & Isolasi Data     :active, 2026-11-01, 5d
    Master Modul Kurikulum & Siswa (MOD-01,02) :2026-11-06, 6d
    Modul Input Skor EHB Per-Buku (MOD-03A)  :2026-11-12, 5d
    Modul Rapor Bulanan & 5 Aspek (MOD-03B)  :2026-11-17, 7d
    Mesin Render PDF Rapor A4 Resmi (MOD-03D):2026-11-24, 5d
    Portal Progres Orang Tua Mobile (MOD-05) :2026-11-29, 6d
    Uji Coba Lapangan & Rilis Pilot Fase 1   :2026-12-05, 5d

    section Fase 2: Operasional Center
    Sistem Kupon & Sertifikasi SD (MOD-06)   :2026-12-10, 6d
    Jadwal & Kuota Maks. 5 Siswa (MOD-07)    :2026-12-16, 6d
    Presensi Cepat & Session Counter (MOD-08):2026-12-22, 5d
    Billing, Invoice & Pelunasan (MOD-09)    :2026-12-27, 6d
    Gamifikasi Poin Seragam & Hadiah (MOD-10):2027-01-02, 5d
    Rilis Terpadu Operasional Fase 2         :2027-01-07, 4d

    section Fase 3: AI & Multi-Cabang
    Integrasi AI Narrative Drafter (MOD-04)  :2027-01-11, 7d
    Tata Kelola Multi-Cabang TKI-KBP (MOD-11):2027-01-18, 5d
    Mode Guru Pengganti (Backup Teacher)     :2027-01-23, 4d
    Peluncuran Resmi & Serah Terima Final    :2027-01-27, 4d
```

### Rincian Pembagian Fase Deliverables:
* **Fase 1 (MVP Utama — Fokus Pelaporan Belajar & Portal Orang Tua)**:
  * *Tujuan*: Menghentikan ketergantungan pengetikan rapor manual di WhatsApp dan Excel. Guru dan admin dapat langsung menginput nilai EHB buku dan menerbitkan rapor bulanan berformat resmi PDF A4 yang dapat diakses orang tua melalui ponsel.
  * *Modul Selesai*: `MOD-01` (Kurikulum), `MOD-02` (Master Siswa), `MOD-03` (Pelaporan Dua Jalur & PDF), `MOD-05` (Portal Mobile Ortu).
* **Fase 2 (Modul Operasional Center & Tata Usaha)**:
  * *Tujuan*: Mengotomasi proses operasional harian admin di cabang, membatasi kuota kelas maksimal 5 anak, mencatat presensi dan kuota sesi, mengelola invoice dan kupon sertifikasi, serta mendigitalisasi poin gamifikasi.
  * *Modul Selesai*: `MOD-06` (Sistem Kupon & Sertifikasi), `MOD-07` (Jadwal & Kuota 5), `MOD-08` (Presensi & Sisa Sesi), `MOD-09` (Billing & Kasir), `MOD-10` (Gamifikasi Hadiah).
* **Fase 3 (Penyempurnaan, Otomasi AI & Sinkronisasi Multi-Cabang)**:
  * *Tujuan*: Mengintegrasikan AI Narrative Drafter untuk membantu guru menyusun narasi evaluasi secara instan, menyatukan supervisi multi-cabang (Kopo TKI & KBP) untuk Center Owner, serta mengaktifkan mode guru pengganti.
  * *Modul Selesai*: `MOD-04` (AI Teacher Co-Pilot), `MOD-11` (Multi-Cabang & Mode Backup).

---

## 📖 Glosarium & Istilah Teknis Sakamoto

| Istilah / Akronim | Penjelasan Konseptual |
| :--- | :--- |
| **UPT (Ujian Penempatan Tingkat)** | Tes diagnostik penalaran logika matematika yang diambil oleh calon siswa baru untuk menentukan titik awal modul (*starting book*) yang tepat sesuai kemampuan riil anak. |
| **Bypass UPT** | Kebijakan mengarahkan calon siswa baru langsung ke buku awal tingkat (misal WHN 01) tanpa ujian penempatan jika guru/admin mengidentifikasi fondasi dasar anak masih lemah. |
| **EHB (Evaluasi Hasil Belajar)** | Lembar ujian akhir modul (*Achievement Test*) pada setiap buku serial SD/SMP untuk menguji penguasaan materi dengan ambang batas KKM = 70. |
| **KKM (Kriteria Ketuntasan Minimal)** | Ambang batas nilai kelulusan modul EHB bernilai 70. Nilai $\ge 70$ dinyatakan Lulus (*Passed*), sedangkan nilai $< 70$ wajib menjalani perbaikan (*Remedial Review*). |
| **Kupon Pembayaran** | Satuan unit bukti keaktifan pembayaran paket kursus bulanan siswa (bukan voucher diskon). 1 paket bulanan standar (8 sesi) menghasilkan 1 kupon. Menjadi syarat mutlak sertifikasi tahunan. |
| **Buku Bintang (*Star Book*)** | Modul pengayaan logika tingkat tinggi yang hanya diberikan kepada siswa SD yang telah menuntaskan minimal 10 buku reguler pada grade tersebut. |
| **Buku Reguler** | Modul serial standar bertingkat dalam kurikulum Sakamoto (seperti WHN, SHP, MSR, GRPH, PER). |
| **Fun Book & Serious Book** | Pembagian kategori kurikulum modul jenjang TK. 5 Fun Book diajarkan di 2,5 bulan awal untuk stimulasi motorik, diikuti 30 Serious Book untuk logika dasar. |
| **Pelaporan Dua Jalur** | Strategi pelaporan Sakamoto: Jalur 1 adalah pembaruan cepat per-buku saat modul selesai, dan Jalur 2 adalah rapor komprehensif bulanan dengan evaluasi 5 aspek belajar. |
| **5 Aspek Belajar Taksonomi** | Rubrik evaluasi belajar baku Sakamoto: (1) Pengetahuan, (2) Pemahaman, (3) Penerapan, (4) Analisis, dan (5) Ketelitian (dinilai dengan skala 5 predikat baku: `EXCELLENT`, `VERY GOOD`, `GOOD`, `FAIR`, `NEED IMPROVEMENT`). |
| **Secure Magic Link** | Tautan unik berenkripsi yang dikirimkan via WhatsApp/Email ke orang tua sehingga orang tua dapat membuka portal progres anak di peramban seluler tanpa perlu mengetik kata sandi. |
| **Read Receipt Rapor** | Stempel waktu digital yang mencatat kapan orang tua pertama kali membuka dan melihat berkas rapor bulanan anak di web. |
| **Cuti Siswa (*Leave of Absence*)** | Kondisi siswa berhalangan hadir 1 bulan penuh dengan membayar biaya administrasi Rp100.000/bulan untuk memelihara nomor anggota di pusat; bulan cuti menghasilkan 0 kupon dan rapor ditiadakan. |
| **Program Get Student** | Program loyalitas Sakamoto yang memberikan potongan biaya kursus sebesar Rp200.000 bagi orang tua yang mereferensikan siswa baru. |
| **Kelas Happy Hour** | Sesi kelas promo sore hari (17:00–18:00 WIB) dengan skema tarif khusus yang lebih ekonomis. |
| **Mode Guru Pengganti (*Backup*)**| Fasilitas otorisasi bagi guru untuk mengakses data perkembangan murid center lain saat menggantikan rekan guru yang berhalangan hadir atau sakit. |

---

## ✍️ Lembar Pengesahan Kebutuhan (Sign-Off & Approval)

Dokumen Spesifikasi Kebutuhan Perangkat Lunak (SRS / BRD) ini disusun secara komprehensif berdasarkan hasil wawancara mendalam, verifikasi berkas administrasi riil, dan penelaahan kurikulum resmi Sakamoto. Pengesahan dokumen ini menjadi dasar acuan tunggal (*single source of truth*) dalam perancangan arsitektur basis data, desain antarmuka, dan implementasi kode program.

| Pihak Pengembang Sistem | Pihak Klien (Sakamoto Center) |
| :---: | :---: |
| <br><br><br>____________________________________<br>**Jeff**<br>*Lead Developer & System Analyst* | <br><br><br>____________________________________<br>**Ms. Vanny**<br>*Center Owner & Director Sakamoto* |
| Tanggal: ___________________________ | Tanggal: ___________________________ |
