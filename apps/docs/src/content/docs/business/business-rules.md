---
title: "Sistem Kerja & Aturan Bisnis Sakamoto"
description: "Dokumen acuan kebutuhan bisnis, alur kerja operasional TKI & KBP, dan aturan bisnis sistem SAKURA."
---

**Dokumen Acuan Kebutuhan Bisnis & Spesifikasi Perangkat Lunak (*Business Process & Rules Reference*)**

---

## Informasi Dokumen & Sumber Acuan

Dokumen ini memetakan secara menyeluruh **sistem kerja operasional (*as-is* & *harmonized workflow*)** serta **aturan bisnis (*business rules*)** di **Sakamoto Center** (cabang **JMC Kopo TKI Bandung** dan **Kota Baru Parahyangan / KBP**) berdasarkan hasil wawancara mendalam dengan pihak manajemen dan staf operasional klien, serta diverifikasi silang terhadap dokumen sampel operasional aktual.

| Komponen Sumber | Berkas Referensi di Repositori | Narasumber / Konteks |
| :--- | :--- | :--- |
| **Wawancara Klien Sesi 1 (6 Okt 2026)** | [2026-10-06-Minute-of-Meeting-Jeff-Vanny-Dina.md](/interviews/2026-10-06-mom-initial/), [2026-10-06 Jeff-Vanny-Dina.txt](/files/interviews/2026-10-06-Jeff-Vanny-Dina.txt) | **Vanny** (Owner / Center Director), **Dina** (Admin TKI), **Jeff** (System Analyst) |
| **Wawancara Klien Sesi 2 — Q&A & Harmonisasi (29 Okt 2026)** | [2026-10-29-Minute-of-Meeting-Sakamoto-QA.md](/interviews/2026-10-29-mom-qa/), [2026-10-29-Sakamoto-Q&A.txt](/files/interviews/2026-10-29-Sakamoto-QA.txt) | **Vanny** (Owner), **Dina** (Admin TKI), **Bella** (Admin KBP), **Jeff** (System Analyst) |
| **Panduan Wawancara Awal** | `client-interview-checklist.md` (arsip) | Daftar periksa domain kebutuhan sistem |
| **Sampel Rapor Bulanan (TKI & KBP)** | [Monthly_Report_Leandra_Mathilda_Kaurrany_10_2026.md](/sample-reports/leandra-oktober-2026/), [Analisis-Monthly-Report-Leandra.md](/sample-reports/analisis-monthly-report-leandra/), [David Prasaja Yunus.md](/sample-reports/david-agustus-2026/) | Standar acuan rapor (*Golden Reference* TKI Okt 2026 vs. format KBP Agt 2026) |
| **Master Katalog Kurikulum Buku** | [Google Sheets (`MASTER BUKU` & `MASTER MATERI`)](https://docs.google.com/spreadsheets/d/1fjflOIGDkk2XWIzLAI8bgoNsRfncFigOmTp8yvWunmc/edit?gid=1822351658#gid=1822351658) | Kode modul, judul buku, tingkat, dan daftar isi submateri halaman |
| **Sampel Administrasi Excel Operasional** | [siswa.tsv](/files/excel-admin-samples/siswa.tsv), [pembayaran-biaya-kursus-2026.tsv](/files/excel-admin-samples/pembayaran-biaya-kursus-2026.tsv), [pelunasan.tsv](/files/excel-admin-samples/pelunasan.tsv), [invoice.tsv](/files/excel-admin-samples/invoice.tsv), [EHB.tsv](/files/excel-admin-samples/EHB.tsv), [sertifikat.tsv](/files/excel-admin-samples/sertifikat.tsv), [get-student.tsv](/files/excel-admin-samples/get-student.tsv) | Data riil administrasi siswa, tagihan, kupon, EHB, sertifikat, dan insentif referral |

---

## Daftar Isi

1. [Profil Bisnis, Kondisi Sistem Saat Ini & Ekosistem Operasional](#1-profil-bisnis-kondisi-sistem-saat-ini--ekosistem-operasional)
2. [Struktur Organisasi, Peran Pengguna (RBAC) & Tata Kelola Multi-Cabang](#2-struktur-organisasi-peran-pengguna-rbac--tata-kelola-multi-cabang)
3. [Pendaftaran Siswa Baru, Ujian Penempatan Tingkat (UPT) & Profil Siswa](#3-pendaftaran-siswa-baru-ujian-penempatan-tingkat-upt--profil-siswa)
4. [Struktur Kurikulum, Katalog Modul Buku & Dinamika Pembelajaran](#4-struktur-kurikulum-katalog-modul-buku--dinamika-pembelajaran)
5. [Manajemen Jadwal, Kapasitas Kelas, Presensi Sesi & Reschedule](#5-manajemen-jadwal-kapasitas-kelas-presensi-sesi--reschedule)
6. [Evaluasi Hasil Belajar (EHB), Rubrik Penilaian & Siklus Pelaporan Rapor](#6-evaluasi-hasil-belajar-ehb-rubrik-penilaian--siklus-pelaporan-rapor)
7. [Administrasi Biaya Kursus, Paket Belajar, Penagihan & Kebijakan Cuti](#7-administrasi-biaya-kursus-paket-belajar-penagihan--kebijakan-cuti)
8. [Sistem Kupon & Sertifikasi Tingkat Resmi Sakamoto Pusat](#8-sistem-kupon--sertifikasi-tingkat-resmi-sakamoto-pusat)
9. [Sistem Gamifikasi & Buku Besar Poin Hadiah (Reward Points Ledger)](#9-sistem-gamifikasi--buku-besar-poin-hadiah-reward-points-ledger)
10. [Komparasi Operasional Cabang (TKI vs. KBP) & Kesepakatan Harmonisasi](#10-komparasi-operasional-cabang-tki-vs-kbp--kesepakatan-harmonisasi)
11. [Invarian Sistem, Tahapan Implementasi & Referensi Dokumen ERD](#11-invarian-sistem-tahapan-implementasi--referensi-dokumen-erd)

---

## 1. Profil Bisnis, Kondisi Sistem Saat Ini & Ekosistem Operasional

### 1.1 Gambaran Umum Bisnis
**Sakamoto Center** adalah lembaga bimbingan belajar matematika berbasis metode pemecahan masalah dan logika terstruktur asal Jepang (*Sakamoto Japanese Math Method*). Sistem yang dirancang menaungi dua cabang utama milik klien (**Vanny**):
1. **Sakamoto Center JMC Kopo TKI (Taman Kopo Indah, Bandung)** — beroperasi di bawah entitas rekening resmi *CV Kreatif Tangkas Logika*, dikelola secara administratif oleh **Dina** dengan tim pengajar 4 orang guru dan fasilitas 5 ruangan belajar.
2. **Sakamoto Center Kota Baru Parahyangan (KBP, Bandung Barat)** — dikelola secara administratif oleh **Bella** dengan tim pengajar tersendiri (mis. Ms. Winna).

Kedua cabang melayani tiga jenjang pendidikan: **TK**, **SD (Kelas 1–6, segmen populasi terbesar)**, dan **SMP (Kelas 7–9)**, serta berafiliasi dengan **Sakamoto Indonesia (Kantor Pusat)** untuk pengadaan buku resmi, kurikulum berjenjang, registrasi Nomor Induk Siswa (NIS), dan penerbitan sertifikat kelulusan tingkat tahunan.

### 1.2 Kondisi Sistem Kerja Saat Ini (*As-Is*) & Kendala Utama
Saat ini operasional harian berjalan secara semi-manual dan terfragmentasi:
* **Administrasi Back-Office (Excel Terpisah)**: Data master siswa, jadwal slot guru, pembuatan invoice, pencatatan pelunasan, rekap pembayaran tahunan & kupon, log tanggal ujian EHB, verifikasi sertifikat, dan program *get-student* tersebar di banyak *sheet* terpisah tanpa penguncian relasional.
* **Pencatatan Progres & Rapor di Cabang TKI**: Sejak Oktober 2026, Admin TKI (Dina) membuat sistem *Google Sheets + Apps Script* di mana masing-masing guru memiliki *sheet* tersendiri untuk mengisi log harian per sesi, yang kemudian ditarik menjadi PDF rapor bulanan 3 halaman. Walaupun fungsional, pendekatan spreadsheet mulai rawan batas skalabilitas, proteksi hak akses, dan distribusi manual.
* **Pencatatan Progres & Rapor di Cabang KBP**: Guru belum mengisi log progres harian tertulis (kecuali mengirim pesan WhatsApp saat anak mengalami kendala khusus), lalu menyusun rapor bulanan ringkas 1 halaman secara manual di akhir bulan.
* **Komunikasi Orang Tua**: Pengiriman invoice, pengingat pembayaran, koordinasi *reschedule*, pertanyaan sisa kuota sesi, saldo poin hadiah, hingga pengiriman PDF rapor dilakukan satu per satu melalui chat WhatsApp pribadi Admin. Sering timbul perbedaan persepsi dengan orang tua terkait sisa kuota pertemuan (akibat sesi tambahan di luar jadwal atau absen tanpa kabar) serta keluhan subjektif atas penilaian berbasis bintang.

### 1.3 Diagram Ekosistem Operasional Sakamoto Center

```mermaid
flowchart TB
    Pusat["Sakamoto Indonesia (Pusat)"]
    Owner["Owner / Center Director (Vanny)"]

    subgraph CabangTKI["Cabang JMC Kopo TKI"]
        AdminTKI["Admin Operasional TKI (Dina)"]
        GuruTKI["Tim Guru TKI (4 Guru, 5 Ruang)"]
        SiswaTKI["Siswa & Orang Tua TKI"]
    end

    subgraph CabangKBP["Cabang Kota Baru Parahyangan (KBP)"]
        AdminKBP["Admin Operasional KBP (Bella)"]
        GuruKBP["Tim Guru KBP"]
        SiswaKBP["Siswa & Orang Tua KBP"]
    end

    Pusat -- "Kurikulum, Nomor Buku, NIS & Sertifikat Tahunan" --> Owner
    Owner -- "Kebijakan, Tarif & Monitoring Lintas Cabang" --> AdminTKI
    Owner -- "Kebijakan, Tarif & Monitoring Lintas Cabang" --> AdminKBP

    AdminTKI -- "Pendaftaran, Plotting Jadwal, Invoice, Presensi & Kupon" --> SiswaTKI
    GuruTKI -- "Bimbingan 1 Jam (Maks 5 Siswa), Log Harian, EHB & Rapor" --> SiswaTKI
    AdminTKI <-->|"Sinkronisasi Jadwal, Cuti & Reschedule"| GuruTKI

    AdminKBP -- "Pendaftaran, Plotting Jadwal, Invoice, Presensi & Kupon" --> SiswaKBP
    GuruKBP -- "Bimbingan 1 Jam (Maks 5 Siswa), Log Harian, EHB & Rapor" --> SiswaKBP
    AdminKBP <-->|"Sinkronisasi Jadwal, Cuti & Reschedule"| GuruKBP
```

---

## 2. Struktur Organisasi, Peran Pengguna (RBAC) & Tata Kelola Multi-Cabang

### 2.1 Peran Aktor (*User Roles*) dan Tanggung Jawab Bisnis

1. **Super Admin Sistem (`SUPER_ADMIN`)**
   * Berada di atas `OWNER` (akun bootstrap: `jeffreycahyono@gmail.com`). Mengelola konfigurasi sistem, akun `SUPER_ADMIN` & `OWNER`, serta memiliki akses eksklusif ke **Log Audit Keamanan & Riwayat *Login Sebagai***.
   * Dapat menggunakan **Mode *Login Sebagai* (Impersonation)** untuk masuk sebagai `OWNER`, `BRANCH_ADMIN`, `TEACHER`, atau `PARENT` lintas cabang dengan jejak audit penuh.
2. **Owner / Center Director (`OWNER`)**
   * Mengelola konfigurasi global dan kebijakan per cabang (identitas cabang, nomor rekening pembayaran, preferensi tampilan rapor) serta akun `BRANCH_ADMIN` dan `TEACHER`.
   * Memiliki **akses lintas cabang** (TKI maupun KBP) dan dapat menggunakan **Mode *Login Sebagai*** untuk masuk sebagai `BRANCH_ADMIN`, `TEACHER`, atau `PARENT` lintas cabang. Tidak dapat mengubah, menonaktifkan, atau melakukan impersonation ke `SUPER_ADMIN` maupun sesama `OWNER`.
3. **Admin Operasional Cabang (`BRANCH_ADMIN`)**
   * Menangani konsultasi awal calon orang tua siswa, registrasi data master siswa/wali, penjadwalan Ujian Penempatan Tingkat (UPT), dan penetapan Guru Pembimbing Utama.
   * Mengelola jadwal reguler mingguan, memproses permohonan *reschedule* dan pengajuan cuti siswa, serta memantau keterlambatan hadir/penjemputan secara manual via WhatsApp.
   * Mengelola administrasi paket kursus, penerbitan *invoice*, pencatatan pelunasan, perhitungan kupon sertifikat, verifikasi kelayakan sertifikat tahunan, dan pencatatan penukaran poin hadiah.
   * Dapat menggunakan **Mode *Login Sebagai*** khusus untuk **`TEACHER` atau `PARENT` di cabangnya sendiri** (terkunci oleh kebijakan RBAC & PostgreSQL RLS).
4. **Guru Pembimbing Utama (`TEACHER` — *Primary Teacher*)**
   * Membimbing siswa di kelas (durasi 1 jam per sesi, maksimal 5 siswa per sesi) sesuai spesialisasi jenjang yang ditugaskan (misalnya: Guru khusus TK di ruang terpisah; Guru SD Kelas 1–2; Guru SD Kelas 3–4; Guru SD Kelas 5–6 & SMP).
   * Mengisi **Log Progres Sesi Harian** di akhir setiap sesi: kehadiran belajar, buku & rentang halaman yang dikerjakan, status ketuntasan buku, nilai ujian EHB (bila buku tuntas), serta poin gamifikasi harian.
   * Menyusun evaluasi kualitatif, memberi predikat aspek belajar, menandatangani, dan **langsung menerbitkan (*publish*) Rapor Bulanan** bagi siswa binaannya.
   * **Catatan Organisasi**: Di Sakamoto Center **tidak terdapat lapisan jabatan *Head Teacher / Supervisor* untuk *approval* rapor berjenjang**; tanggung jawab validitas pedagogis rapor melekat langsung pada Guru Utama masing-masing siswa.
4. **Guru Pengganti (`TEACHER` — *Backup / Substitute Mode*)**
   * Dalam operasional nyata, guru kerap perlu saling menggantikan (*backup*) apabila ada rekan guru yang sakit atau izin.
   * **Aturan Akses *Backup***: Antarmuka guru secara *default* menampilkan daftar siswa bimbingan utamanya sendiri, tetapi guru **diberi hak akses melihat profil dan riwayat progres seluruh siswa di cabang yang sama** agar saat menjadi guru pengganti ia mengetahui halaman dan buku terakhir anak.
   * **Batas Wewenang Guru Pengganti**: Guru pengganti hanya menginput log progres sesi harian dan catatan internal pada pertemuan yang digantikannya. **Penyusunan narasi akhir dan penandatanganan Rapor Bulanan tetap wajib dilakukan oleh Guru Pembimbing Utama**.
5. **Orang Tua / Wali Murid (`PARENT`)**
   * Mengakses informasi perkembangan belajar anak melalui tautan laporan / Portal Orang Tua: melihat dan mengunduh PDF Rapor Bulanan, memantau progres buku & nilai/predikat EHB, memeriksa rekap tanggal kehadiran (termasuk sisa kuota sesi, sesi cicil, susulan, atau hangus), memantau progres syarat sertifikat, serta melihat saldo poin hadiah anak.
   * **Dukungan Multi-Anak (*Sibling Account*)**: Satu akun/kontak orang tua harus dapat terhubung ke lebih dari satu profil siswa (kakak-beradik dalam satu keluarga).

### 2.2 Aturan Bisnis Multi-Cabang & Mutasi Siswa Antar-Cabang

* **RB-ORG-01 (Isolasi Data Operasional Total)**: Admin dan Guru di cabang TKI dan KBP adalah staf yang sepenuhnya berbeda dan tidak bertugas lintas cabang. Seluruh data operasional (siswa, jadwal, presensi, pembayaran, kupon, rapor, poin) **wajib terisolasi penuh per cabang (`branch_id`)**.
* **RB-ORG-02 (Berbagi Master Kurikulum Pusat)**: Katalog master kurikulum buku Sakamoto (kode modul, judul, tingkat, daftar isi submateri) bersifat standar dari Sakamoto Pusat sehingga dikelola sebagai referensi terpusat yang dipakai bersama oleh seluruh cabang.
* **RB-ORG-03 (Kebijakan Mutasi Siswa Antar-Cabang & *No Refund*)**: Siswa dimungkinkan pindah cabang (misalnya dari KBP ke TKI, atau ke cabang Sakamoto lain seperti Setrasari). Namun berlaku aturan finansial tegas: **apabila orang tua masih memiliki sisa paket kursus yang sudah dibayar di cabang asal (mis. paket 6 atau 12 bulan), siswa WAJIB menghabiskan seluruh sisa paket tersebut di cabang asal terlebih dahulu**. Tidak ada pengembalian dana (*no refund*) maupun transfer saldo paket antar-cabang. Setelah paket di cabang asal habis, barulah status keanggotaan dipindahkan/dibuka di cabang tujuan dengan meneruskan histori progres buku anak.

### 2.3 Matriks Hak Akses Fungsional (RBAC)

| Domain Fitur | Owner (`OWNER`) | Admin Cabang (`BRANCH_ADMIN`) | Guru Utama (`TEACHER`) | Guru Pengganti (`TEACHER` Backup) | Orang Tua (`PARENT`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Konfigurasi Cabang & Master Kurikulum** | Penuh (Semua Cabang) | Lihat (Cabang Sendiri) | Lihat | Lihat | Tidak Ada Akses |
| **Registrasi Siswa, Ortu & Plotting Guru** | Penuh | Penuh (Cabang Sendiri) | Lihat Siswa Cabang | Lihat Siswa Cabang | Lihat Profil Anak Sendiri |
| **Manajemen Jadwal, Reschedule & Cuti** | Penuh | Penuh (Cabang Sendiri) | Lihat Jadwal Sendiri | Lihat Sesi Backup | Lihat Jadwal & Sisa Sesi |
| **Input Log Sesi Harian & Nilai EHB** | Lihat / Edit | Lihat & Audit Durasi | Input (Siswa Sendiri) | Input (Sesi yang Dibackup) | Lihat Riwayat Capaian |
| **Penyusunan & Publikasi Rapor Bulanan** | Lihat / Edit | Lihat & Kirim Link WA | Penuh (Tanda Tangan & Publish) | Hanya Catatan Internal ke Guru Utama | Lihat & Unduh PDF Rapor |
| **Invoice, Pelunasan, Paket & Kupon** | Penuh | Penuh (Cabang Sendiri) | Tidak Ada Akses | Tidak Ada Akses | Lihat Status Paket & Kupon |
| **Mutasi Poin Gamifikasi (Reward Ledger)** | Penuh | Input Penukaran / Koreksi | Input Poin Sesi & Penalti/Tukar | Input Poin Sesi Backup | Lihat Saldo & Riwayat Poin |
| **Mode *Login Sebagai* (Audited Impersonation)** | `BRANCH_ADMIN`, `TEACHER`, `PARENT` (Lintas Cabang) | `TEACHER`, `PARENT` (Cabang Sendiri) | Tidak Ada | Tidak Ada | Tidak Ada |

> **Catatan `SUPER_ADMIN` & Mode *Login Sebagai*:** `SUPER_ADMIN` memiliki seluruh akses `OWNER` ditambah manajemen akun `SUPER_ADMIN`/`OWNER`, *Log Audit Keamanan*, dan kemampuan *Login Sebagai* `OWNER`, `BRANCH_ADMIN`, `TEACHER`, maupun `PARENT`. Seluruh sesi impersonation bersifat interaktif penuh, berlaku 60 menit (otomatis kembali ke akun asli saat kedaluwarsa), menerapkan isolasi RLS milik pengguna target, memblokir perubahan kata sandi/keamanan akun (`@DisallowImpersonation()`), dan dicatat pada `impersonation_audit_logs` & `security_audit_logs`.

```mermaid
flowchart LR
    Owner["Owner (Akses Lintas Cabang)"]
    MasterBuku["Master Kurikulum & Daftar Isi Pusat"]

    subgraph IsolasiTKI["Ruang Data Terisolasi: Cabang TKI"]
        Admin1["Admin TKI"]
        GuruUtama1["Guru Utama TKI"]
        GuruBackup1["Guru Backup TKI"]
        DataTKI[("Data Siswa, Jadwal, Rapor, Invoice & Poin TKI")]
    end

    subgraph IsolasiKBP["Ruang Data Terisolasi: Cabang KBP"]
        Admin2["Admin KBP"]
        GuruUtama2["Guru Utama KBP"]
        DataKBP[("Data Siswa, Jadwal, Rapor, Invoice & Poin KBP")]
    end

    Owner --> DataTKI
    Owner --> DataKBP
    MasterBuku -. "Referensi Bersama" .-> DataTKI
    MasterBuku -. "Referensi Bersama" .-> DataKBP

    Admin1 --> DataTKI
    GuruUtama1 -- "CRUD Log & Publish Rapor" --> DataTKI
    GuruBackup1 -- "Baca Semua Siswa Cabang & Input Log Sesi Backup" --> DataTKI

    Admin2 --> DataKBP
    GuruUtama2 -- "CRUD Log & Publish Rapor" --> DataKBP
```

---

## 3. Pendaftaran Siswa Baru, Ujian Penempatan Tingkat (UPT) & Profil Siswa

### 3.1 Aturan Bisnis Ujian Penempatan Tingkat (UPT) & Penentuan Buku Awal
* **RB-REG-01 (Kewajiban UPT)**: Calon siswa baru (khususnya SD) yang mendaftar di awal atau pertengahan semester wajib mengikuti **Ujian Penempatan Tingkat (UPT)** untuk mendiagnosis penguasaan konsep dasar hitungan dan logika pemecahan masalah.
* **RB-REG-02 (Pengecualian Tanpa UPT)**:
  1. Apabila sejak konsultasi awal orang tua/guru sudah mengetahui bahwa konsep dasar matematika anak memang masih lemah, anak **tidak perlu dites UPT** dan langsung ditempatkan mulai dari buku urutan pertama pada tingkatnya.
  2. Siswa pindahan/lanjutan yang sudah memiliki rekam jejak buku Sakamoto langsung melanjutkan urutan buku berikutnya.
* **RB-REG-03 (Titik Mulai Buku Individual)**: Dua siswa yang sama-sama duduk di kelas sekolah formal yang sama (misal sama-sama Kelas 4 SD) dapat memulai dari nomor buku Sakamoto yang berbeda sesuai hasil UPT (misal Siswa A mulai dari buku ke-1 tingkat 4, sedangkan Siswa B langsung mulai dari buku ke-6 tingkat 4).
* **RB-REG-04 (Prinsip *No Grade Downgrade* Saat Pendaftaran)**: Sakamoto tidak mengenal penurunan tingkat kelas formal saat masuk. Jika siswa Kelas 4 SD memperoleh hasil UPT rendah, ia **tidak diturunkan ke buku Kelas 3 SD**, melainkan tetap memegang kurikulum Tingkat 4 dengan memulai dari modul paling awal di Tingkat 4.
* **RB-REG-05 (Pemisahan *Formal School Grade* vs. *Sakamoto Curriculum Grade*)**: Sistem wajib memisahkan atribut **Kelas Sekolah Formal** (`school_grade`) dan **Tingkat Kurikulum Sakamoto Aktif** (`sakamoto_grade`), karena seiring berjalannya waktu anak yang cepat dapat berakselerasi ke tingkat buku di atas kelas sekolahnya, dan anak yang belum menuntaskan buku tahun sebelumnya dapat memilih tetap menyelesaikan tingkat buku lama meskipun di sekolah formal sudah naik kelas.

### 3.2 Alur Konsultasi Guru-Sentris (*Teacher-Centric Onboarding*)
* **RB-REG-06 (Larangan Klaim Jadwal Mandiri oleh Orang Tua Baru)**: Orang tua siswa baru **tidak diperbolehkan langsung memilih jam kosong secara bebas di aplikasi**. Pendaftaran wajib melalui konsultasi Admin/Owner terlebih dahulu untuk mencocokkan profil/usia/karakter anak dengan **Guru Pembimbing Utama** yang sesuai spesialisasi jenjangnya. Setelah guru disepakati, Admin menawarkan pilihan slot hari & jam milik guru tersebut yang masih memiliki kapasitas `< 5 siswa`.

### 3.3 Komponen Master Data Siswa (Acuan `siswa.tsv` & Wawancara)
Setiap entitas siswa menyimpan atribut berikut:
* **Identitas Akademik**: `NIS` (Nomor Induk Siswa resmi Sakamoto, contoh: `SS070280002`), Nama Lengkap, Nama Panggilan, Jenis Kelamin (`L`/`P`), Tanggal Lahir, Asal Sekolah Formal, Kelas Sekolah Formal (`TK`, `Grade 1` s.d. `Grade 9`), Tingkat Kurikulum Sakamoto Aktif, serta Riwayat UPT (Tanggal, Catatan Hasil, Buku Awal).
* **Parameter Program**:
  * **Versi Bahasa Buku**: `Bahasa Indonesia`, `English`, atau khusus jenjang TK `Bilingual`.
  * **Tipe Kelas**: `Reguler` atau `Happy Hour` (khusus slot sore pukul `17:00–18:00 WIB`).
  * **Guru Pembimbing Utama** yang ditugaskan.
  * **Bulan Masuk** & **Status Keanggotaan**: `Aktif`, `Cuti`, atau `Tidak Aktif` (Keluar / Lulus / Nonaktif karena melewati batas bayar).
* **Data Orang Tua / Wali**: Nama Orang Tua, Nomor Telepon/WhatsApp Utama, Nomor Telepon Kedua (opsional, mis. pasangan), Email, dan Alamat Tempat Tinggal.

### 3.4 Diagram Alur Pendaftaran Siswa Baru & Penempatan Awal

```mermaid
flowchart TD
    Start(["Orang Tua Datang / Hubungi Admin Cabang"]) --> Konsultasi["Konsultasi Jenjang, Karakter Anak, Bahasa (ID/EN) & Tipe Kelas (Reguler/Happy Hour)"]
    Konsultasi --> CekJenjang{"Perlu Tes UPT?"}

    CekJenjang -- "Konsep dasar diketahui lemah / Siswa TK baru" --> BukuAwal1["Tetapkan mulai dari Buku Pertama pada tingkatnya (Tanpa UPT)"]
    CekJenjang -- "Siswa baru SD awal/tengah semester" --> TesUPT["Pelaksanaan Ujian Penempatan Tingkat (UPT)"]

    TesUPT --> EvaluasiUPT["Evaluasi Hasil UPT (Tanpa penurunan tingkat formal / No Downgrade)"]
    EvaluasiUPT --> BukuAwal2["Tetapkan Buku Mulai (Starting Book) sesuai penguasaan anak"]

    BukuAwal1 --> PilihGuru["Admin menentukan Guru Pembimbing Utama sesuai spesialisasi jenjang"]
    BukuAwal2 --> PilihGuru

    PilihGuru --> CekSlot["Admin memeriksa slot jadwal berulang milik Guru tersebut (Kapasitas < 5 Siswa)"]
    CekSlot --> DealJadwal["Orang Tua menyepakati 2 Sesi/Minggu + Pilih Paket Pembayaran"]
    DealJadwal --> InvoiceAwal["Admin menerbitkan Invoice Registrasi & Paket Kursus"]
    InvoiceAwal --> Bayar{"Pembayaran Lunas?"}
    Bayar -- "Ya" --> Aktif(["Status Siswa: AKTIF, Kupon Tercatat & Jadwal Terkunci"])
    Bayar -- "Belum" --> Tunggu["Status Pembayaran: Belum Lunas"]
```

---

## 4. Struktur Kurikulum, Katalog Modul Buku & Dinamika Pembelajaran

### 4.1 Klasifikasi Katalog Buku Berdasarkan Jenjang
Berdasarkan wawancara serta verifikasi master katalog terbaru ([Google Sheets `MASTER BUKU` & `MASTER MATERI`](https://docs.google.com/spreadsheets/d/1fjflOIGDkk2XWIzLAI8bgoNsRfncFigOmTp8yvWunmc/edit?gid=1822351658#gid=1822351658)), kurikulum Sakamoto terstruktur sebagai berikut:

| Jenjang | Populasi & Seri Modul | Struktur Materi & Aturan Khusus |
| :--- | :--- | :--- |
| **TK** | **35 Buku** (Versi *Bilingual*) | Terdiri atas **5 *Fun Book*** (`FB-1` s.d. `FB-5`) dan **30 *Serious Book*** (`DC` Dot Connection, `CJ` Comparison & Judgment, `SP` Space & Position, `PM` Position Memorizing, `SR` Space Recognition, `NBB` Number of Building Blocks, `BBQ` Building Block Question, `OS` Overlapping Shape, `NQ` Number & Quantities, `WC` Weight Comparison, `QC` Quantity Comparison, `SKS` Same Kind of Shape).<br>**Alur Wajib TK**: Siswa baru mengerjakan 4 *Fun Book* pertama (`FB-1` s.d. `FB-4`) selama ~2,5 bulan pertama untuk adaptasi motorik & logika dasar sebelum masuk ke *Serious Book*, dan diakhiri `FB-5`. |
| **SD (Grade 1–6)** | Rata-rata **~15 Buku per Tingkat/Tahun** (Total koleksi >90 buku; Versi *B. Indonesia* atau *English*) | Warna sampul fisik seragam per kelas (mis. Kelas 1 Hijau, Kelas 3 Merah, Kelas 4 Kuning). Penomoran seri bersifat kontinyu lintas kelas dari Pusat (mis. `Whole Numbers`: Tingkat 1 `WHN-01`..`WHN-15`, Tingkat 2 `WHN-16`..`WHN-30`, Tingkat 4 `WHN-34`; topik lain: `MSR` Measurement, `SHP` Shapes, `GRPH` Graphs, `HCF` Factors/FPB, `LCM` Multiples/KPK).<br>Terbagi menjadi **Buku Reguler** dan **Buku Bintang (*Star Book*)**. Setiap buku memiliki **Daftar Isi Submateri per halaman** dan ditutup lembar **Evaluasi Hasil Belajar (EHB)** di halaman akhir. |
| **SMP (Grade 7–9)** | Seri **Basic (`BSC-01`..`06`)**, **Standard (`STD-01`..`07`)**, dan **Review (`REV`)** (Versi *B. Indonesia* atau *English*) | Setiap buku lebih tebal (~75–85 halaman) dan diakhiri Evaluasi Hasil Belajar. Urutan belajar bersifat **adaptif/fleksibel** mengikuti kebutuhan materi sekolah formal siswa (sering menarik review materi SD atau bab aljabar/persamaan linear tertentu). **Tidak memiliki program sertifikasi tingkat resmi dari Sakamoto Pusat.** |

### 4.2 Aturan Bisnis Pembelajaran Buku, Buku Bintang & Transisi Tingkat

* **RB-CUR-01 (Pembelajaran Sekuensial Satu Buku Fokus)**: Dalam satu waktu siswa fokus menuntaskan **satu buku secara berurutan** dari awal hingga halaman EHB (tidak mencampur banyak buku secara paralel). Apabila 1 buku selesai tepat di pertengahan sesi 1 jam, sisa waktu pada sesi yang sama langsung digunakan untuk membuka buku urutan berikutnya.
* **RB-CUR-02 (Prasyarat Buku Bintang / *Star Book*)**: Buku Bintang merupakan modul pengayaan berisi soal cerita logika tingkat lanjut yang lebih menantang. Siswa SD **wajib menuntaskan minimal 10 Buku Reguler** pada tingkatnya terlebih dahulu sebelum diizinkan mengerjakan Buku Bintang.
* **RB-CUR-03 (Variasi Kecepatan Belajar & Akselerasi Lintas Tingkat)**:
  * Rata-rata kecepatan siswa menyelesaikan modul adalah **1 hingga 3 buku per bulan** (siswa yang butuh pendampingan ekstra dapat memerlukan `> 1 bulan` untuk 1 buku).
  * **Akselerasi**: Kemampuan siswa diukur dari buku yang dikerjakan, bukan dibatasi kelas sekolah formal. Siswa Kelas 3 SD yang cepat dan telah menuntaskan kurikulum Tingkat 3 diperbolehkan langsung melompat mempelajari buku Tingkat 4 (contoh kasus nyata di KBP: siswa G-3 mempelajari `WHOLE NUMBER 34` milik Tingkat 4).
* **RB-CUR-04 (Aturan Transisi Saat Kenaikan Kelas Sekolah Formal)**: Apabila tahun ajaran sekolah formal berganti (misal siswa naik dari Kelas 1 SD ke Kelas 2 SD di sekolah), tetapi buku Tingkat 1 di Sakamoto baru tuntas sampai `WHN-10` (belum mencapai target 15 buku), berlaku **dua skenario pilihan atas kesepakatan dengan orang tua**:
  1. **Opsi Melanjutkan (*Continue Current Grade*)**: Siswa tetap meneruskan `WHN-11` dan sisa buku Tingkat 1 sampai memenuhi syarat kelulusan. Dalam sistem, `sakamoto_grade` anak tetap tercatat di **Tingkat 1**, dan akumulasi kupon Tingkat 1 miliknya **tidak di-reset** sehingga ia tetap berpeluang meraih Sertifikat Tingkat 1.
  2. **Opsi Loncat Tingkat (*Skip to Next Grade*)**: Atas permintaan orang tua agar selaras dengan kelas sekolah, siswa langsung berpindah ke buku Tingkat 2 (`WHN-16`). Buku `WHN-11` s.d. `WHN-15` ditandai terlewat (*skipped*), `sakamoto_grade` berubah ke **Tingkat 2**, dan siswa **gugur hak memperoleh Sertifikat Tingkat 1**.

### 4.3 Diagram Progresi Kurikulum SD, Buku Bintang & Transisi Tingkat

```mermaid
flowchart TD
    Mulai["Siswa Mulai Belajar pada Tingkat Sakamoto (Grade N)"] --> Reguler["Kerjakan Buku Reguler secara Sekuensial (1 Buku Fokus sampai Tuntas)"]
    Reguler --> TesEHB{"Nilai Tes EHB >= 70?"}

    TesEHB -- "Tidak (< 70)" --> Remedial["Remedial: Ulangi Latihan pada Materi yang Salah Saja (Buku tetap berstatus PROSES)"]
    Remedial --> TesEHB

    TesEHB -- "Ya (>= 70)" --> BukuTuntas["Buku Berstatus TUNTAS"]
    BukuTuntas --> Cek10{"Jumlah Buku Reguler Tuntas >= 10?"}

    Cek10 -- "Belum (< 10 Buku)" --> CekNaikSekolah{"Pergantian Tahun Ajaran Sekolah Formal?"}
    Cek10 -- "Sudah (>= 10 Buku)" --> StarBook["Berhak Mengerjakan Buku Bintang (Star Book)"]

    StarBook --> TuntasGrade{"Target Tingkat N Tuntas?"}
    TuntasGrade -- "Ya, lanjut belajar" --> Akselerasi["Akselerasi / Naik ke Kurikulum Tingkat N+1"]
    TuntasGrade -- "Masih ada buku pengayaan" --> Reguler

    CekNaikSekolah -- "Tidak" --> Reguler
    CekNaikSekolah -- "Ya, buku Grade N belum beres" --> KeputusanOrtu{"Kesepakatan dengan Orang Tua"}
    KeputusanOrtu -- "Pilih Lanjut Buku Lama" --> LanjutLama["Tetap di Sakamoto Grade N (Lanjut buku berikutnya, Kupon Grade N TIDAK hangus)"]
    LanjutLama --> Reguler
    KeputusanOrtu -- "Pilih Loncat mengikuti Kelas Sekolah" --> SkipGrade["Pindah ke Sakamoto Grade N+1 (Sisa buku Grade N di-skip, Tidak dapat Sertifikat Grade N)"]
```

---

## 5. Manajemen Jadwal, Kapasitas Kelas, Presensi Sesi & Reschedule

### 5.1 Jam Operasional, Penamaan Sesi & Aturan Kapasitas Kelas

| Parameter Operasional | Ketentuan & Aturan Bisnis |
| :--- | :--- |
| **Jam Operasional Senin – Jumat** | Pukul **`11:00 – 18:00 WIB`** (sesi terakhir dimulai pukul `17:00 – 18:00 WIB`). |
| **Jam Istirahat Guru (Hari Kerja)** | Pukul **`12:00 – 13:00 WIB`** — tidak ada sesi kelas yang dijadwalkan pada jam ini. |
| **Jam Operasional Sabtu** | Pukul **`09:00 – 14:00 WIB`** (setengah hari; sesi terakhir dimulai pukul `13:00 – 14:00 WIB`). |
| **Hari Minggu & Libur Nasional** | Center tutup (tidak ada sesi reguler). |
| **Durasi & Frekuensi Standar** | **1 jam (60 menit) per sesi**. Paket reguler standar adalah **2 sesi per minggu** (8 sesi per paket bulanan). Siswa paket ganda/intensif dapat mengambil 4 sesi/minggu atau **2 jam berturut-turut** dalam satu kedatangan (dihitung memotong 2 sesi). |
| **Konvensi Penamaan Kelas/Sesi** | Center **tidak** menggunakan nama kelas seperti sekolah formal (2A/2B/Melati). Setiap slot diidentifikasi berdasarkan kombinasi **`[Nama Guru] - [Hari] - [Jam Mulai]`** (contoh: `Ms. Marlinne - Selasa - 15:00`). |
| **Batas Standar Kapasitas (*Soft Cap* + *Admin Override*)** | Standar maksimal **5 siswa per sesi per guru** (termasuk siswa berstatus `Cuti` yang kursinya ditahan). Apabila terisi ≥ 5 siswa, sistem menampilkan peringatan (*warning*) slot penuh, namun **Admin tetap dapat melakukan *override*** penempatan siswa bila diperlukan. |
| **Pengelompokan Ruangan & Jenjang** | Anak TK wajib terpisah di ruang khusus TK dengan guru TK. Untuk SD/SMP, penugasan guru dipisah berdasarkan kelompok jenjang (kelas rendah vs. kelas tinggi) agar suasana belajar tetap kondusif. |
| **Fleksibilitas Perubahan Jadwal Tetap** | Jadwal siswa bersifat berulang mingguan (*recurring*, mis. Selasa & Kamis), namun Admin harus dapat memperbarui pola jadwal berulang siswa untuk minggu-minggu berikutnya bila orang tua mengajukan perubahan hari tetap. |

### 5.2 Dekomposisi Empat Kategori Presensi Sesi (Standar Akuntansi Kuota)
Karena jumlah minggu dalam kalender bulanan tidak selalu tepat 4 minggu dan dinamika izin siswa beragam, setiap pemakaian jatah sesi paket siswa diklasifikasikan secara tegas ke dalam **4 kategori sesi**:

1. **Sesi Bulan Ini (`REGULAR_MONTHLY`)**: Kehadiran normal siswa sesuai jadwal di bulan periode paket berjalan.
2. **Sesi Cicil (`ADVANCE_INSTALLMENT`)**: Kehadiran di mana siswa menggunakan jatah pertemuan **lebih awal / di muka** (contoh: bulan dengan 5 minggu, atau siswa sengaja masuk 3x seminggu sejak bulan-bulan sebelumnya untuk "menabung" pertemuan karena berencana izin liburan panjang di akhir tahun).
3. **Sesi Susulan (`MAKEUP_RESCHEDULE`)**: Kehadiran pengganti (*make-up class*) atas sesi yang tertinggal karena sakit/izin resmi yang telah dikonfirmasi sebelumnya, termasuk *carry-over* sisa sesi sah dari bulan sebelumnya.
4. **Sesi Hangus (`FORFEITED`)**: Kuota sesi yang tetap terpotong/gugur karena siswa **tidak hadir tanpa pemberitahuan kepada Admin sebelumnya**, atau membatalkan sesi melampaui batas toleransi *reschedule*. Sesi hangus dicatat beserta tanggal kejadiannya agar transparan dan mencegah perselisihan kuota di akhir paket (tidak dihitung dua kali terhadap tiga kategori hadir lainnya).

**Rumus Rekonsiliasi Kuota Paket:**
> **Total Kuota Terpakai** = `Bulan Ini + Cicil + Susulan + Hangus`
> **Total Kehadiran Aktual di Kelas** = `Bulan Ini + Cicil + Susulan`

### 5.3 Aturan Bisnis Reschedule & Komunikasi Harian

* **RB-SCH-01 (Batas Kuota Reschedule 2x per Bulan)**: Setiap siswa diberikan toleransi perubahan jadwal (*reschedule*) **maksimal 2 kali per bulan kalender**.
* **RB-SCH-02 (Basis Perhitungan Bulan Kuota Reschedule)**: Kuota 2x *reschedule* dihitung berdasarkan **bulan kalender terjadinya sesi asli yang dibatalkan**, bukan bulan pelaksanaan kelas penggantinya.
* **RB-SCH-03 (Pengecualian Hari Libur Nasional / Libur Resmi Center)**: Sesi reguler siswa yang jatuh tepat pada Hari Libur Nasional atau tanggal libur resmi center berhak di-*reschedule* ke hari lain **tanpa memotong kuota 2x *reschedule* bulanan** (contoh: jika dalam sebulan ada 1 hari libur nasional yang mengenai jadwal anak, total hak *reschedule* anak di bulan tersebut menjadi `1 (libur) + 2 (toleransi pribadi) = 3 kali`).
* **RB-SCH-04 (Mekanisme *Admin-Assisted Reschedule*)**: Pengajuan *reschedule* **wajib melalui Admin cabang** (orang tua mengabari Admin via WhatsApp -> Admin mengecek sisa kuota *reschedule* & ketersediaan kursi `< 5 siswa` pada slot guru -> Admin mencatat jadwal pengganti di sistem). Sistem sengaja **tidak membuka fitur pindah jadwal bebas (*self-service*)** bagi orang tua demi menjaga kestabilan alokasi kapasitas maksimal 5 murid per guru.
* **RB-SCH-05 (Sisa Sesi di Akhir Bulan — *Carry-Over* vs. Hangus)**: Sesi yang belum terpakai di akhir bulan **tidak otomatis hangus** apabila disebabkan oleh izin/sakit resmi yang sudah dikonfirmasi atau libur nasional; sisa sesi tersebut dibawa (*carry-over*) ke bulan berikutnya sebagai hak **Susulan**. Sesi hanya menjadi **Hangus** bila siswa mangkir tanpa konfirmasi.
* **RB-SCH-06 (Validasi *Cek Durasi* Multi-Buku dalam Satu Sesi)**: Apabila dalam 1 sesi kelas berdurasi 1 jam seorang siswa menuntaskan Buku A lalu langsung melanjutkan ke Buku B (sehingga tercatat 2 baris buku pada tanggal yang sama), sistem wajib memvalidasi agar **pemotongan kuota kehadiran tetap dihitung 1 sesi (1 jam)**, kecuali siswa memang terdaftar mengambil sesi *double* 2 jam.
* **RB-SCH-07 (Komunikasi Keterlambatan & Penjemputan Manual)**: Pengingat apabila siswa terlambat hadir `> 15 menit` serta pemberitahuan penjemputan saat kelas usai tetap dijalankan secara manual oleh Admin via WhatsApp pribadi (tidak memerlukan otomasi sistem maupun unggah foto bukti kehadiran siswa).

### 5.4 Diagram Alur Presensi, Reschedule & Akuntansi Kuota Sesi

```mermaid
flowchart TD
    Jadwal["Sesi Terjadwal Siswa Tiba"] --> CekLibur{"Tanggal Libur Nasional / Center?"}

    CekLibur -- "Ya" --> ResLibur["Admin menjadwalkan Sesi Pengganti (TIDAK memotong kuota 2x reschedule)"]
    ResLibur --> SesiSusulan["Saat hadir dicatat sebagai: SUSULAN (atau jadwal geser resmi)"]

    CekLibur -- "Tidak (Hari Aktif)" --> Kehadiran{"Apakah Siswa Hadir?"}

    Kehadiran -- "Hadir sesuai jadwal bulan berjalan" --> CatatReguler["Catat Presensi: BULAN INI (Potong 1 kuota sesi)"]
    Kehadiran -- "Hadir ekstra mendahului periode / tabungan izin" --> CatatCicil["Catat Presensi: CICIL (Potong 1 kuota sesi; wajib lunas paket terkait)"]
    Kehadiran -- "Hadir mengganti izin sebelumnya" --> CatatSusulan["Catat Presensi: SUSULAN (Gunakan saldo carry-over / reschedule)"]

    Kehadiran -- "Tidak Hadir" --> Konfirmasi{"Ada Konfirmasi Izin/Sakit ke Admin Sebelumnya?"}

    Konfirmasi -- "Tidak Ada Kabar (Alpha)" --> Hangus["Catat Status: HANGUS (Kuota sesi terpotong 1, terekam tanggal hangus)"]
    Konfirmasi -- "Ada Konfirmasi" --> CekKuotaRes{"Pemakaian Reschedule Pribadi Bulan Ini < 2?"}

    CekKuotaRes -- "Ya (< 2x)" --> CariSlot["Admin cari slot pengganti pada Guru (Kapasitas < 5 Siswa)"]
    CariSlot --> TambahCounter["Counter Reschedule Bulan Ini +1 & Simpan Jadwal Susulan"]
    TambahCounter --> CatatSusulan

    CekKuotaRes -- "Tidak (Sudah 2x)" --> HangusKuota["Melewati batas toleransi: Sesi berstatus HANGUS (kecuali kebijakan khusus Owner/Admin)"]
```

---

## 6. Evaluasi Hasil Belajar (EHB), Rubrik Penilaian & Siklus Pelaporan Rapor

### 6.1 Aturan Bisnis Evaluasi Hasil Belajar (EHB) & Remedial
* **RB-EVA-01 (Pelaksanaan EHB per Buku)**: Pada jenjang **SD dan SMP**, setiap kali siswa menyelesaikan seluruh halaman latihan pada suatu modul buku, siswa wajib mengerjakan tes tertulis **Evaluasi Hasil Belajar (EHB / *Achievement Test*)** yang berada di bagian akhir buku dengan rentang skor kuantitatif **`0 – 100`**. Lembar fisik EHB wajib diarsipkan di center untuk pelaporan ke Sakamoto Pusat.
* **RB-EVA-02 (Batas Kelulusan KKM = 70 & Aturan Remedial Parsial)**:
  * **Skor EHB `≥ 70`**: Siswa dinyatakan **Lulus (`TUNTAS`)** pada buku tersebut dan berhak naik ke modul buku berikutnya.
  * **Skor EHB `< 70`**: Siswa dinyatakan **Belum Tuntas (*Remedial*)**. Siswa **tidak mengulang satu buku utuh dari halaman pertama**, melainkan hanya mengulang latihan pada submateri/jenis soal yang belum dikuasai hingga ketelitian dan pemahamannya tercapai. Tidak ada batas kaku jumlah remedial (dapat 2–3 kali percobaan); skor akhir yang mencapai `≥ 70` itulah yang disahkan sebagai nilai kelulusan buku.
* **RB-EVA-03 (Larangan Menampilkan Skor Remedial di Rapor)**: Skor percobaan EHB di bawah `70` hanya dicatat sebagai histori internal guru dan **dilarang ditampilkan pada rapor orang tua**. Selama belum mencapai `70`, buku tersebut tetap ditampilkan berstatus **`PROSES` (*In Progress*)**.
* **RB-EVA-04 (Evaluasi Jenjang TK Tanpa EHB Angka)**: Siswa jenjang TK tidak menempuh ujian tertulis EHB berskor angka; evaluasi ketuntasan modul TK menggunakan penilaian kualitatif / predikat penguasaan guru.
* **RB-EVA-05 (Konfigurasi Visibilitas Skor Angka EHB vs. Predikat)**: Mengingat pedoman Sakamoto Pusat sejatinya membatasi pembagian nilai angka mentah EHB ke orang tua sementara orang tua di cabang TKI menginginkan transparansi angka seperti nilai sekolah, sistem menyediakan **pengaturan per cabang (`show_ehb_numeric_score`)**:
  * **Mode Angka Aktif (Default TKI)**: Menampilkan angka EHB lulus secara eksplisit (misal `Nilai EHB: 80`).
  * **Mode Predikat Saja (Default KBP)**: Menyembunyikan angka mentah di rapor orang tua dan otomatis mengonversinya menjadi predikat penguasaan resmi:
    * Skor **`90 – 100`** → **`Excellent`** (setara ⭐⭐⭐⭐⭐)
    * Skor **`70 – 89`** → **`Very Good`** (setara ⭐⭐⭐⭐)

### 6.2 Evolusi & Alur Kerja Penginputan: *Daily Session Log* Menuju Rapor Bulanan Otomatis

> [!IMPORTANT]
> **Klarifikasi Konsensus Wawancara 1 vs. Wawancara 2:**
> Pada wawancara pertama (6 Oktober 2026), klien menolak ide *mengirim laporan harian ke orang tua* karena guru mengajar maraton pukul 11:00–18:00 dan berisiko mengalami kelelahan (*burnout*). Namun pada wawancara kedua (29 Oktober 2026), demonstrasi sistem kerja aktual TKI membuktikan bahwa **pencatatan log harian internal super ringkas (< 1 menit per sesi)** justru menjadi kunci penyelamat waktu guru agar tidak perlu mengetik ulang materi puluhan siswa di akhir bulan.

Alur kerja baku yang disepakati untuk perangkat lunak adalah:
1. **Input Log Sesi Harian oleh Guru (Internal, akhir sesi 1 jam)**:
   * Guru memilih **Siswa** yang hadir → sistem otomatis memuat Tingkat & Bahasa buku anak.
   * Guru memilih **Kode Buku** dari *dropdown* yang sudah terfilter sesuai tingkat anak (ditambah opsi buku *Review* / lintas tingkat untuk akselerasi atau SMP).
   * Guru mengisi **Rentang Halaman** yang dikerjakan pada sesi tersebut (misal hal. `10–12`) → sistem **otomatis menarik teks judul Submateri** dari tabel master Daftar Isi Buku.
   * Guru memilih **Status Buku** (`Proses` atau `Tuntas`). Jika dipilih **`Tuntas`**, sistem otomatis mengubah status EHB menjadi **`Dikerjakan`** dan **mewajibkan pengisian kolom Nilai EHB**.
   * Guru mencentang perolehan poin harian (seragam & jumlah lembar latihan benar).
2. **Agregasi Otomatis Rapor Bulanan (Akhir Bulan)**:
   * Sistem menarik seluruh buku yang dipelajari, daftar submateri bab, status ketuntasan (`X Buku Tuntas | Y Buku Berjalan` — **tanpa menggunakan penulisan pecahan `1/2` yang membingungkan orang tua**), nilai EHB yang lulus, serta progres sertifikat secara otomatis dari log harian (termasuk materi dari sesi *Cicil* dan *Susulan* yang masuk dalam jatah periode laporan bulan tersebut).
   * Guru Pembimbing Utama tinggal memilih predikat **Aspek Belajar**, meninjau/menyunting **Catatan Perkembangan**, **Target Bulan Depan**, dan **Pesan untuk Orang Tua** (dapat dibantu fitur *AI Narrative Drafter* yang merangkum catatan-catatan modul bulan berjalan), lalu menekan **Publish**.

### 6.3 Standar Komponen Rapor Bulanan Terpadu (Acuan *Golden Reference* 3 Halaman)
Format Rapor Bulanan diseragamkan antara TKI dan KBP mengacu pada struktur **Monthly Report 3 Halaman A4** (mendukung template dwibahasa **Bahasa Indonesia** dan **English** sesuai profil siswa):

1. **Halaman 1 — Sampul Motivasi (*Super Learner Cover*)**: Identitas cabang (`SAKAMOTO | TKI BANDUNG` atau `KBP`), periode bulan & tahun, ilustrasi edukatif Sakamoto, lencana nama lengkap siswa, tingkat & versi bahasa.
2. **Halaman 2 — Profil Akademik, Capaian Buku & Rubrik Aspek Belajar**:
   * Ringkasan modul bulan berjalan (jumlah buku tuntas dan jumlah buku sedang berproses).
   * Kartu rincian setiap buku: Kode & Judul Buku, Badge `TUNTAS` (beserta Nilai EHB atau Predikat Penguasaan) atau `PROSES` (beserta daftar butir Submateri dari daftar isi yang telah dipelajari bulan ini).
   * **Rubrik 5 Aspek Taksonomi Belajar Standar** (disertai metrik global opsional *Learning Pace* & *Overall Achievement*):
     1. **Pengetahuan** (*Knowledge*)
     2. **Pemahaman** (*Comprehension*)
     3. **Penerapan** (*Application*)
     4. **Analisis** (*Analysis*)
     5. **Ketelitian** (*Carefulness / Accuracy*)
   * **Skala 5 Predikat Teks Resmi Sakamoto** (menggantikan simbol bintang di rapor agar tidak memicu komplain perbandingan subjektif orang tua):
     * `Excellent` — *Sangat menguasai materi, konsisten dan mandiri.*
     * `Very Good` — *Sangat baik, hanya sesekali perlu arahan.*
     * `Good` — *Sesuai harapan, dengan sedikit bimbingan.*
     * `Fair` — *Mulai berkembang, masih perlu latihan rutin.* *(Catatan: Cabang KBP dapat mengonfigurasi agar guru cukup menggunakan 3 predikat positif teratas sesuai budaya penilaian KBP).*
     * `Need Improvement` — *Perlu pendampingan dan latihan terarah.*
3. **Halaman 3 — Evaluasi Kualitatif Guru, Progres Sertifikat & Pengesahan**:
   * **Catatan Perkembangan Bulan Ini**: Narasi evaluasi penguasaan konsep dan kemandirian belajar anak.
   * **Target Bulan Depan**: Daftar butir terstruktur (*numbered list*, misal 3 target konkret yang akan dikejar bulan berikutnya).
   * **Pesan untuk Orang Tua**: Kalimat apresiasi dan sinergi pendampingan di rumah.
   * **Keterangan Predikat**: Legenda arti setiap predikat secara transparan.
   * **Widget Progres Sertifikat Tingkat** (khusus jenjang bersertifikat): Menampilkan tingkat aktif, progres Buku Reguler (`x/10`), Buku Bintang (`y/1`), dan progres masa belajar/kupon (`z/8 bulan` atau sisa kupon).
   * **Pengesahan**: Nama/tanda tangan **Guru Pembimbing Utama** (serta opsi tanda tangan Center Director dan QR Code verifikasi tautan portal).

> [!NOTE]
> **Pemisahan Konten Akademik vs. Non-Akademik (Keputusan 29 Oktober 2026):**
> Saldo poin hadiah gamifikasi serta rincian log tanggal presensi (*Cicil, Susulan, Hangus*) dipisahkan dari cetakan PDF Rapor Akademik resmi dan ditampilkan secara *real-time* pada **Dasbor Portal Web Orang Tua**. Distribusi rapor ke orang tua pada tahap awal menggunakan **tautan web aman + tombol WhatsApp *Click-to-Chat* (`wa.me`)** dari dasbor Admin/Guru tanpa ketergantungan biaya berlangganan WhatsApp Gateway API pihak ketiga.

### 6.4 Diagram Siklus Hidup Pelaporan Belajar (Harian ke Bulanan)

```mermaid
sequenceDiagram
    actor Guru as Guru Utama / Backup
    participant App as Sistem Web Sakamoto
    participant DB as Basis Data (Master & Log)
    actor Admin as Admin Cabang
    actor Ortu as Orang Tua Siswa

    loop Setiap Akhir Sesi Belajar (1 Jam)
        Guru->>App: Pilih Siswa, Buku & Input Rentang Halaman
        App->>DB: Ambil Submateri otomatis dari Master Daftar Isi & Cek Durasi Sesi
        alt Buku Selesai pada Sesi Ini
            Guru->>App: Ubah Status Buku = Tuntas & Input Skor EHB
            alt Skor EHB >= 70 (Lulus KKM)
                App->>DB: Simpan Status Buku = TUNTAS & Rekam Skor EHB
            else Skor EHB < 70 (Remedial)
                App->>DB: Simpan Histori Remedial Internal (Status tetap PROSES, skor disembunyikan dari rapor)
            end
        else Buku Masih Berlanjut
            App->>DB: Simpan Log Halaman, Submateri & Poin Harian
        end
    end

    Note over Guru,DB: Akhir Bulan Kalender (Penyusunan Rapor Bulanan oleh Guru Utama)
    Guru->>App: Buka Draf Rapor Bulanan Siswa Binaan
    App->>DB: Agregasi otomatis Buku Tuntas/Proses, Submateri, EHB & Progres Sertifikat
    opt Gunakan Bantuan AI
        Guru->>App: Generate Draf Narasi dari Catatan Sesi Bulan Ini
    end
    Guru->>App: Isi Predikat 5 Aspek Belajar, Target Bulan Depan, Pesan Ortu & Klik PUBLISH
    App->>DB: Terbitkan Rapor Bulanan & Render Dokumen PDF A4 (ID/EN)
    Admin->>Ortu: Kirim Tautan Rapor via Tombol WhatsApp Click-to-Chat
    Ortu->>App: Buka Portal Orang Tua (Lihat Rapor PDF, Detail Presensi Sesi & Saldo Poin)
```

---

## 7. Administrasi Biaya Kursus, Paket Belajar, Penagihan & Kebijakan Cuti

### 7.1 Struktur Tarif Kursus, Paket & Komponen Biaya

Berdasarkan hasil wawancara dan verifikasi terhadap berkas [invoice.tsv](/files/excel-admin-samples/invoice.tsv), [pembayaran-biaya-kursus-2026.tsv](/files/excel-admin-samples/pembayaran-biaya-kursus-2026.tsv), [pelunasan.tsv](/files/excel-admin-samples/pelunasan.tsv), dan [get-student.tsv](/files/excel-admin-samples/get-student.tsv):

1. **Tarif Dasar Kursus Reguler per Paket (1 Paket = 8 Sesi Pertemuan)**:

| Jenjang Siswa | Versi Bahasa Buku | Tarif Dasar Reguler / Paket | Keterangan |
| :--- | :--- | :---: | :--- |
| **TK & SD (Grade 1–6)** | Bahasa Indonesia / Bilingual (TK) | **Rp 650.000** | Sudah termasuk seluruh modul buku cetak |
| **TK & SD (Grade 1–6)** | English Version | **Rp 750.000** | Sudah termasuk seluruh modul buku cetak |
| **SMP (Grade 7–9)** | Bahasa Indonesia | **Rp 750.000** | Sudah termasuk seluruh modul buku cetak |
| **SMP (Grade 7–9)** | English Version | **Rp 850.000** | Sudah termasuk seluruh modul buku cetak |

2. **Tipe Kelas Promo *Happy Hour***: Kelas sore khusus pukul **`17:00 – 18:00 WIB`** memiliki tarif promo lebih rendah dari kelas Reguler.
3. **Biaya Pendaftaran Siswa Baru**: Tercatat sebagai komponen `Registrasi` tersendiri saat masuk (mis. Rp 250.000 atau Rp 500.000, atau Rp 0 pada program promo pendaftaran).
4. **Kebijakan Biaya Buku (*All-In Policy*)**: Seluruh modul buku cetak **tidak dipungut biaya tambahan** berapa pun jumlah buku yang diselesaikan anak dalam satu bulan. **Pengecualian tunggal**: Siswa dikenakan biaya pergantian buku apabila berpindah versi bahasa pengantar di tengah jalan (misal beralih dari versi Bahasa Indonesia ke English).
5. **Paket Multi-Bulan, Paket Ganda (*Top-Up*) & Diskon/Insentif**:
   * Orang tua dapat membayar per **1 paket (bulanan)**, maupun paket hemat **3 bulan, 6 bulan, atau 12 bulan (1 tahun)** dengan potongan diskon paket (contoh aktual pada `invoice.tsv`: paket 3 bulan Reguler ID senilai Rp 1.950.000 mendapat diskon Rp 100.000 menjadi Rp 1.850.000).
   * **Pembelian Multi-Paket di Bulan yang Sama**: Apabila siswa belajar sangat intensif (misal mengambil 2 jam per kedatangan sehingga kuota 8 sesi habis dalam 2 minggu), orang tua dapat melakukan *top-up* membeli **paket kedua di bulan kalender yang sama**. Sistem wajib mengizinkan pencatatan `> 1 paket` dalam satu periode bulan.
   * **Program Potongan Referral & Aktivitas Marketing (`get-student.tsv`)**: Terdapat insentif potongan/komisi berupa *Get Student* (referral murid baru senilai Rp 200.000), *Juara* (Rp 100.000), serta partisipasi *Testimoni Instagram / Google Maps / Chat / Story* (Rp 50.000).

### 7.2 Aturan Penagihan (Invoice), Metode Pembayaran & Batas Jatuh Tempo
* **RB-FIN-01 (Metode Pembayaran Resmi)**: Pembayaran diterima melalui Transfer Bank ke rekening resmi cabang (contoh TKI: BCA `5151386688` a.n. `CV Kreatif Tangkas Logika`), QRIS, Kartu Debit, atau Kartu Kredit via mesin EDC (pengajuan cicilan dilakukan pemegang kartu ke bank penerbit dengan biaya admin sesuai ketentuan bank). Orang tua wajib mengirimkan bukti transfer dengan mencantumkan `Nama Anak + Bulan Pembayaran`.
* **RB-FIN-02 (Batas Jatuh Tempo Tanggal 10 Pukul 12:00 WIB)**: Pembayaran perpanjangan paket berikutnya wajib dilunasi paling lambat **tanggal 10 pukul 12:00 WIB** pada bulan berjalan.
* **RB-FIN-03 (Penonaktifan Otomatis & Wajib Registrasi Ulang)**: Apabila melewati batas waktu tanggal 10 pukul 12:00 WIB belum dilakukan pelunasan (dan tidak mengajukan cuti resmi), status siswa otomatis berubah menjadi **Tidak Aktif (*Nonaktif*)** dan siswa wajib melakukan **registrasi ulang** jika ingin kembali aktif belajar.
* **RB-FIN-04 (Kewajiban Pelunasan atas Sesi Cicil)**: Apabila siswa sudah terlanjur berjalan atau mencicil pertemuan dari jatah periode paket berikutnya, maka orang tua **wajib melunasi** tagihan periode tersebut secara penuh.

### 7.3 Aturan Bisnis Cuti Siswa (*Leave of Absence*)
* **RB-LVE-01 (Durasi & Pengajuan Cuti)**: Cuti berlaku untuk libur penuh **1 bulan kalender** dan harus diajukan sebelum batas jatuh tempo tanggal 10 agar tagihan kursus reguler bulan tersebut dikonversi menjadi tagihan cuti.
* **RB-LVE-02 (Biaya Pemeliharaan Cuti Rp 100.000/Bulan)**: Siswa yang mengambil cuti wajib membayar biaya administrasi sebesar **Rp 100.000 per bulan** guna mempertahankan keaktifan nomor induk siswa di Sakamoto Pusat.
* **RB-LVE-03 (Penahanan Kursi Guru / *Reserved Seat*)**: Selama siswa berstatus `Cuti`, **kursi/slot jadwal regulernya bersama Guru Pembimbing Utama TETAP DISIMPAN (*Reserved*)** dan tidak boleh dialihkan secara permanen kepada siswa baru (slot tersebut tetap dihitung sebagai 1 kursi terisi dari kapasitas maksimal 5 siswa).
* **RB-LVE-04 (Kuota Maksimal Cuti & Larangan Cuti Beruntun)**: Siswa hanya diperbolehkan mengambil cuti **maksimal 2 kali dalam 1 tahun kalender**, dan **DILARANG mengambil cuti 2 bulan berturut-turut** (maksimal 1 bulan per periode pengajuan cuti).
* **RB-LVE-05 (Dampak Cuti terhadap Rapor & Kupon)**: Bulan berstatus `Cuti` tidak memiliki sesi pembelajaran, tidak menerbitkan rapor bulanan, dan pembayaran biaya cuti Rp 100.000 **tidak menghasilkan kupon sertifikat (`0 kupon`)**.

### 7.4 Diagram Siklus Hidup Status Keanggotaan Siswa & Penagihan

```mermaid
stateDiagram-v2
    state "Calon Siswa (Pendaftaran & UPT)" as Prospect
    state "AKTIF (Slot Guru Terkunci, Belajar Berjalan)" as Active
    state "CUTI / ON LEAVE (Bayar Rp 100rb, Kursi Guru Tetap Ditahan, 0 Kupon)" as OnLeave
    state "TIDAK AKTIF / NONAKTIF (Kursi Dilepas)" as Inactive

    [*] --> Prospect
    Prospect --> Active : Pelunasan Registrasi dan Paket Awal

    Active --> Active : Perpanjangan Paket Lunas maks. Tgl 10 pkl 12.00 WIB (atau Top-up Paket Ganda)
    Active --> OnLeave : Ajukan Cuti sebelum Tgl 10 + Bayar Rp 100.000 (Maks 2x per thn, tidak beruntun)
    OnLeave --> Active : Bulan berikutnya kembali bayar Paket Normal (Tidak boleh lanjut cuti beruntun)

    Active --> Inactive : Lewat Tgl 10 pkl 12.00 WIB belum lunas / Mengundurkan diri / Mutasi usai paket habis
    Inactive --> Active : Registrasi Ulang + Plotting Ulang Slot Guru yang Tersedia
```

---

## 8. Sistem Kupon & Sertifikasi Tingkat Resmi Sakamoto Pusat

### 8.1 Ketentuan Umum & Syarat Kelulusan Sertifikat
Sertifikat kelulusan tingkat diterbitkan resmi oleh **Sakamoto Indonesia (Pusat)** sebanyak **1 kali setiap tahun** mengikuti siklus tahun ajaran sertifikasi **1 Juli s.d. 30 Juni tahun berikutnya (12 bulan)**.
* **Cakupan Jenjang**: Berlaku penuh untuk jenjang **SD (Grade 1–6)** (serta pencatatan masa belajar TK pada administrasi center), sedangkan **jenjang SMP tidak memiliki program sertifikasi tingkat resmi dari Sakamoto Pusat**.
* **Tiga Syarat Mutlak Sertifikasi Tingkat SD (Logika `AND`)**:
  1. Mengumpulkan **minimal `8 Kupon`** pembayaran paket kursus pada tingkat (*grade*) tersebut; **DAN**
  2. Menuntaskan **minimal `10 Buku Reguler`** pada tingkat tersebut (lulus EHB `≥ 70`); **DAN**
  3. Menuntaskan **minimal `1 Buku Bintang` (*Star Book*)** pada tingkat tersebut (sehingga total minimal **11 buku tuntas**).

> [!WARNING]
> **Implikasi Aturan Kumulatif:**
> Siswa berbakat yang mampu menuntaskan 12 buku hanya dalam waktu 4 bulan (4 paket = 4 kupon) **tetap belum berhak** mendapatkan sertifikat tingkat sebelum memenuhi syarat minimal **8 kupon**. Sebaliknya, siswa yang baru mendaftar di tengah tahun ajaran (misal bulan Oktober atau Januari) tetap **bisa meraih sertifikat di bulan Juni** apabila ia mengambil paket ganda (*double package*) sehingga mencapai `≥ 8 kupon` sekaligus menuntaskan `≥ 10 buku reguler + 1 buku bintang` sebelum akhir Juni.

### 8.2 Aturan Pencatatan & Reset Kupon Tahunan

* **RB-CERT-01 (1 Paket Lunas = 1 Kupon, Independen dari Presensi)**: Kupon terkait langsung dengan **kuantitas paket kursus yang telah berstatus Lunas (*Paid*)**, bukan dihitung dari jumlah kehadiran sesi.
  * Membayar lunas 1 paket bulanan = `+1 kupon`.
  * Membayar lunas 2 paket dalam 1 bulan yang sama = `+2 kupon`.
  * Membayar lunas paket tahunan (12 paket) di muka = langsung tercatat `+12 kupon` sah.
  * Membayar biaya cuti Rp 100.000 = `0 kupon`.
* **RB-CERT-02 (Aturan Reset Kupon per 1 Juli & Pengecualian Lanjut Buku Lama)**:
  * Secara standar, perhitungan kupon berlaku **per tingkat (*per grade*)** dan **di-reset kembali ke `0` setiap tanggal 1 Juli** ketika siswa berpindah ke tingkat kurikulum Sakamoto yang baru.
  * **Pengecualian Penting (*Carry-Forward Grade Lama*)**: Apabila pada saat pergantian siklus 1 Juli siswa **belum menyelesaikan buku tingkat sebelumnya** (misal masih menyisakan 5 buku di Tingkat 3) dan orang tua memilih untuk **tetap melanjutkan buku Tingkat 3 hingga selesai**, maka tingkat kurikulum Sakamoto anak tidak berubah (tetap Tingkat 3) dan **akumulasi kupon Tingkat 3 yang sudah terkumpul TIDAK HANGUS** (terus berlanjut ke tahun ajaran berikutnya sampai target buku Tingkat 3 tuntas).
* **RB-CERT-03 (Verifikasi Akhir oleh Admin)**: Sistem menghitung keterpenuhan syarat secara otomatis, namun status pengajuan akhir ke Sakamoto Pusat tetap melalui tahapan **verifikasi Admin cabang**. Predikat mutu yang tercetak pada sertifikat dipengaruhi oleh kualitas capaian buku siswa (termasuk ketuntasan Buku Bintang).

### 8.3 Diagram Logika Evaluasi Kupon, Siklus 1 Juli & Kelayakan Sertifikat

```mermaid
flowchart TD
    Transaksi["Transaksi Pembayaran Siswa Lunas (PAID)"] --> JenisBayar{"Jenis Pembayaran?"}

    JenisBayar -- "Biaya Cuti (Rp 100.000)" --> NolKupon["Tambahan Kupon = 0"]
    JenisBayar -- "Paket Kursus (1, 2, 3, 6, atau 12 Paket)" --> TambahKupon["Tambahkan Kupon ke Ledger Tingkat Aktif sejumlah Kuantitas Paket"]

    TambahKupon --> EvaluasiSyarat{"Evaluasi 3 Syarat Tingkat Aktif: Kupon >= 8 DAN Buku Reguler >= 10 DAN Buku Bintang >= 1?"}

    EvaluasiSyarat -- "Ketiga Syarat Terpenuhi" --> SiapVerif["Status Sertifikat: SIAP VERIFIKASI ADMIN -> Diajukan ke Sakamoto Pusat"]
    EvaluasiSyarat -- "Belum Lengkap" --> CekJuli{"Tiba Pergantian Siklus 1 Juli?"}

    CekJuli -- "Belum 1 Juli" --> DalamProses["Status Sertifikat: DALAM PROSES (Tampilkan sisa kekurangan di Rapor/Portal)"]
    CekJuli -- "Tiba 1 Juli (Belum Lulus)" --> PilihanGrade{"Keputusan Kurikulum Siswa di Tahun Baru?"}

    PilihanGrade -- "Tetap Melanjutkan Sisa Buku Tingkat Lama" --> Pertahankan["Kupon Tingkat Lama TIDAK HANGUS (Akumulasi berlanjut sampai tingkat lama tuntas)"]
    PilihanGrade -- "Naik / Loncat ke Tingkat Kurikulum Baru" --> ResetKupon["Kupon Tingkat Baru dimulai dari 0 (Hak Sertifikat tingkat lama gugur)"]
```

---

## 9. Sistem Gamifikasi & Buku Besar Poin Hadiah (*Reward Points Ledger*)

### 9.1 Mekanisme Perolehan & Pengurangan Poin
Sakamoto Center menerapkan sistem dompet poin hadiah (*Reward Points*) untuk memotivasi kedisiplinan siswa di setiap sesi pertemuan:

| Jenis Mutasi Poin | Besaran Poin | Pemicu / Aturan Bisnis | Pencatat di Sistem |
| :--- | :---: | :--- | :--- |
| **Kredit — Seragam Resmi** | **`+3 poin`** | Siswa hadir mengikuti sesi mengenakan kaos/seragam resmi Sakamoto. | Guru (saat input log sesi harian) |
| **Kredit — Lembar Latihan** | **`+1 poin` / lembar** | Setiap 1 lembar latihan modul yang berhasil diselesaikan dengan benar pada sesi tersebut. | Guru (saat input log sesi harian) |
| **Debet — Penukaran Hadiah** | **`-X poin`** | Siswa menukarkan saldo poinnya dengan hadiah fisik yang tersedia di center. | Admin atau Guru |
| **Debet — Penalti Disiplin** | **`-Y poin`** | Pemotongan poin atas pelanggaran tata tertib kelas (kebijakan aktif di KBP, contoh: tidak sopan dikurangi `-100 poin`). | Guru atau Admin |

### 9.2 Aturan Tata Kelola Buku Besar Poin
* **RB-GAM-01 (Akumulasi Saldo Berjalan / *Running Balance*)**: Saldo poin siswa tidak hangus di akhir bulan, melainkan terus terakumulasi sepanjang masa aktif belajar hingga ditukarkan hadiah.
* **RB-GAM-02 (Pemisahan Modul Gamifikasi dari Rapor PDF Akademik)**: Mengikuti kesepakatan wawancara 29 Oktober 2026, pencatatan dan saldo poin ditempatkan pada **modul/menu *Checkpoint / Reward Ledger* tersendiri**, terpisah dari dokumen PDF Rapor Akademik resmi agar fokus evaluasi akademik orang tua tidak terdistraksi.
* **RB-GAM-03 (Harmonisasi Hak Mutasi Admin & Guru)**: Karena di TKI penukaran hadiah biasa dicatat oleh Admin sementara di KBP seluruh mutasi poin (termasuk penukaran dan penalti disiplin) dikelola langsung oleh Guru, maka pada menu *Reward Ledger* **baik peran Admin maupun Guru diberikan otorisasi untuk menginput transaksi pengurangan/koreksi poin**, dilengkapi pencatatan wajib alasan transaksi dan identitas penginput (*audit trail*).

```mermaid
flowchart LR
    Sesi["Log Sesi Harian Guru"] -- "Pakai Seragam (+3) & Lembar Benar (+1/lbr)" --> Ledger[("Buku Besar Poin Siswa (Running Balance)")]
    Tukar["Penukaran Hadiah Fisik (Input oleh Admin / Guru)"] -- "Debet Poin (-X)" --> Ledger
    Penalti["Penalti Disiplin Kelas (Input oleh Guru / Admin)"] -- "Debet Poin (-Y)" --> Ledger
    Ledger --> DasborStaf["Menu Checkpoint Staf (Riwayat Mutasi & Audit)"]
    Ledger --> PortalOrtu["Dasbor Portal Orang Tua (Info Poin Bulan Ini & Saldo Tersedia)"]
```

---

## 10. Komparasi Operasional Cabang (TKI vs. KBP) & Kesepakatan Harmonisasi

Salah satu sasaran terpenting pengembangan perangkat lunak ini adalah **menyatukan perbedaan praktik operasional antara cabang JMC Kopo TKI dan cabang KBP** ke dalam satu platform standar tanpa menghilangkan fleksibilitas kebijakan lokal cabang:

| Dimensi Operasional | Praktik Awal JMC Kopo TKI | Praktik Awal KBP | Standar Terpadu pada Perangkat Lunak |
| :--- | :--- | :--- | :--- |
| **Pencatatan Harian Guru** | Menggunakan Google Sheets + Apps Script per guru (sejak Okt 2026); menarik submateri daftar isi otomatis. | Tidak ada log harian tertulis bila belajar normal; hanya chat WA jika ada kendala. | **Diseragamkan**: Seluruh guru (TKI & KBP) mengisi form cepat *Daily Session Progress Log* (`< 1 menit` di akhir sesi) sebagai sumber agregasi rapor otomatis. |
| **Format Rapor Bulanan** | PDF 3 halaman berwarna (Cover + Profil/Buku/5 Aspek + Catatan/Target/Sertifikat). | PDF 1 halaman ringkas (*Performance Summary*, *Module Mastery*, *Teacher's Notes*). | **Diseragamkan ke struktur 3 Halaman TKI terbaru** ditambah ringkasan *Learning Pace* / *Overall Achievement* khas KBP. |
| **Simbol Penilaian Aspek** | 5 Predikat teks resmi (`Excellent`, `Very Good`, `Good`, `Fair`, `Need Improvement`) untuk menghindari komplain bintang stagnan. | Skala 3–5 Bintang saja (⭐⭐⭐ s.d. ⭐⭐⭐⭐⭐; tanpa bintang 1 & 2 demi menjaga mental siswa). | **Diseragamkan memakai Predikat Teks Resmi Sakamoto** pada **5 Aspek Belajar** (KBP tetap dapat memilih menggunakan 3 predikat positif teratas sesuai kebijakan pedagogisnya). |
| **Visibilitas Skor Angka EHB** | Ditampilkan dalam angka eksplisit (`0–100`, mis. `Nilai: 80`) atas permintaan orang tua TKI. | Disembunyikan mengikuti arahan Sakamoto Pusat; ditampilkan sebagai bintang/predikat penguasaan. | **Konfigurasi *Toggle* per Cabang (`show_ehb_numeric_score`)**: Guru tetap menginput angka EHB internal; rapor menampilkan angka (TKI) atau konversi otomatis `70–89 = Very Good`, `90–100 = Excellent` (KBP). |
| **Penulisan Ringkasan Buku** | Sempat tertulis rasio pecahan `1/2` dari buku yang dipelajari. | Mencantumkan angka bulat jumlah modul selesai (`Modules Completed: 1`). | **Diseragamkan ke teks eksplisit tidak ambigu**: `X Buku Tuntas | Y Buku Berjalan`. |
| **Bahasa Pengantar Rapor** | Dominan Bahasa Indonesia (tersedia siswa versi English). | Dominan versi English (juga melayani versi Indonesia). | **Template Rapor Dwibahasa Otomatis (`ID` / `EN`)** mengikuti atribut bahasa profil masing-masing siswa. |
| **Pengelolaan Poin Hadiah** | Kredit harian oleh Guru; debet tukar hadiah oleh Admin di sheet *Checkpoint*; poin sempat tampil di rapor PDF. | Kredit, debet tukar hadiah, dan penalti disiplin (`-100` tidak sopan) dikelola oleh Guru. | **Dipisahkan ke modul *Reward Ledger* tersendiri** (di luar PDF rapor akademik); baik Admin maupun Guru berwenang mencatat mutasi dengan jejak audit. |

---

## 11. Invarian Sistem, Tahapan Implementasi & Referensi Dokumen ERD

### 11.1 Referensi Dokumen ERD & Skema Basis Data PostgreSQL
Pemodelan basis data lengkap beserta diagram hubungan entitas (*Entity-Relationship Diagram*), daftar *fields* setiap tabel, tipe `ENUM`, indeks, serta kebijakan isolasi cabang untuk **PostgreSQL** telah dipisahkan ke dalam dokumen tersendiri:

* **[ERD-Detail-Sistem-Sakamoto.md](/architecture/erd-database/)** — memuat **31 tabel** yang terorganisasi ke dalam 7 domain:
  1. **Domain 1 (Organisasi & RBAC)**: `branches`, `rooms`, `users` (menyatukan `OWNER`, `BRANCH_ADMIN`, `TEACHER`, dan akun login `PARENT` sejak Fase 1 / MVP 1).
  2. **Domain 2 (Wali, Siswa, UPT & Mutasi)**: `parents` (profil keluarga), `parent_members` (multi-login akun `users` Ibu/Ayah/Wali via *Eager User Creation* dengan `email_verified = TRUE` saat email diisi Admin), `students`, `student_branch_transfers`.
  3. **Domain 3 (Master Kurikulum & Daftar Isi)**: `curriculum_grades`, `books`, `book_topics`.
  4. **Domain 4 (Penjadwalan, Libur, Reschedule & Presensi)**: `teacher_schedule_slots`, `student_recurring_schedules` (lengkap dengan *override* kapasitas Admin), `center_holidays`, `reschedule_requests`, `class_sessions`.
  5. **Domain 5 (Progres Buku, EHB & Rapor Bulanan)**: `student_book_enrollments`, `session_book_progress`, `session_book_progress_topics`, `ehb_attempts`, `monthly_reports`, `monthly_report_book_items`, `assessment_aspects`, `monthly_report_aspect_ratings`, `monthly_report_targets`.
  6. **Domain 6 (Paket, Invoice, Pelunasan, Cuti & Sertifikasi)**: `invoices`, `invoice_payments`, `enrollment_packages`, `student_leave_records`, `student_coupon_ledger`, `grade_certificate_milestones`.
  7. **Domain 7 (Gamifikasi Poin Hadiah)**: `reward_catalog_items`, `reward_points_ledger`.

### 11.2 Daftar Invarian & Validasi Kritis Perangkat Lunak (*Business Invariants*)
Sebagai pegangan langsung bagi tim *engineering* dan *Quality Assurance*, sistem perangkat lunak **wajib menegakkan aturan validasi** berikut di tingkat logika domain/basis data:

1. **Isolasi Multi-Cabang**: Seluruh kueri pengguna ber-peran `BRANCH_ADMIN` dan `TEACHER` wajib terkunci pada `branch_id` cabangnya; hanya `OWNER` yang dapat mengakses lintas `branch_id`.
2. **Kapasitas Slot Guru (`DEFAULT_SOFT_CAP = 5` + *Admin Override*)**: Perhitungan okupansi slot `(teacher_id, day_of_week, start_time)` menjumlahkan siswa berstatus `AKTIF` **ditambah** siswa berstatus `CUTI` (*Reserved Seat*). Batas 5 siswa bersifat *soft cap*: apabila penempatan jadwal rutin maupun *reschedule* melampaui 5 siswa, sistem menampilkan **peringatan (*warning*)** kepada Admin dan mengizinkan penyimpanan melalui konfirmasi *override* beserta pencatatan jejak audit.
3. **Validasi Jam Operasional**: Slot reguler hanya valid pada Senin–Jumat (`11:00–12:00` dan `13:00–18:00`, dengan `12:00–13:00` diblokir untuk istirahat) serta Sabtu (`09:00–14:00`); kelas bertipe `Happy Hour` hanya boleh dijadwalkan pada slot `17:00–18:00`.
4. **Deduplikasi Durasi Sesi (*Cek Durasi*)**: Banyak baris progres buku (`SESSION_BOOK_PROGRESS`) pada siswa dan jam sesi yang sama hanya boleh memotong **1 kredit sesi pertemuan** (kecuali sesi *double* 2 jam).
5. **Aturan KKM EHB (`PASSING_SCORE = 70`)**: Buku jenjang SD/SMP hanya dapat berstatus `TUNTAS` jika memiliki catatan nilai EHB `≥ 70`. Setiap percobaan nilai `< 70` disimpan di histori internal dan **tidak boleh diekspos** pada *payload* maupun cetakan PDF rapor orang tua.
6. **Prasyarat Buku Bintang**: Sistem memberi peringatan/validasi bahwa pemilihan buku bertanda `is_star_book = true` mensyaratkan siswa telah memiliki `≥ 10` buku reguler berstatus `TUNTAS` pada tingkat yang sama.
7. **Kuota Reschedule (`MAX_RESCHEDULE = 2`)**: Maksimal 2 *reschedule* per siswa per bulan asal sesi yang dibatalkan; *reschedule* untuk sesi yang bertepatan dengan tanggal pada tabel `CENTER_HOLIDAY` wajib bernilai bebas kuota (`is_holiday_exempt = true`).
8. **Aturan Cuti (`MAX_LEAVE = 2`, Non-Konsekutif)**: Tolak pengajuan cuti apabila total cuti siswa di tahun berjalan sudah mencapai `2`, **atau** apabila status siswa pada bulan tepat sebelumnya adalah `CUTI`.
9. **Jatuh Tempo Pembayaran**: Tandai tagihan melewati batas jatuh tempo apabila melewati **tanggal 10 pukul 12:00 WIB** untuk memicu alur penonaktifan status siswa bila belum lunas/cuti.
10. **Rumus Kelayakan Sertifikat SD**: Status kelayakan sertifikat hanya bernilai `ELIGIBLE_FOR_ADMIN_VERIFICATION` apabila pada tingkat aktif terpenuhi `kupon_lunas >= 8 AND buku_reguler_tuntas >= 10 AND buku_bintang_tuntas >= 1` (dan dinonaktifkan untuk jenjang SMP).
11. **Standar Zona Waktu Default (`Asia/Jakarta` / UTC+7 / WIB)**: Seluruh waktu yang tertulis di aplikasi, PDF, dan notifikasi WhatsApp secara *default* menggunakan **waktu Jakarta (`Asia/Jakarta`, UTC+7 / WIB)** dengan **format 24-jam seragam** untuk tampilan Bahasa Indonesia (`ID`) maupun English (`EN`). Label `WIB` dicantumkan secara eksplisit pada *timestamp* dan batas waktu kritis (jatuh tempo invoice, audit log, notifikasi WA) serta ditampilkan ringkas pada slot jadwal rutin (`15:00–16:00`). Pengguna di luar WIB dapat mengaktifkan *toggle* opsional di antarmuka untuk melihat waktu dalam zona waktu perangkat lokalnya, namun seluruh evaluasi aturan bisnis (jam operasional, *Happy Hour*, jatuh tempo tanggal 10 pukul `12:00 WIB`, dan reset kupon tahunan) tetap selalu mengacu pada `Asia/Jakarta` (UTC+7).

### 11.3 Tahapan Implementasi Perangkat Lunak yang Disepakati (*Phased Rollout*)

Berdasarkan kesepakatan penutup pada wawancara 29 Oktober 2026 antara Owner (Vanny) dan Lead Developer (Jeff), pengembangan dan uji coba lapangan dijalankan secara bertahap:

```mermaid
flowchart TD
    subgraph F1["Fase 1: MVP Inti Pelaporan, Jadwal dan Login Orang Tua (Target 2-3 Bulan)"]
        F1A["Master Cabang, Kurikulum Buku dan Daftar Isi Submateri"]
        F1B["Master Siswa, Orang Tua (Akun Login WA OTP / Gmail), Guru dan Jadwal Berulang (Maks 5 Siswa)"]
        F1C["Form Daily Session Log Guru, Evaluasi EHB, Generator Rapor PDF (ID/EN) dan Akses PWA Orang Tua"]
    end

    subgraph F2["Fase 2: Administrasi Paket, Kupon dan Sertifikasi"]
        F2A["Manajemen Paket Kursus, Invoice dan Pelunasan (Cut-off Tanggal 10)"]
        F2B["Manajemen Cuti (Reserved Seat) dan Akuntansi Sesi (Cicil, Susulan, Hangus)"]
        F2C["Ledger Kupon Otomatis dan Pelacak Syarat Sertifikat Tahunan"]
    end

    subgraph F3["Fase 3: Gamifikasi dan Ekspansi Portal Orang Tua"]
        F3A["Buku Besar Poin Hadiah (Reward Ledger, Penukaran Hadiah dan Penalti)"]
        F3B["Ekspansi Portal Orang Tua (Katalog Hadiah, Kalender Kehadiran Riil dan Histori Lintas Bulan)"]
    end

    F1 --> F2 --> F3
```


### 12. Tambahan
1. Quota maks 5 siswa per sesi bukanlah hardcap, dan bisa di override oleh admin, dengan tampilan warning.
2. MAX_LEAVE = 2 adalah variabel dan bukan hardcap, bisa di override oleh admin
