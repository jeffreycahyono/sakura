# 📄 PROPOSAL PERANCANGAN PERANGKAT LUNAK BERBASIS WEB
## Sistem Manajemen Pelaporan Belajar Siswa (*Parent Progress Report*) & Portal Operasional Center Sakamoto

---

### 📑 Lembar Informasi Dokumen

| Parameter | Keterangan |
| :--- | :--- |
| **Judul Proyek** | Sistem Informasi Pelaporan Belajar Siswa Terpadu (*Sakamoto Parent Progress Report System*) |
| **Klien** | Sakamoto Center (JMC Kopo TKI & Center KBP) — Ms. Vanny (Owner) & Ms. Dina (Admin) |
| **Pengembang / Lead Architect** | Jeff (Lead Developer & System Analyst) |
| **Tanggal Dokumen** | 8 Oktober 2026 |
| **Versi Dokumen** | Versi 1.0 (Proposal Perancangan & Spesifikasi Kebutuhan) |
| **Status Dokumen** | Diajukan untuk Persetujuan Klien (*Ready for Review & Approval*) |
| **Dokumen Rujukan** | [Notulensi Wawancara (MoM 06-10-2026)](file:///home/albertus/sandbox/Sakamoto%20Vanny/client-interviews/2026-10-06-Minute-of-Meeting-Jeff-Vanny-Dina.md)<br>[Panduan Wawancara Teknis](file:///home/albertus/sandbox/Sakamoto%20Vanny/client-interviews/client-interview-checklist.md)<br>[Sampel Rapor TKI (Alhanan)](file:///home/albertus/sandbox/Sakamoto%20Vanny/Sample%20Reports/Alhanan%20Dzikri%20Ataki.md)<br>[Sampel Rapor KBP (David)](file:///home/albertus/sandbox/Sakamoto%20Vanny/Sample%20Reports/David%20Prasaja%20Yunus.md) |

---

## 1. Pendahuluan & Latar Belakang

### 1.1. Konteks Bisnis
Sakamoto merupakan lembaga kursus matematika spesialis metode penalaran logika (*thinking math*) yang beroperasi dengan jenjang pembelajaran mulai dari Taman Kanak-Kanak (TK), Sekolah Dasar (SD), hingga Sekolah Menengah Pertama (SMP). Pembelajaran Sakamoto menitikberatkan pada pemahaman konsep mendalam dan kemandirian memecahkan masalah melalui serial modul bertingkat.

Saat ini, cabang **Sakamoto JMC Kopo TKI** dan **Center Matematika Sakamoto KBP** menghadapi tantangan dalam hal pelaporan perkembangan belajar murid kepada orang tua:
1. **Beban Administratif Guru yang Tinggi**: Pembuatan rapor bulanan dan rangkuman penyelesaian buku dilakukan secara manual dengan mengetik satu per satu di aplikasi pesan WhatsApp dan spreadsheet Excel.
2. **Keterbatasan Waktu Guru di Kelas**: Guru mengajar secara maraton dari pukul 11:00 hingga 18:00 WIB dengan kapasitas maksimal tanpa jeda administrasi, sehingga pelaporan harian tidak realistis dan sering tertunda.
3. **Disparitas Format Pelaporan Antar Cabang**: Cabang Kopo TKI menggunakan format naratif dengan studi kasus soal ([Alhanan Dzikri Ataki.md](file:///home/albertus/sandbox/Sakamoto%20Vanny/Sample%20Reports/Alhanan%20Dzikri%20Ataki.md)), sedangkan cabang KBP menggunakan metrik tabel performa ringkas ([David Prasaja Yunus.md](file:///home/albertus/sandbox/Sakamoto%20Vanny/Sample%20Reports/David%20Prasaja%20Yunus.md)). Pihak manajemen menghendaki adanya format tunggal yang baku dan terstandarisasi.
4. **Kebutuhan Transparansi Bagi Orang Tua Murid**: Orang tua memerlukan media yang praktis dan elegan untuk memantau buku apa yang sedang dipelajari anak, nilai ujian evaluasi modul (EHB), sisa kuota pertemuan, serta akumulasi poin penghargaan anak.

### 1.2. Visi Solusi Perangkat Lunak
Untuk menjawab permasalahan tersebut, dirancanglah sebuah **Aplikasi Web Pelaporan Belajar Terpadu (*Sakamoto Parent Progress Report Web App*)**. 

> [!IMPORTANT]
> **Fokus Utama Sistem**: Berpusat secara mutlak pada **Manajemen Pelaporan Belajar Anak kepada Orang Tua (*Student Progress Reporting Management*)**. Seluruh alur kerja dirancang untuk mempermudah guru menerbitkan laporan berkualitas tinggi dengan usaha minimum, serta memberikan pengalaman digital yang memuaskan dan informatif bagi orang tua siswa.
> 
> **Fitur Pendukung**: Fitur-fitur seperti manajemen penjadwalan kelas, presensi harian, gamifikasi poin, pelacakan kupon sertifikat, dan administrasi paket kursus diposisikan sebagai modul penunjang operasional (*supporting features*) untuk melengkapi ekosistem pelaporan utama.

---

## 2. Tujuan & Sasaran Proyek

### 2.1. Tujuan Utama (Core Objectives)
1. **Menyediakan Portal Orang Tua (*Parent Progress Portal*)**: Memberikan orang tua akses langsung dan transparan terhadap linimasa riwayat buku anak, nilai ujian Evaluasi Hasil Belajar (EHB), grafik perkembangan karakter/soft skills, serta unduhan rapor berkas PDF resmi berstandar cetak A4.
2. **Menyederhanakan Ruang Kerja Guru (*Teacher Grading Workspace*)**: Menggantikan pengetikan manual via WhatsApp dengan antarmuka input cepat berbasis web, dilengkapi bank template frasa evaluasi dan opsi penyusunan narasi otomatis berbantuan kecerdasan buatan (*AI-Assisted Drafter*).
3. **Standarisasi Format Rapor Sakamoto**: Menggabungkan keunggulan format cabang Kopo TKI (analisis kualitatif & kendala soal) dan cabang KBP (metrik capaian & penguasaan modul) ke dalam satu template laporan digital tunggal.

### 2.2. Tujuan Tambahan (Supporting Objectives)
1. Membantu admin dalam memonitor kuota kelas agar tidak melebihi kapasitas maksimal **5 siswa per guru**.
2. Menyediakan pencatatan presensi yang otomatis memotong sisa sesi paket kursus bulanan (dari 8 sesi standar).
3. Mendigitalisasi pencatatan poin hadiah anak (gamifikasi pemakaian seragam dan lembar kerja benar).
4. Melacak syarat perolehan sertifikat kelulusan tingkat (akumulasi minimal 8 kupon pembayaran dan minimal 10 buku reguler + 1 buku bintang).

---

## 3. Ruang Lingkup Sistem & Klasifikasi Fitur

Berikut adalah pemisahan tegas antara **Fitur Utama (Core Focus)** dan **Fitur Tambahan (Supporting Features)**:

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                   SISTEM SAKAMOTO                                       │
│                                                                                         │
│  ⭐ FITUR UTAMA (CORE FOCUS) : MANAJEMEN PELAPORAN BELAJAR KEPADA ORANG TUA             │
│  ├─ 1. Modul Pelaporan Dua Jalur (Per-Buku & Bulanan)                                   │
│  ├─ 2. Manajemen Evaluasi Hasil Belajar (EHB / Achievement Test - KKM 70)               │
│  ├─ 3. Rubrik Penilaian Soft Skills & Karakter Belajar Siswa (4 Aspek Baku)             │
│  ├─ 4. AI-Assisted Narrative Drafter (Otomasi Narasi Rapor Bulanan Guru)                │
│  ├─ 5. Portal Progres Orang Tua (Parent Progress Dashboard & Timeline)                  │
│  ├─ 6. Mesin Cetak Rapor Digital PDF (Print-Ready Standard A4)                          │
│  └─ 7. Notifikasi & Tautan Akses Cepat Orang Tua (Secure Magic Link / Login)           │
│                                                                                         │
│  ⚙️ FITUR TAMBAHAN (SUPPORTING FEATURES) : OPERASIONAL & ADMINISTRASI PENDUKUNG         │
│  ├─ A. Manajemen Penjadwalan & Kapasitas Kelas (Maks. 5 Siswa/Sesi)                     │
│  ├─ B. Presensi Harian & Pelacakan Sisa Kuota Sesi (8 Pertemuan/Paket)                  │
│  ├─ C. Gamifikasi Poin Sakamoto (Poin Seragam & Worksheet)                              │
│  ├─ D. Pelacakan Kupon Pembayaran & Progres Sertifikasi Kelulusan Grade SD              │
│  ├─ E. Administrasi Paket Kursus, Multi-Paket, dan Kebijakan Cuti Siswa                 │
│  └─ F. Manajemen Master Data (Siswa, Guru, Cabang, Katalog Modul WHN/SHP)              │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Analisis Pengguna & Matriks Hak Akses (RBAC)

Sistem dirancang melayani empat kelompok pengguna dengan pembagian hak akses (*Role-Based Access Control*) yang jelas:

```mermaid
flowchart TD
    subgraph Aktor Sistem
        SA[Super Admin / Center Owner]
        AD[Admin Operasional]
        TC[Guru Pembimbing / Teacher]
        PR[Orang Tua / Siswa]
    end

    subgraph Ruang Lingkup Kerja
        Core[Fitur Utama: Manajemen Rapor Belajar]
        Supp[Fitur Tambahan: Operasional & Penjadwalan]
    end

    SA -->|Kontrol Penuh & Supervisi Multi-Center| Core
    SA -->|Konfigurasi Bisnis & Finansial| Supp

    AD -->|Monitoring & Publikasi Rapor| Core
    AD -->|Pengelolaan Siswa, Jadwal, Presensi, Paket| Supp

    TC -->|Entri Nilai EHB, Rating Aspek, Narasi AI| Core
    TC -->|Akses Backup Murid Center| Core

    PR -->|Melihat Rapor, Unduh PDF, Cek Riwayat| Core
    PR -->|Cek Sisa Pertemuan, Jadwal & Poin Hadiah| Supp
```

### Matriks Rinci Hak Akses

| Modul / Fungsi Sistem | Super Admin (Owner) | Admin Center (Dina) | Guru (Teacher) | Orang Tua (Parent) |
| :--- | :---: | :---: | :---: | :---: |
| **Lihat Dashboard Progres Anak** | ✅ Seluruh Siswa | ✅ Seluruh Siswa | ✅ Murid Bimbingan & Backup | ✅ Khusus Anak Sendiri |
| **Input Nilai EHB Per-Buku** | ✅ Edit / Hapus | 👁️ Lihat Data | ✅ Input / Perbarui Nilai | ❌ Tidak Ada Akses |
| **Input Rating Aspek Bulanan** | ✅ Edit / Hapus | 👁️ Lihat Data | ✅ Input / Perbarui Rating | ❌ Tidak Ada Akses |
| **Generate Draf Narasi (AI Assist)**| ✅ Akses Penuh | 👁️ Lihat Hasil | ✅ Generate & Edit Draf | ❌ Tidak Ada Akses |
| **Penerbitan Rapor (*Publish*)** | ✅ Otorisasi | ✅ Otorisasi | 📝 Ajukan (*Submit*) | 👁️ Baca Rapor Terbit |
| **Unduh / Cetak Dokumen PDF** | ✅ Seluruh Dokumen | ✅ Seluruh Dokumen | ✅ Dokumen Siswanya | ✅ Dokumen Anaknya |
| **Pengelolaan Master Siswa & Ortu** | ✅ CRUD Lengkap | ✅ CRUD Lengkap | 👁️ Lihat Profil Murid | 👁️ Profil Sendiri |
| **Penjadwalan & Kuota Kelas (Maks 5)**| ✅ Konfigurasi | ✅ Plotting & Validasi| 👁️ Lihat Jadwal Mengajar | 👁️ Jadwal Terdaftar |
| **Presensi & Pelacakan Kuota Sesi** | ✅ Supervisi | ✅ Centang Presensi | 👁️ Pantau Kehadiran | 👁️ Lihat Sisa Kuota |
| **Pencatatan Poin Gamifikasi** | ✅ Supervisi | ✅ Kelola Poin | ✅ Input Poin per Sesi | 👁️ Cek Total Poin |
| **Pencatatan Paket, Cuti & Kupon** | ✅ Pengaturan Penuh | ✅ Entri Paket & Cuti| ❌ Tidak Ada Akses | 👁️ Cek Progres Kupon |

---

## 5. Perancangan Fitur Utama (Core Focus): Manajemen Pelaporan Belajar

### 5.1. Arsitektur Pelaporan Dua Jalur (*Dual-Track Reporting System*)
Berdasarkan hasil wawancara mendalam, pelaporan harian per pertemuan **tidak layak diterapkan** karena beban mengajar guru yang maraton tanpa jeda. Sebagai gantinya, diimplementasikan strategi **Pelaporan Dua Jalur**:

```mermaid
flowchart LR
    subgraph Jalur 1: Progres Per-Buku
        B1[Anak Tuntas 1 Buku] --> B2[Ujian EHB Modul]
        B2 --> B3[Guru Input Skor EHB & Catatan]
        B3 --> B4[Notifikasi Cepat ke Ortu: Buku Selesai]
    end

    subgraph Jalur 2: Rapor Komprehensif Bulanan
        M1[Akumulasi Capaian Buku 1 Bulan] --> M2[Input Rating 4 Aspek Karakter]
        M2 --> M3[AI Bantu Rangkum Draf Narasi Evaluasi]
        M3 --> M4[Review & Finalisasi oleh Guru]
        M4 --> M5[Penerbitan Rapor Bulanan & Cetak PDF]
    end

    B4 -.-> M1
```

#### A. Jalur 1: Laporan Progres Per-Buku (*Per-Book Progress Report*)
* **Pemicu (*Trigger*)**: Terbit setiap kali siswa menyelesaikan seluruh materi dalam 1 buku modul.
* **Komponen yang Dicatat**:
  * Identitas Buku (Kode Buku, Topik Bahasan, misal `Whole Number 14`).
  * Nilai **Evaluasi Hasil Belajar (EHB / Achievement Test)**: Skala kuantitatif 0–100.
  * Ambang Batas Kelulusan: **KKM = 70**.
    * Nilai $\ge 70$: Status `PASSED` $\rightarrow$ Siswa berhak melangkah ke buku berikutnya.
    * Nilai $< 70$: Status `REMEDIAL_REVIEW` $\rightarrow$ Siswa wajib mengulang latihan pada submateri spesifik yang belum dikuasai (bukan mengulang 1 buku utuh).
  * Catatan Singkat Guru: 1–2 kalimat mengenai kendala logika atau performa menonjol siswa pada buku tersebut.
  * Tanggal Penyelesaian & Evaluasi.
* **Tujuan**: Memberikan kabar gembira (*instant positive reinforcement*) seketika kepada orang tua bahwa anaknya telah menyelesaikan satu tonggak belajar tanpa harus menunggu akhir bulan.

#### B. Jalur 2: Laporan Komprehensif Bulanan (*Monthly Comprehensive Report*)
* **Pemicu (*Trigger*)**: Terbit secara periodik di akhir bulan kalender (cut-off bulanan).
* **Komponen yang Dicatat**:
  * **Rangkuman Buku Bulan Ini**: Daftar buku yang selesai beserta nilai EHB-nya, ditambah buku yang saat ini sedang aktif dipelajari (*In Progress*).
  * **Rubrik 4 Aspek Perkembangan Karakter & Logika** (Skala 1–5 Bintang + Catatan Analisis):
    1. *Pemahaman Materi (Concept Understanding)*: Kemampuan mencerna konsep logika matematika baru.
    2. *Kemandirian (Independence / Autonomy)*: Kemampuan menyelesaikan latihan secara mandiri tanpa tuntunan konstan.
    3. *Fokus & Ketelitian (Focus & Carefulness)*: Konsentrasi dan minimnya kesalahan ceroboh (*careless mistakes*).
    4. *Memahami Instruksi (Problem Comprehension)*: Kecermatan membaca maksud dan pola soal cerita logika.
  * **Fokus Kemampuan Bulan Depan (*Improvement Target*)**: Rekomendasi aspek spesifik yang perlu ditingkatkan di bulan berikutnya.
  * **Catatan Khusus untuk Orang Tua (*Teacher's Message to Parents*)**: Pesan apresiasi dan saran kolaborasi bagi orang tua di rumah.
  * **Metrik Kehadiran**: Rekap sesi hadir (misal 8/8 sesi atau 7/8 sesi karena reschedule).

---

### 5.2. Harmonisasi Format Laporan TKI & KBP
Untuk menyatukan disparitas format antara cabang Kopo TKI dan KBP, sistem mengadopsi format terpadu (*Unified Sakamoto Report Template*):

```
┌────────────────────────────────────────────────────────────────────────┐
│               LAPORAN PERKEMBANGAN BELAJAR SAKAMOTO                    │
│                        (MONTHLY REPORT)                                │
│                                                                        │
│ Center: JMC KOPO TKI / KBP                 Periode: Agustus 2026       │
│ Siswa : David Prasaja Yunus                Grade  : G-3 (Bahasa: EN)   │
│ Guru  : Ms. Winna                          Sesi   : 8 / 8 Hadir        │
├────────────────────────────────────────────────────────────────────────┤
│ 📚 1. MODUL / BUKU YANG DIPELAJARI BULAN INI                           │
│ ┌──────────────────┬─────────────────┬───────────┬───────────────────┐ │
│ │ Modul / Buku     │ Fokus Materi    │ Nilai EHB │ Status            │ │
│ ├──────────────────┼─────────────────┼───────────┼───────────────────┤ │
│ │ Whole Number 34  │ Mixed Operations│ 95        │ Lulus (Completed) │ │
│ │ Graphs 3         │ Reading Tables  │ -         │ Sedang Dipelajari │ │
│ └──────────────────┴─────────────────┴───────────┴───────────────────┘ │
├────────────────────────────────────────────────────────────────────────┤
│ ⭐ 2. EVALUASI ASPEK KARAKTER & LOGIKA                                 │
│ • Pemahaman Materi : ⭐⭐⭐⭐⭐ (5/5) — Sangat cepat memahami diagram logika│
│ • Kemandirian      : ⭐⭐⭐⭐⭐ (5/5) — Mampu mengerjakan latihan mandiri │
│ • Fokus & Ketelitian: ⭐⭐⭐☆☆ (3/5) — Perlu ditingkatkan dalam berhitung │
│ • Memahami Instruksi: ⭐⭐⭐⭐☆ (4/5) — Paham instruksi soal cerita       │
│                                                                        │
│ 🎯 Fokus Peningkatan Bulan Depan: Meningkatkan ketelitian menghitung   │
├────────────────────────────────────────────────────────────────────────┤
│ 📝 3. URAIAN & CATATAN GURU PEMBIMBING                                 │
│ [Analisis Perkembangan & Contoh Soal Spesifik yang Dikuasai / Keliru]   │
│                                                                        │
│ 💌 Pesan Khusus untuk Orang Tua:                                       │
│ "Terima kasih banyak Mom & Dad atas dukungannya..."                    │
├────────────────────────────────────────────────────────────────────────┤
│ 🏆 4. PROGRES SERTIFIKAT TINGKAT SD: 6/8 Kupon | 9/11 Buku Tuntas      │
└────────────────────────────────────────────────────────────────────────┘
```

---

### 5.3. Asistensi Draf Narasi Berbasis AI (*AI-Assisted Report Drafter*)
Salah satu inovasi penting dalam proposal ini adalah modul bantuan AI untuk guru (*Teacher Co-Pilot*):
* **Cara Kerja**:
  1. Guru hanya perlu memilih skor EHB buku, memberikan rating bintang pada 4 aspek, dan mencatat 1–2 poin kendala anak dalam bentuk poin-poin singkat (*bullet points*).
  2. Guru menekan tombol **"✨ Buat Draf Narasi dengan AI"**.
  3. Sistem mengirimkan parameter tersebut ke AI Engine dengan prompt khusus Sakamoto (menghasilkan bahasa yang santun, memotivasi, objektif, dan terstruktur).
  4. Hasil draf teks otomatis muncul di kolom narasi guru dalam hitungan detik.
  5. **Kontrol Manusia (*Human-in-the-loop*)**: Guru membaca draf, melakukan penyesuaian/edit kata-kata jika diperlukan, lalu menyimpan. Guru tidak dipaksa mengetik dari lembar kosong.

---

### 5.4. Siklus Hidup Dokumen Rapor (*Report Lifecycle State Machine*)

```mermaid
stateDiagram-v2
    [*] --> DRAFT : Guru Membuka Periode Laporan
    DRAFT --> REVIEWED : Guru Selesai Mengisi & Memverifikasi
    REVIEWED --> PUBLISHED : Disetujui Admin / Terbit Otomatis
    PUBLISHED --> READ : Orang Tua Membuka Rapor di Web
    PUBLISHED --> PDF_DOWNLOADED : Orang Tua / Guru Unduh Berkas PDF
```

* **DRAFT**: Laporan sedang diisi oleh guru, hanya dapat dilihat oleh guru yang bersangkutan dan admin.
* **REVIEWED**: Penilaian lengkap, siap diterbitkan.
* **PUBLISHED**: Laporan aktif, tautan dikirimkan atau terbuka pada portal orang tua.
* **READ**: Sistem mencatat riwayat kapan orang tua pertama kali membuka laporan (*read receipt*).

---

### 5.5. Portal Progres Orang Tua (*Parent Progress Portal*)
Dirancang dengan pendekatan **Mobile-First** (karena mayoritas orang tua membuka melalui ponsel pintar):
* **Akses Tanpa Beban Sandi (*Frictionless Access*)**:
  * Orang tua dapat mengakses melalui **Tautan Unik Aman (*Secure Magic Link*)** yang dikirimkan melalui WhatsApp/Email tanpa perlu mengingat kata sandi rumit.
  * Opsi login dengan Nomor WhatsApp terdaftar + OTP/PIN untuk orang tua yang memiliki lebih dari satu anak (*multi-child switcher*).
* **Fitur Halaman Orang Tua**:
  * **Kartu Siswa Aktif**: Menampilkan nama anak, grade, cabang, guru pembimbing, dan sisa sesi pertemuan bulan ini.
  * **Linimasa Modul (*Book Roadmap Timeline*)**: Peta perjalanan visual buku yang telah diselesaikan anak beserta tanggal kelulusan dan nilai EHB-nya.
  * **Kartu Rapor Terkini**: Ringkasan performa bulan terakhir dengan opsi satu-klik tombol **"📄 Unduh Rapor Resmi (PDF)"**.
  * **Radar / Bar Chart Perkembangan**: Grafik visual tren kemandirian dan fokus anak dari bulan ke bulan.
  * **Dompet Poin Sakamoto**: Menampilkan akumulasi poin seragam & latihan yang siap ditukar hadiah di center.

---

### 5.6. Mesin Cetak Rapor Digital PDF (*Print-Ready Layout*)
* Rapor digital web dapat diunduh menjadi dokumen PDF resmi berukuran standar **A4**.
* Dokumen dilengkapi dengan:
  * Kop resmi Sakamoto Center lengkap dengan logo dan alamat cabang (TKI / KBP).
  * Tata letak tipografi rapi, elegan, dan profesional (menggunakan font sans-serif modern berkelas).
  * Penanda keaslian dokumen (*Digital Verification Hash / QR Code* verifikasi keabsahan laporan).
  * Kolom tanda tangan digital nama Guru Pembimbing dan Center Director.

---

## 6. Perancangan Fitur Tambahan (Supporting Features)

Fitur-fitur berikut dibangun untuk menopang kelancaran operasional center dan menyuplai data akurat ke sistem pelaporan utama:

### 6.1. Manajemen Penjadwalan & Batas Kapasitas Kelas
* **Aturan Kuota Mutlak**: Maksimal **5 siswa per sesi per guru** (1 pertemuan = 1 jam).
* **Deteksi Slot Penuh (*Auto-Detect Full*)**: Sistem secara otomatis mengunci slot jadwal jika telah terisi 5 anak. Admin tidak dapat memaksakan penambahan siswa tanpa peringatan sistem.
* **Penjadwalan Berbasis Guru (*Teacher-Centric Allocation*)**:
  * Mengingat setiap guru memegang spesialisasi jenjang tertentu (misal Guru A untuk SD 1–2, Guru B untuk SD 3–4), proses penentuan jadwal siswa baru dilakukan setelah admin dan orang tua menyepakati guru pembimbing yang cocok.
* **Pengelolaan Reschedule**:
  * Siswa memiliki hak kompensasi maksimal **2 kali reschedule per bulan**.
  * Admin dapat memindahkan jadwal sementara siswa ke sesi lain yang kuotanya masih `< 5` tanpa mengubah jadwal permanen mingguan siswa.

---

### 6.2. Presensi Harian & Pelacakan Kuota Sesi
* **Pencatatan Presensi oleh Admin**: Dina (admin) mencatat kehadiran dengan satu centangan cepat pada dashboard operasional harian.
* **Penghitung Kuota Otomatis (*Session Counter*)**:
  * Setiap paket normal berisi **8 sesi pertemuan** per bulan (2 sesi per minggu).
  * Setiap kali kehadiran dicentang, kuota otomatis berkurang (misal: Sisa 5 dari 8 sesi).
  * Informasi sisa sesi ini langsung tersinkronisasi ke portal orang tua sehingga orang tua selalu mengetahui status keaktifan paket anaknya.
* *Catatan Kebijakan*: Tidak diperlukan fitur unggah foto kehadiran anak (cukup konfirmasi centang oleh admin).

---

### 6.3. Gamifikasi Poin Sakamoto (*Reward Points Tracker*)
* **Aturan Akumulasi Poin**:
  * Hadir mengenakan kaos/seragam Sakamoto: **+3 Poin**.
  * Mengerjakan lembar latihan dengan benar: **+1 Poin per lembar**.
* **Pencatatan Cepat**: Guru atau admin dapat menginput total poin anak di akhir sesi belajar (misal: "Hadir seragam + 4 lembar benar = 7 poin").
* **Katalog Hadiah**: Admin dapat mencatat penukaran poin saat anak menukarkan poin akumulasinya dengan hadiah fisik di center.

---

### 6.4. Pelacakan Kupon Pembayaran & Syarat Sertifikasi Grade SD
* **Aturan Sertifikat Kelulusan Tingkat dari Sakamoto Pusat**:
  * Wajib mengumpulkan minimal **8 Kupon Pembayaran** dalam 1 tahun ajaran (siklus Juli s.d. Juni).
  * Wajib menyelesaikan minimal **10 Buku Reguler + 1 Buku Bintang** (total minimal 11 modul).
  * Perhitungan kupon direset setiap kali anak naik ke jenjang grade baru.
* **Logika Perhitungan Kupon**:
  * Pembayaran 1 paket bulanan standar (8 sesi) = Menghasilkan **1 Kupon**.
  * Jika anak mengambil paket ganda / kursus intensif (misal 2 paket dalam 1 bulan, 16 sesi) = Menghasilkan **2 Kupon** pada bulan tersebut.
* **Indikator Progres (*Certification Progress Bar*)**:
  * Tampil di dashboard admin dan portal orang tua:
    * Kupon: `6 / 8 Kupon` (75% terpenuhi).
    * Modul: `9 / 10 Reguler` | `1 / 1 Bintang` (90% terpenuhi).

---

### 6.5. Administrasi Paket Kursus & Kebijakan Cuti Siswa
* **Variasi Tarif Kursus (Master Data Tarif)**:
  * TK/SD Bahasa Indonesia: Rp650.000 / bulan.
  * TK/SD English Version: Rp750.000 / bulan.
  * SMP Bahasa Indonesia: Rp750.000 / bulan.
  * SMP English Version: Rp850.000 / bulan.
  * Kelas Promo *Happy Hour* (17:00–18:00 WIB): Skema tarif khusus diskon.
* **Kebijakan Cuti Siswa (*Leave of Absence*)**:
  * Siswa yang izin libur 1 bulan penuh dikenakan biaya administrasi cuti sebesar **Rp100.000 / bulan** untuk memelihara nomor keanggotaan aktif ke pusat.
  * Status keanggotaan otomatis ditandai `ON_LEAVE`.
  * Bulan dengan status cuti **TIDAK MENGHASILKAN KUPON SERTIFIKAT** dan menonaktifkan penerbitan rapor bulanan pada periode tersebut.

---

## 7. Perancangan Arsitektur Basis Data (Database Design)

Berikut adalah Diagram Relasi Entitas (ERD) menyeluruh yang memperlihatkan relasi antara entitas utama pelaporan dan entitas pendukung operasional:

```mermaid
erDiagram
    BRANCHES ||--o{ ROOMS : has
    BRANCHES ||--o{ USERS : employs
    BRANCHES ||--o{ STUDENTS : enrolls
    
    USERS ||--o{ STUDENT_TEACHERS : assigned_to
    STUDENTS ||--o{ STUDENT_TEACHERS : coached_by
    
    PARENTS ||--o{ STUDENTS : has
    
    CURRICULUM_LEVELS ||--o{ BOOKS : categorizes
    
    STUDENTS ||--o{ STUDENT_PACKAGES : purchases
    STUDENTS ||--o{ ATTENDANCES : attends
    
    STUDENTS ||--o{ STUDENT_BOOK_PROGRESS : completes
    BOOKS ||--o{ STUDENT_BOOK_PROGRESS : evaluated_in
    
    STUDENTS ||--o{ MONTHLY_REPORTS : receives
    USERS ||--o{ MONTHLY_REPORTS : writes
    MONTHLY_REPORTS ||--o{ REPORT_ASPECT_RATINGS : contains
    ASSESSMENT_ASPECTS ||--o{ REPORT_ASPECT_RATINGS : categorizes
    
    STUDENTS ||--o{ STUDENT_REWARD_POINTS : collects
    STUDENTS ||--o{ CERTIFICATE_PROGRESS : tracks
```

### Kamus Entitas Utama (Data Dictionary)

#### 1. Tabel Utama Pelaporan (Core Tables)
* `student_book_progress`:
  * `id` (PK, UUID)
  * `student_id` (FK $\rightarrow$ `students.id`)
  * `book_id` (FK $\rightarrow$ `books.id`)
  * `teacher_id` (FK $\rightarrow$ `users.id`)
  * `status` (`IN_PROGRESS`, `COMPLETED`, `REMEDIAL_REVIEW`)
  * `ehb_score` (Integer, 0–100, nilai ujian evaluasi)
  * `is_passed` (Boolean, `true` jika score $\ge 70$)
  * `completion_date` (Date)
  * `teacher_notes` (Text, catatan kendala / keunggulan siswa pada buku tersebut)
  * `created_at`, `updated_at` (Timestamps)
* `monthly_reports`:
  * `id` (PK, UUID)
  * `student_id` (FK $\rightarrow$ `students.id`)
  * `teacher_id` (FK $\rightarrow$ `users.id`)
  * `period_month` (Integer, 1–12)
  * `period_year` (Integer, misal 2026)
  * `sessions_attended` (Integer, misal 8)
  * `sessions_total` (Integer, misal 8)
  * `learning_pace` (Enum: `FAST`, `STEADY`, `SLOW`)
  * `overall_achievement` (Enum: `EXCELLENT`, `VERY_GOOD`, `GOOD`, `NEED_IMPROVEMENT`)
  * `focus_next_month` (Text, hal yang harus ditingkatkan)
  * `evaluation_narrative` (Text, uraian evaluasi guru / hasil AI)
  * `message_to_parents` (Text, pesan apresiasi untuk orang tua)
  * `status` (Enum: `DRAFT`, `REVIEWED`, `PUBLISHED`, `READ`)
  * `published_at` (Timestamp)
  * `first_read_at` (Timestamp)
* `report_aspect_ratings`:
  * `id` (PK, UUID)
  * `monthly_report_id` (FK $\rightarrow$ `monthly_reports.id`)
  * `aspect_id` (FK $\rightarrow$ `assessment_aspects.id`)
  * `star_rating` (Integer, 1–5)
  * `notes` (Text, observasi kualitatif guru)
* `assessment_aspects`:
  * `id` (PK, UUID)
  * `name_id` (String: Pemahaman Materi, Kemandirian, Fokus & Ketelitian, Memahami Instruksi)
  * `name_en` (String: Concept Understanding, Independence, Focus & Carefulness, Instructions)
  * `order_index` (Integer)

#### 2. Tabel Pendukung (Supporting Tables)
* `students`: `id`, `branch_id`, `parent_id`, `nis`, `full_name`, `nickname`, `birth_date`, `gender`, `formal_school`, `formal_grade`, `language_preference` (`ID`/`EN`), `status` (`ACTIVE`/`ON_LEAVE`/`GRADUATED`), `enrollment_type` (`REGULAR`/`HAPPY_HOUR`).
* `books`: `id`, `curriculum_level_id`, `book_code` (misal `WHN-34`), `subject_name`, `book_number`, `is_star_book` (Boolean), `grade_target`, `topics_description`.
* `attendances`: `id`, `student_id`, `session_date`, `time_slot`, `is_present`, `is_rescheduled`, `notes`.
* `student_packages`: `id`, `student_id`, `package_month`, `package_year`, `package_type` (`STANDARD_8_SESSIONS`, `DOUBLE_16_SESSIONS`, `LEAVE_FEE`), `coupons_granted` (Integer: 0, 1, 2), `is_paid`.
* `student_reward_points`: `id`, `student_id`, `date`, `uniform_points` (+3), `worksheet_points` (+N), `redeemed_points` (-N), `balance`.

---

## 8. Perancangan Antarmuka Pengguna (UI/UX Concepts)

### 8.1. Desain Portal Orang Tua (*Parent Progress View*)
Tampilan dirancang bersih, intuitif, dan responsif untuk layar ponsel (*smartphone screen*):
1. **Header Header Profil Anak**: Foto profil, nama anak, nomor NIS, jenjang Sakamoto, dan nama guru pembimbing aktif.
2. **Tab Navigasi Sederhana**:
   - 📑 **Rapor Belajar (*Reports*)**: Menampilkan kartu rapor bulanan terkini dengan grafik 4 aspek bintang, catatan guru, tombol unduh PDF, dan arsip bulan sebelumnya.
   - 📚 **Linimasa Modul (*Book Timeline*)**: Visual vertikal daftar buku yang telah tuntas lengkap dengan badge nilai EHB hijau (`Nilai: 95 - Lulus`).
   - 📅 **Kehadiran & Sesi (*Sessions*)**: Kalender visual yang menunjukkan tanggal hadir dan sisa kuota sesi bulan berjalan (misal: "Sisa 3 Sesi").
   - 🎁 **Hadiah & Poin (*Rewards*)**: Badge besar jumlah poin terkumpul dan riwayat perolehan poin seragam.

### 8.2. Desain Ruang Kerja Guru (*Teacher Grading Workspace*)
Dioptimalkan untuk tablet atau laptop kantor yang meminimalkan jumlah klik:
1. **Daftar Cepat Siswa (*Quick Student Roster*)**: Menampilkan daftar anak bimbingan hari ini.
2. **Modal Entri Nilai Buku (*Quick Book Modal*)**:
   - Memilih judul buku yang tuntas dari drop-down.
   - Mengisi nilai angka EHB (misal `85`).
   - Indikator otomatis: Jika $\ge 70$ keluar badge hijau *"LULUS"*; jika $< 70$ keluar badge kuning *"REMEDIAL MATERI"*.
   - Tombol Simpan & Kirim Notifikasi Selesai Buku.
3. **Penyusun Rapor Bulanan (*Monthly Report Builder*)**:
   - Slider bintang 1–5 untuk 4 aspek karakter.
   - Kotak prompt draf AI: Guru klik **"✨ Susun Draf Otomatis"**, AI langsung mengisi narasi evaluasi secara rapi berdasarkan rekap nilai buku dan rating bintang yang dipilih.

---

## 9. Rencana Implementasi & Roadmap Pengembangan

Pengembangan dibagi ke dalam 3 fase terukur dengan prinsip *Agile Delivery*:

```mermaid
gantt
    title Roadmap Pengembangan Sistem Sakamoto Web
    dateFormat  YYYY-MM-DD
    section Fase 1: MVP Rapor Belajar
    Perancangan Skema DB & Arsitektur        :2026-10-10, 4d
    Master Data Buku, Siswa & Guru           :2026-10-14, 5d
    Modul Input Nilai EHB & Rapor Buku       :2026-10-19, 6d
    Modul Rapor Bulanan & 4 Aspek Karakter   :2026-10-25, 6d
    Mesin Render Dokumen Cetak PDF (A4)      :2026-10-31, 5d
    Portal Akses Orang Tua (Mobile Web)      :2026-11-05, 7d
    Uji Coba Lapangan Fase 1                 :2026-11-12, 5d
    section Fase 2: Fitur Pendukung Operasional
    Manajemen Jadwal & Validasi Kuota (Max 5):2026-11-17, 6d
    Modul Presensi Admin & Sisa Kuota Sesi   :2026-11-23, 5d
    Modul Gamifikasi Poin Hadiah             :2026-11-28, 4d
    Pelacak Paket Kursus, Cuti & Kupon       :2026-12-02, 6d
    section Fase 3: Penyempurnaan & AI
    Integrasi AI Narrative Drafter           :2026-12-08, 6d
    Sinkronisasi Multi-Cabang (TKI & KBP)    :2026-12-14, 5d
    Peluncuran Resmi & Serah Terima          :2026-12-19, 3d
```

### Rincian Fase:
* **Fase 1 (MVP - Rilis Utama: Manajemen Rapor Belajar)**:
  * Fokus: Menyelesaikan seluruh kebutuhan inti pelaporan orang tua agar guru dan admin dapat segera beralih dari pelaporan manual WhatsApp ke sistem web.
  * *Deliverables*: Master kurikulum buku, profil siswa, input EHB per-buku, input rapor bulanan, render cetak PDF resmi, portal mobile orang tua.
* **Fase 2 (Rilis Pendukung: Operasional & Center Workspace)**:
  * Fokus: Mengotomasi pembatasan kapasitas kelas, presensi harian, gamifikasi poin hadiah anak, dan pencatatan paket/cuti.
  * *Deliverables*: Dashboard penjadwalan (kuota 5 anak), form presensi admin, modul reward points, pelacak kupon sertifikat.
* **Fase 3 (Rilis Lanjutan: Otomasi AI & Sinkronisasi Ekosistem)**:
  * Fokus: Pemanfaatan AI untuk meringankan penyusunan draf evaluasi guru serta penyelarasan penuh antara cabang TKI dan KBP.

---

## 10. Kebutuhan Non-Fungsional, Keamanan & Privasi

1. **Keamanan & Privasi Data Anak**:
   * Data kontak siswa dan nomor orang tua tidak ditampilkan ke publik.
   * Akses portal orang tua dilindungi dengan *Scoped Access Token* yang unik per anak.
   * Penghapusan akun menggunakan metode *Soft Delete* agar arsip riwayat belajar anak tetap tersimpan dengan aman untuk audit pusat.
2. **Kecepatan & Performa Akses**:
   * Halaman portal orang tua dioptimalkan agar dapat dimuat dalam waktu kurang dari 2 detik pada jaringan seluler 4G.
   * Berkas PDF rapor di-generate secara efisien di sisi server (*Server-Side Rendering*) dengan caching untuk mencegah beban komputasi berulang.
3. **Kemudahan Akses Perangkat (*Cross-Device Usability*)**:
   * Antarmuka orang tua 100% responsif terhadap segala ukuran layar smartphone (iOS & Android).
   * Antarmuka admin dan guru dioptimalkan untuk perangkat iPad/tablet dan komputer desktop.

---

## 11. Penutup & Lembar Pengesahan

Proposal Perancangan Perangkat Lunak ini disusun berdasarkan hasil penggalian kebutuhan riil bersama Center Director (Ms. Vanny) dan Admin Operasional (Ms. Dina). Dengan memprioritaskan **Manajemen Pelaporan Belajar Anak kepada Orang Tua** sebagai pilar utama yang ditopang oleh modul operasional pendukung, perangkat lunak ini akan mentransformasi layanan Sakamoto menjadi lebih profesional, transparan, terukur, dan modern.

Dokumen ini terbuka untuk masukan dan penyesuaian akhir sebelum melangkah ke tahap implementasi basis data dan pengembangan purwarupa.

---

### Lembar Persetujuan

| Pihak Pengembang | Pihak Klien (Sakamoto Center) |
| :---: | :---: |
| <br><br><br>___________________________<br>**Jeff**<br>Lead Developer & System Analyst | <br><br><br>___________________________<br>**Ms. Vanny**<br>Center Owner & Director Sakamoto |
| Tanggal: ____________________ | Tanggal: ____________________ |
