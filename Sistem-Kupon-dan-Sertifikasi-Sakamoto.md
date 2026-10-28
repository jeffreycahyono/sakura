# Sistem Kupon & Sertifikasi Tingkat Sakamoto

Dokumen ini menjelaskan konsep, aturan bisnis, logika perhitungan, serta integrasi teknis **Sistem Kupon Pembayaran dan Sertifikasi Tingkat** pada lembaga bimbingan belajar Sakamoto (khususnya jenjang SD), berdasarkan hasil wawancara klien dan perancangan sistem pelaporan belajar.

---

## 1. Definisi & Konsep Kupon di Sakamoto

Di Sakamoto, **Kupon bukanlah voucher promosi/diskon belanja**, melainkan:
* **Satuan unit bukti keaktifan pembayaran paket kursus bulanan** siswa.
* **Tolok ukur durasi masa belajar siswa** dalam satu jenjang/grade.
* **Syarat mutlak administratif** untuk penerbitan **Sertifikat Kelulusan Tingkat (Grade Certificate)** resmi yang diterbitkan setahun sekali oleh kantor pusat **Sakamoto Indonesia**.

---

## 2. Syarat Sertifikat Kelulusan Tingkat (Grade SD)

Untuk berhak memperoleh Sertifikat Kelulusan Grade resmi dari Sakamoto Pusat, setiap siswa wajib memenuhi dua kriteria utama secara bersamaan:

| No | Syarat Kriteria | Ketentuan Minimal | Keterangan |
| :---: | :--- | :---: | :--- |
| 1 | **Kupon Pembayaran** | **8 Kupon** | Akumulasi paket kursus yang diselesaikan dalam 1 tahun ajaran/grade. |
| 2 | **Ketuntasan Modul Buku** | **10 Buku Reguler + 1 Buku Bintang** | Total minimal 11 modul (10 buku standar materi + 1 buku pengayaan bintang). |

### Aturan & Pengecualian Penting:
1. **Siswa Berkecepatan Tinggi (*Fast Learners*)**:
   Jika seorang anak sangat cerdas dan mampu menyelesaikan 11–12 buku hanya dalam waktu 4 bulan (baru mengumpulkan 4 kupon pembayaran), anak tersebut **belum berhak menerima sertifikat kelulusan grade**. Siswa tetap harus menyelesaikan komitmen minimal 8 kupon pembayaran.
2. **Sistem Reset per Grade**:
   Penghitungan kupon **direset kembali ke 0** setiap kali siswa naik ke jenjang kelas/grade baru. Kupon dari jenjang sebelumnya tidak dapat diakumulasikan ke jenjang berikutnya.

---

## 3. Logika Perhitungan & Akumulasi Kupon

### A. Paket Standar
* 1 paket kursus standar berisi **8 sesi pertemuan** (umumnya 2 sesi per minggu).
* Pembayaran dan pengambilan 1 paket bulanan standar = **1 Kupon**.

### B. Paket Ganda / Kursus Intensif
* Apabila anak hadir intensif (misal 2 jam berturut-turut per kedatangan atau 3–4 kali per minggu) sehingga kuota 8 sesi tuntas dalam 2 minggu:
  * Orang tua dapat membayar paket kedua di bulan berjalan yang sama.
  * Sistem mencatat entri ganda: **2 paket dalam 1 bulan kalender = 2 Kupon**.

### C. Siswa Baru di Tengah Tahun Ajaran
* Siklus tahun ajaran sertifikasi Sakamoto dihitung dari **Juli hingga Juni tahun berikutnya** (siklus 12 bulan).
* Jika siswa baru bergabung pada bulan Oktober, secara kalender ia hanya memiliki 9 bulan tersisa. Namun, jika siswa mengambil paket ganda/intensif, ia tetap dapat mengejar akumulasi 8 kupon sebelum bulan Juni dan berhak memperoleh sertifikat grade.

---

## 4. Kebijakan Cuti Siswa (*Leave of Absence*)

Jika siswa berhalangan hadir selama 1 bulan penuh (misalnya liburan panjang atau keperluan keluarga):
* **Biaya Administrasi Cuti**: Orang tua membayar biaya cuti sebesar **Rp100.000 / bulan** untuk memelihara nomor keanggotaan aktif (*active student ID*) di Sakamoto Pusat.
* **Status Siswa**: Status keanggotaan ditandai sebagai `ON_LEAVE`.
* **Dampak terhadap Kupon & Pelaporan**:
  * Bulan dengan status cuti **TIDAK MENGHASILKAN KUPON SERTIFIKAT**.
  * Rapor bulanan **ditiadakan (tidak diterbitkan)** selama masa cuti.

---

## 5. Ringkasan Alur Kerja & Logika Sistem

```mermaid
flowchart TD
    A([Siswa Mendaftar / Masuk Grade Baru]) --> B[Kupon Direset ke 0]
    B --> C{Aktivitas Bulanan}
    
    C -->|Paket Kursus Reguler 8 Sesi| D[+1 Kupon]
    C -->|Paket Ganda / Tambahan| E[+2 Kupon atau Lebih]
    C -->|Izin Cuti / Leave of Absence| F[Status ON_LEAVE: +0 Kupon]
    
    D --> G[Akumulasi Kupon di student_coupon_ledger]
    E --> G
    F --> G
    
    G --> H{Cek Syarat Kelulusan Grade}
    I[Pengerjaan Buku: Reguler & Bintang] --> H
    
    H -->|Kupon >= 8 DAN Buku Reguler >= 10 DAN Buku Bintang >= 1| J[Memenuhi Syarat Sertifikat Tingkat]
    H -->|Kupon < 8 ATAU Buku Belum Tuntas| K[Belum Memenuhi Syarat]
    
    J --> L[Pengajuan Sertifikat ke Sakamoto Pusat pada Akhir Siklus Juni]
```

---

## 6. Spesifikasi Teknis pada Perangkat Lunak

### A. Modul Entri Admin
* Admin (Dina) melakukan pencatatan pembayaran berdasarkan unit paket kursus (`package_count`) dan periode bulan, tanpa perlu mengelola pembukuan rupiah secara mendalam.
* Sistem secara otomatis mengonversi paket menjadi unit kupon (`coupon_units`).

### B. Indikator Progres Sertifikat (*Certification Progress Bar*)
Tampil secara transparan pada:
1. **Dashboard Admin**: Memantau eligibility sertifikasi seluruh siswa menjelang akhir tahun ajaran (Juni).
2. **Portal Guru**: Membantu guru mengatur laju target pengerjaan buku siswa.
3. **Portal Orang Tua**: Memberikan kepastian capaian progres anak, contohnya:
   * **Progres Kupon**: `6 / 8 Kupon` (75%)
   * **Progres Buku Reguler**: `9 / 10 Buku` (90%)
   * **Progres Buku Bintang**: `1 / 1 Buku` (100% tuntas)

---

## 7. Referensi Dokumen Terkait
* [Proposal Perancangan Perangkat Lunak Sakamoto (Bab 6.4 & 6.5)](Proposal-Perancangan-Perangkat-Lunak-Sakamoto.md)
* [Notula Wawancara Klien (MoM 2026-10-06, Poin 8 & 13)](client-interviews/2026-10-06-Minute-of-Meeting-Jeff-Vanny-Dina.md)
