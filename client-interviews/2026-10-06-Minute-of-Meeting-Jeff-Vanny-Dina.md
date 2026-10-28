# 📋 Notulensi Rapat & Wawancara Kebutuhan Sistem (Minute of Meeting)
## Pengembangan Aplikasi Web Pelaporan Belajar & Portal Manajemen Sakamoto

---

### 📌 Informasi Pertemuan

* **Topik Pertemuan**: Wawancara Mendalam (*In-Depth Interview*) Kebutuhan Sistem Pelaporan Belajar Siswa (*Parent Progress Report*) & Operasional Center Sakamoto.
* **Hari, Tanggal**: Selasa, 6 Oktober 2026
* **Durasi Pertemuan**: 68 Menit 41 Detik (01:08:41)
* **Media Pertemuan**: Daring (Video Conference)
* **Tautan Rekaman Video (YouTube)**: [https://www.youtube.com/watch?v=4crYzEHxrj0](https://www.youtube.com/watch?v=4crYzEHxrj0)
* **Berkas Transkrip Sumber**: [2026-10-06 Jeff-Vanny-Dina.txt](file:///home/albertus/sandbox/Sakamoto%20Vanny/client-interviews/2026-10-06%20Jeff-Vanny-Dina.txt)
* **Pedoman Wawancara Acuan**: [client-interview.md](file:///home/albertus/sandbox/Sakamoto%20Vanny/client-interview.md)

---

### 👥 Daftar Hadir & Peserta Rapat

| No | Nama | Peran / Jabatan | Keterangan |
| :---: | :--- | :--- | :--- |
| 1 | **Jeff** | Lead Developer & System Analyst (Interviewer) | Pengembang sistem, memfasilitasi wawancara kebutuhan dan merumuskan arsitektur sistem. |
| 2 | **Vanny** | Center Owner / Center Director (Client) | Pemilik Sakamoto Center (JMC Kopo TKI & KBP), pengambil keputusan kebijakan operasional & bisnis. |
| 3 | **Dina** | Admin Operasional Center | Penanggung jawab administrasi harian, pendaftaran siswa, presensi, invoice, dan data center. |

---

## 🎯 Ringkasan Eksekutif (Executive Summary)

Pertemuan ini bertujuan untuk mengekstrak proses bisnis riil di Sakamoto Center (khususnya cabang JMC Kopo TKI serta penyelarasan dengan cabang KBP) guna mentransformasikan sistem administrasi dan pelaporan manual (yang saat ini bertumpu pada spreadsheet Excel, lembar fisik, dan chat WhatsApp perorangan) menjadi **Aplikasi Web Pelaporan Belajar Terpadu (*Parent Progress Report Web App*)**.

### Poin-Poin Kesepakatan Kunci:
1. **Model Pelaporan Dua Jalur (*Dual-Track Reporting*)**:
   - **Laporan Per-Buku / Progres Cepat (*Per-Book Progress Report*)**: Diperbarui seketika setiap kali anak menuntaskan satu modul buku (termasuk nilai **Evaluasi Hasil Belajar / EHB** kuantitatif berskala 0–100, KKM 70).
   - **Laporan Bulanan (*Monthly Comprehensive Report*)**: Rekapitulasi performa bulanan mencakup soft-skills (pemahaman materi, kemandirian, fokus & ketelitian, pemahaman instruksi), kehadiran, dan narasi evaluasi guru.
2. **Kapasitas & Penjadwalan Berbasis Guru**:
   - Kapasitas kelas dibatasi **maksimal 5 siswa per sesi per guru** (1 jam per sesi, 11:00–18:00 WIB di hari kerja, 09:00–14:00 WIB di Sabtu).
   - Penjadwalan bersifat *teacher-centric*: siswa memilih guru terlebih dahulu, baru memilih slot waktu kosong milik guru tersebut.
   - Hak reschedule siswa dibatasi maksimal 2 kali per bulan.
3. **Master Data Kurikulum & Modul**:
   - Kurikulum Sakamoto berbasis serial buku berjenjang (SD: ~15 buku per tahun, TK: 35 buku, total koleksi >90 modul dengan kode unik seperti WHN/Whole Number, SHP/Shapes, dll.).
   - Tidak ada penurunan kelas (*downgrade grade* formal), namun buku awal disesuaikan dengan hasil Ujian Penempatan Tingkat (UPT).
4. **Sertifikasi Tingkat & Sistem Kupon**:
   - Syarat sertifikat grade SD: Minimal **8 Kupon** (1 bulan bayar normal = 1 kupon; 1 paket kursus = 1 kupon) dan tuntas minimal **10 buku reguler + 1 buku bintang**.
5. **Gamifikasi & Poin Hadiah**:
   - Pencatatan poin harian (pakai baju seragam Sakamoto = +3 poin, mengerjakan 1 lembar latihan benar = +1 poin) yang dapat dipantau oleh orang tua dan ditukar hadiah.
6. **Harmonisasi Standar Pelaporan**:
   - Menyatukan format pelaporan antara cabang JMC Kopo TKI dan KBP menjadi satu format digital standar.

---

## 🕒 Rincian Pembahasan Rapat per Topik & Timeline Rekaman YouTube

Berikut adalah notulensi mendalam untuk setiap babak diskusi, dilengkapi tautan video YouTube dengan parameter waktu (*appended timeline*) agar dapat diverifikasi secara langsung pada rekaman:

```
Tautan Format Video: https://www.youtube.com/watch?v=4crYzEHxrj0&t=<waktu>
```

---

### 1. Pembukaan, Alur Registrasi Siswa Baru & Ujian Penempatan Tingkat (UPT)
* **Timeline Video**: [`00:00` s.d. `04:15`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=0m00s)
* **Tautan Langsung**:
  * [`00:10`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=0m10s) — Pembukaan dan inisiasi simulasi alur pendaftaran orang tua siswa baru.
  * [`01:01`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1m01s) — Cakupan jenjang siswa: TK, SD (mayoritas terbesar), dan SMP.
  * [`01:48`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1m48s) — Penjelasan Ujian Penempatan Tingkat (UPT).
  * [`03:00`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=3m00s) — Penentuan titik mulai buku (*starting book*) berdasarkan hasil UPT.

#### Konteks & Diskusi:
* Jeff memulai sesi wawancara dengan skenario simulasi: seorang orang tua datang ke Sakamoto TKI mendaftarkan dua orang anak (satu siswa kelas 4 SD, satu siswa TK).
* Vanny menjelaskan bahwa jenjang yang dilayani adalah TK, SD, dan SMP. Mayoritas murid berada di tingkat SD.
* **Kebijakan Ujian Penempatan Tingkat (UPT)**:
  * Siswa yang masuk di awal semester atau pertengahan semester wajib mengikuti UPT untuk mendiagnosis pemahaman matematika dan konsep logika dasarnya.
  * Pengecualian: Jika guru/admin sudah mengetahui sejak awal bahwa konsep dasar anak memang lemah, anak tidak perlu UPT dan langsung diarahkan mulai dari buku pertama pada jenjangnya.
  * Jika siswa masuk di semester 2 atau merupakan siswa lanjutan, siswa langsung mengikuti susunan buku yang sedang berjalan.
  * Walaupun dua siswa sama-sama duduk di kelas 4 SD di sekolah formalnya, titik mulai bukunya di Sakamoto bisa berbeda (misalnya siswa A mulai dari buku 1, siswa B langsung meloncat ke buku 6 karena lulus UPT).

#### Kesepakatan & Implikasi Sistem:
* Sistem wajib menyimpan data **School Grade** (kelas sekolah formal) dan **Current Module/Level** secara terpisah, karena progres kurikulum Sakamoto bersifat mandiri sesuai kemampuan individu siswa.
* Kebutuhan pencatatan status UPT pada saat pendaftaran (Tanggal UPT, Hasil UPT, Rekomendasi Buku Mulai).

---

### 2. Struktur Kurikulum, Katalog Buku & Kodefikasi Modul Sakamoto
* **Timeline Video**: [`04:16` s.d. `10:02`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=4m16s)
* **Tautan Langsung**:
  * [`04:47`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=4m47s) — Struktur 15 buku per grade SD dan ketiadaan sistem tinggal kelas (*no downgrade*).
  * [`05:38`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=5m38s) — Jumlah buku jenjang TK (35 buku) dan SD (total ~90 buku untuk 6 grade).
  * [`06:16`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=6m16s) — Penjelasan fisik buku, kode warna cover per kelas (Kelas 1 Hijau, Kelas 3 Merah, Kelas 4 Kuning).
  * [`07:06`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=7m06s) — Satu buku fokus pada satu topik bahasan spesifik (misal Whole Number).
  * [`07:31`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=7m31s) — Penjelasan susunan penomoran buku dari Sakamoto Pusat (misal Whole Number 1–15 untuk Kelas 1, 16–30 untuk Kelas 2, 34 untuk Kelas 4).
  * [`09:07`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=9m07s) — Kode singkatan modul (WHN = Whole Number, SHP = Shapes, Length, Graphs).

#### Konteks & Diskusi:
* Vanny memperlihatkan sampel buku fisik Sakamoto:
  * Setiap grade SD memiliki warna cover yang seragam dan khas (Kelas 1: Hijau, Kelas 3: Merah, Kelas 4: Kuning, dsb.).
  * Setiap jenjang SD ditargetkan menyelesaikan rata-rata 15 buku dalam 1 tahun. Jika anak belum mampu, tidak ada paksaan (diselesaikan sesuai kapasitas anak).
  * Tidak ada penurunan kelas (*downgrade grade*). Jika anak kelas 4 mengalami kesulitan pada UPT, mereka tetap memegang kurikulum tingkat 4 tetapi memulai dari buku awal tingkat 4, bukan diturunkan ke buku kelas 3.
  * Setiap buku difokuskan pada satu topik inti dengan variasi soal logika bertingkat.
  * Kode buku berasal dari pusat: nama materi + nomor urut serial (misal `Whole Number 34`, disingkat `WHN 34`; `Shapes` disingkat `SHP`).

#### Kesepakatan & Implikasi Sistem:
* Diperlukan tabel master data kurikulum yang solid: `curriculum_levels`, `books` (dengan atribut: `book_code`, `subject_code`, `book_number`, `grade_level`, `topic_title`, `cover_color_theme`).
* Sistem harus mendukung pencarian dan pengelompokan buku berdasarkan kode singkatan (`WHN`, `SHP`, dll.).

---

### 3. Dinamika Pembelajaran Siswa, Kategori Buku & Kecepatan Belajar (*Learning Pace*)
* **Timeline Video**: [`10:03` s.d. `17:15`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=10m03s)
* **Tautan Langsung**:
  * [`10:23`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=10m23s) — Kebutuhan berbagi data master buku melalui Google Drive / Excel.
  * [`11:38`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=11m38s) — Buku TK terbagi atas *Fun Book* dan *Serious Book*.
  * [`12:10`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=12m10s) — Fokus pembelajaran: satu pertemuan fokus pada satu buku hingga tuntas bertahap.
  * [`12:38`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=12m38s) — Alur modul TK: 4 *Fun Book* pertama di 2.5 bulan pertama, baru ke *Serious Book*.
  * [`12:55`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=12m55s) — Syarat Buku Bintang (*Star Book*): anak minimal menyelesaikan 10 buku reguler dengan baik.
  * [`13:52`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=13m52s) — Kasus akselerasi: Siswa kelas 3 SD yang cepat bisa melompat mempelajari buku tingkat kelas 4.
  * [`15:45`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=15m45s) — Variasi kecepatan belajar (*learning pace*): ada siswa yang lambat (>1 bulan per buku), ada yang cepat (2–3 buku per bulan).

#### Konteks & Diskusi:
* Dalam setiap sesi bimbingan, siswa fokus pada satu buku tertentu, bukan mencampur berbagai buku sekaligus. Jika hari ini anak hanya menyelesaikan 2 lembar, pertemuan berikutnya tetap melanjutkan buku yang sama sampai selesai.
* **Kategori Buku Khusus**:
  * **TK**: Memiliki 5 *Fun Book* untuk pengenalan motorik dan logika dasar (dikerjakan sekitar 2,5 bulan), kemudian dilanjutkan dengan *Serious Book*.
  * **Buku Bintang (*Star Book*)**: Merupakan buku materi pengayaan tingkat lanjut dengan soal logika yang lebih sulit. Hanya diberikan jika siswa telah berhasil menyelesaikan minimal 10 buku reguler.
* **Akselerasi Belajar**:
  * Tingkat kemampuan anak di Sakamoto diukur dari **buku yang sedang dikonsumsinya**, bukan semata-mata usia sekolahnya.
  * Anak kelas 3 SD yang cerdas dan cepat bisa melahap buku kelas 4. Sebaliknya, anak yang terlambat bisa memerlukan waktu lebih lama dari 1 bulan untuk 1 buku.

#### Kesepakatan & Implikasi Sistem:
* Status buku pada siswa perlu dicatat secara granular: `IN_PROGRESS`, `COMPLETED`, `REVIEWING`.
* Desain database harus memungkinkan seorang siswa mengambil buku di luar tingkat kelas sekolah formalnya tanpa memblokir sistem (*flexible book assignment*).

---

### 4. Master Data Siswa, Opsi Bahasa Pengantar & Struktur Tarif Kursus
* **Timeline Video**: [`17:16` s.d. `22:40`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=17m16s)
* **Tautan Langsung**:
  * [`17:41`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=17m41s) — Sistem presensi mandiri saat ini dan kebutuhan ortu melihat sisa pertemuan bulanan.
  * [`18:30`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=18m30s) — Komponen data siswa yang diinput Dina di Excel (NIS, Nama, TTL, Jenis Kelamin, Sekolah, Bahasa, Tipe Kelas, Data Ortu).
  * [`18:48`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=18m48s) — Pilihan bahasa pengantar materi: Bahasa Indonesia vs. English Version.
  * [`19:14`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=19m14s) — Kelas Reguler vs. Kelas *Happy Hour* (kelas sore pukul 17:00–18:00 WIB harga promo).
  * [`20:07`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=20m07s) — Mekanisme invoice tagihan berkala (paket 1 bulan, 3 bulan, 6 bulan, 1 tahun).
  * [`21:47`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=21m47s) — Rincian harga kursus: TK/SD Indonesia (Rp650.000), English (Rp750.000); SMP Indonesia (Rp750.000), English (Rp850.000).

#### Konteks & Diskusi:
* Dina menjelaskan data siswa yang selama ini dikelola di lembar Excel mencakup:
  * NIS (Nomor Induk Siswa Sakamoto).
  * Nama Lengkap, Tanggal Lahir, Jenis Kelamin.
  * Asal Sekolah Formal.
  * Bahasa Pengantar (*Language Version*): Tersedia **Bahasa Indonesia** atau **English**.
  * Tipe Kelas: **Reguler** atau **Happy Hour** (promo kelas sore pukul 17:00–18:00 WIB dengan harga lebih ekonomis).
  * Nama Orang Tua, Nomor WhatsApp / Kontak.
* **Struktur Biaya Kursus**:
  * TK dan SD (Bahasa Indonesia): Rp650.000 / bulan.
  * TK dan SD (English): Rp750.000 / bulan.
  * SMP (Bahasa Indonesia): Rp750.000 / bulan.
  * SMP (English): Rp850.000 / bulan.
  * Seluruh biaya kursus sudah mencakup biaya modul buku (tidak ada pungutan biaya buku terpisah). Pengecualian terjadi jika siswa berpindah versi pengantar dari Bahasa Indonesia ke English.
  * Metode pembayaran: Tersedia paket bulanan, paket 3 bulan, 6 bulan, hingga tahunan.

#### Kesepakatan & Implikasi Sistem:
* Skema tabel `students` wajib mencakup kolom `language_preference` (`ID` atau `EN`), `enrollment_type` (`REGULAR` atau `HAPPY_HOUR`), serta relasi ke tabel `parents`.
* Sistem portal orang tua perlu menampilkan sisa kuota pertemuan bulanan (dari 8 sesi standar) dan status paket aktif.

---

### 5. Manajemen Jadwal, Kapasitas Kelas (Maks. 5 Siswa), Ruangan & Reschedule
* **Timeline Video**: [`22:41` s.d. `28:20`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=22m41s)
* **Tautan Langsung**:
  * [`22:58`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=22m58s) — Alur plotting jadwal di Excel dan logika deteksi slot penuh (*auto-detect full*).
  * [`23:42`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=23m42s) — Jam operasional kelas: Senin–Jumat 11:00–18:00 (kelas terakhir 17:00), Sabtu 09:00–14:00 (kelas terakhir 13:00).
  * [`24:18`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=24m18s) — Kebutuhan reminder tagihan & jadwal (diskusi opsi WhatsApp gateway vs portal web).
  * [`25:56`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=25m56s) — Aturan toleransi reschedule: maksimal 2 kali per bulan dengan persetujuan admin.
  * [`26:46`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=26m46s) — **Aturan Kapasitas**: Satu kelas maksimal 5 anak per sesi (durasi 1 jam).
  * [`27:26`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=27m26s) — Jam istirahat guru pukul 12:00–13:00 WIB (tidak ada kelas).
  * [`28:20`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=28m20s) — Fasilitas fisik Sakamoto TKI: 5 ruangan (1 ruangan TK, 4 ruangan SD) yang dapat berjalan paralel.

#### Konteks & Diskusi:
* Setiap sesi berlangsung selama 1 jam. Standar belajar siswa adalah 2 sesi seminggu (total 8 pertemuan per bulan).
* Batas kuota kelas sangat ketat: **Maksimal 5 siswa per sesi per guru**. Jika slot sudah berisi 5 anak, sistem harus otomatis menandai slot tersebut penuh (*full*).
* Hari Senin–Jumat kelas berlangsung dari pukul 11:00 s.d. 18:00 WIB (dengan jeda istirahat pukul 12:00–13:00 WIB). Hari Sabtu berlangsung setengah hari (09:00 s.d. 14:00 WIB).
* **Kebijakan Reschedule**:
  * Diberikan toleransi maksimal **2 kali reschedule dalam 1 bulan** (misalnya karena anak sakit).
  * Orang tua wajib berkoordinasi dengan admin melalui WhatsApp untuk mencari slot yang masih memiliki kursi kosong (<5 siswa).

#### Kesepakatan & Implikasi Sistem:
* Validasi sistem: Form pendaftaran dan jadwal harus memvalidasi kapasitas `MAX_CAPACITY = 5` per slot guru secara otomatis.
* Diperlukan fitur pelacakan kuota reschedule per siswa per bulan kalender.

---

### 6. Penugasan Guru, Pembagian Jenjang Belajar & Alur Pemilihan Jadwal
* **Timeline Video**: [`28:21` s.d. `33:25`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=28m21s)
* **Tautan Langsung**:
  * [`28:47`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=28m47s) — Penghitungan kapasitas berbasis alokasi guru (*teacher-centric allocation*).
  * [`29:42`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=29m42s) — Spesialisasi guru (Guru A mengajar kelas 1–2, Guru B mengajar kelas 3–4, Guru C mengajar kelas 5–SMP).
  * [`30:04`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=30m04s) — Kebutuhan akses Admin untuk merombak penugasan guru terhadap siswa (*re-assign teacher*).
  * [`30:41`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=30m41s) — Komposisi staf pengajar di TKI: 4 guru (termasuk 1 guru baru tahap training).
  * [`31:19`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=31m19s) — Alasan pemisahan kelas: anak kelas 1 tidak kondusif digabung dengan kelas 6 di sesi yang sama.
  * [`31:39`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=31m39s) — **Alur Booking Siswa Baru**: Orang tua deal dengan admin terlebih dahulu mengenai guru yang cocok, baru memilih jadwal slot guru tersebut.

#### Konteks & Diskusi:
* Di Sakamoto TKI terdapat 4 orang guru. Masing-masing guru memiliki pembagian kelompok jenjang tertentu agar suasana belajar kondusif (misalnya siswa SD kelas 1 tidak dicampur dalam satu meja dengan anak kelas 6).
* Anak TK belajar di ruangan terpisah dengan guru spesialis TK.
* **Alur Booking Kursus Siswa Baru**:
  * Orang tua baru **TIDAK BISA** langsung memilih sembarang jadwal di web.
  * Orang tua harus berkonsultasi dengan Vanny/Dina untuk menilai karakter anak.
  * Setelah ditentukan guru pembimbing yang cocok (misalnya Miss Marlin), barulah jadwal jam mengajar Miss Marlin yang masih memiliki kuota kosong ditawarkan kepada orang tua.

#### Kesepakatan & Implikasi Sistem:
* Hubungan antara guru dan siswa dimodelkan dalam penugasan aktif: `student_teacher_assignments`.
* Admin memiliki dashboard khusus untuk me-reassign siswa ke guru lain sewaktu-waktu terjadi pergantian jadwal atau rotasi internal.

---

### 7. Arsitektur Pelaporan Belajar: Laporan Per-Buku (*Per-Book*), EHB & Bulanan
* **Timeline Video**: [`33:26` s.d. `39:55`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=33m26s)
* **Tautan Langsung**:
  * [`33:38`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=33m38s) — Evaluasi sistem laporan bulanan manual saat ini.
  * [`33:52`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=33m52s) — Konsep **Laporan Per-Buku**: Orang tua ingin tahu update saat anak berpindah buku.
  * [`34:58`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=34m58s) — Penegasan beban guru: Guru **TIDAK SANGGUP** membuat laporan setiap pertemuan harian karena jadwal mengajar padat tanpa jeda istirahat ekstra.
  * [`35:32`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=35m32s) — Kesepakatan: Input laporan dilakukan saat siswa menuntaskan satu modul buku (*per-book update*).
  * [`36:45`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=36m45s) — **Evaluasi Hasil Belajar (EHB / Achievement Test)**: Lembar ujian evaluasi di akhir setiap buku.
  * [`37:59`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=37m59s) — **Standar KKM EHB = 70**: Nilai >= 70 boleh naik ke buku berikutnya; nilai < 70 harus mengulang bagian materi yang belum dikuasai (bukan 1 buku utuh).
  * [`39:15`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=39m15s) — Saat ini narasi per-buku dikirimkan guru secara manual via chat WhatsApp.

#### Konteks & Diskusi:
* Pembuatan rapor secara manual saat ini menjadi salah satu pekerjaan paling menyita waktu (*PR besar*) bagi para guru dan admin.
* Jeff mengusulkan apakah memungkinkan guru mengisi laporan di setiap akhir pertemuan (harian).
  * **Vanny menolak tegas**: Guru mengajar maraton dari pukul 11:00 hingga 18:00 tanpa jam luang di sela-sela kelas. Mengisi laporan harian di setiap sesi adalah hal yang mustahil dan akan memicu *burnout* atau komplain orang tua jika terlewat.
* **Solusi Pelaporan Disepakati**:
  1. **Laporan Per-Buku (*Per-Book Progress Report*)**: Diinput saat anak menuntaskan satu buku.
  2. **Evaluasi Hasil Belajar (EHB)**: Di lembar akhir setiap buku terdapat tes EHB. Guru menginput nilai angka kuantitatif (0–100).
  3. KKM bernilai 70. Jika nilai siswa di bawah 70, siswa mengulang materi latihan yang salah, bukan mengulang seluruh isi buku dari awal.
  4. Lembar fisik EHB disimpan di center untuk arsip ke pusat Sakamoto, sedangkan nilai dan catatan evaluasinya ditampilkan kepada orang tua melalui aplikasi.

#### Kesepakatan & Implikasi Sistem:
* Tabel transaksi laporan buku: `student_book_reports` (menyimpan: `student_id`, `book_id`, `completion_date`, `ehb_score`, `is_passed`, `teacher_notes`, `status`).
* Tampilan portal orang tua menampilkan linimasa (*timeline*) riwayat buku yang telah diselesaikan anak beserta nilai EHB dan uraian perkembangannya.

---

### 8. Sistem Sertifikasi Tingkat, Kupon Pembayaran & Potensi Asistensi AI
* **Timeline Video**: [`39:56` s.d. `45:30`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=39m56s)
* **Tautan Langsung**:
  * [`40:02`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=40m02s) — Syarat Sertifikat Tingkat: Minimal 8 bulan / **8 kupon pembayaran** dan tuntas 11–12 buku.
  * [`40:55`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=40m55s) — Perhitungan kupon dihitung per tingkat/grade (reset saat naik grade).
  * [`41:37`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=41m37s) — Sertifikat diterbitkan resmi setahun sekali oleh Sakamoto Indonesia (Pusat).
  * [`42:03`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=42m03s) — Nilai/predikat sertifikat dipengaruhi oleh pencapaian buku (misal berhasil menuntaskan Buku Bintang).
  * [`43:24`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=43m24s) — Pelaporan bulanan tetap wajib untuk melihat perkembangan anak secara berkesinambungan.
  * [`45:00`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=45m00s) — **Ide Inovasi Jeff**: Penggunaan AI untuk mengagregasi catatan-catatan per-buku menjadi draf narasi kesimpulan rapor bulanan (*AI-assisted monthly evaluation generator*).

#### Konteks & Diskusi:
* **Ketentuan Sertifikasi Grade SD**:
  * Sertifikat resmi dikeluarkan oleh kantor pusat Sakamoto Indonesia setahun sekali.
  * Syarat mutlak: Siswa harus mengumpulkan minimal **8 Kupon** dalam satu tingkat DAN menyelesaikan minimal **10 buku reguler + 1 buku bintang** (total 11–12 buku).
  * 1 kupon didapat dari 1 paket pembayaran bulanan normal (8 sesi). Jika seorang anak sangat cepat dan menyelesaikan 12 buku dalam 4 bulan, ia tetap belum berhak mendapat sertifikat karena syarat 8 kupon belum terpenuhi.
  * Penghitungan kupon dihitung ulang (*reset*) setiap kali anak naik ke jenjang kelas baru.
* **Pemanfaatan AI untuk Meringankan Guru**:
  * Jeff mengusulkan fitur AI: Guru cukup mencatat poin-poin capaian dan kendala di setiap buku. Di akhir bulan, sistem akan memanfaatkan AI (*Large Language Model*) untuk mengompilasikan catatan-catatan tersebut menjadi paragraf narasi evaluasi bulanan yang santun, profesional, dan siap ditinjau guru sebelum dipublikasikan ke orang tua.
  * Vanny menyambut baik ide ini karena akan memangkas beban mengetik manual para guru secara signifikan.

#### Kesepakatan & Implikasi Sistem:
* Pemodelan basis data kupon: `student_coupon_ledger` (melacak akumulasi kupon per grade).
* Progress tracker sertifikasi di portal siswa: `certification_progress` (menampilkan progres buku: misal 8/10 reguler, 1/1 bintang; dan progres kupon: misal 6/8 kupon).
* Perencanaan modul AI generator untuk draf narasi evaluasi bulanan (*roadmap MVP*).

---

### 9. Rubrik Aspek Penilaian Soft Skills & Standarisasi Cabang (TKI vs KBP)
* **Timeline Video**: [`45:31` s.d. `52:25`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=45m31s)
* **Tautan Langsung**:
  * [`46:58`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=46m58s) — Pembahasan 4 aspek penilaian karakter/soft skills (skala bintang 1–5).
  * [`47:20`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=47m20s) — Cara guru mengobservasi aspek (misal nilai 90, sisa 10 dicek apakah faktor ketelitian atau pemahaman soal).
  * [`48:01`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=48m01s) — Rating ketelitian jarang diberi bintang 5 penuh karena anak sering ceroboh (*careless*).
  * [`48:29`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=48m29s) — Perbandingan format TKI vs format KBP (sampel [David Prasaja Yunus.md](file:///home/albertus/sandbox/Sakamoto%20Vanny/David%20Prasaja%20Yunus.md) vs [Alhanan Dzikri Ataki.md](file:///home/albertus/sandbox/Sakamoto%20Vanny/Alhanan%20Dzikri%20Ataki.md)).
  * [`50:23`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=50m23s) — **Keputusan Format Nilai**: Untuk buku SD menggunakan **Nilai Angka (0–100)**; skala bintang hanya untuk aspek bulanan.
  * [`51:09`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=51m09s) — Jenjang TK menggunakan skala bintang (1–5) karena tidak ada ujian tertulis formal.
  * [`51:45`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=51m45s) — **Keputusan Standarisasi**: Format penilaian antara KBP dan TKI disatukan (*disamakan*) agar seragam.

#### Konteks & Diskusi:
* Jeff dan Vanny membandingkan dua format laporan yang saat ini digunakan di KBP dan TKI:
  * Di TKI (sampel Hanan): Menggunakan 4 aspek: **Pemahaman Materi**, **Kemandirian**, **Fokus & Ketelitian**, dan **Memahami Instruksi**, disertai contoh studi kasus kesalahan soal.
  * Di KBP (sampel David): Menggunakan metrik ringkas: *Modules Completed*, *Learning Pace*, *Attendance*, *Overall Achievement*, *Independence*, dan *Mastery Level*.
* **Keputusan Format Penilaian yang Disepakati**:
  1. Untuk penilaian buku pada jenjang SD: Menggunakan **Nilai Angka Kuantitatif (0–100)** yang berasal dari nilai tes EHB riil, bukan bintang, agar lebih mudah dipahami orang tua seperti halnya nilai rapor sekolah.
  2. Untuk jenjang TK: Tetap menggunakan **Skala Bintang (1–5)** karena anak usia TK tidak mengikuti ujian tertulis EHB.
  3. Untuk rapor bulanan: 4 Aspek karakter (Pemahaman Materi, Kemandirian, Fokus & Ketelitian, Memahami Instruksi) dinilai menggunakan skala 1–5 bintang ditambah catatan khusus.
  4. Vanny memutuskan untuk menyelaraskan kedua center (TKI dan KBP) ke dalam standar sistem yang sama ini.

#### Kesepakatan & Implikasi Sistem:
* Database master aspek: `assessment_aspects` dengan tabel transaksi `report_aspect_ratings`.
* Formulir penilaian dinamis menyesuaikan jenjang: Jika siswa SD -> input skor EHB (angka); jika siswa TK -> input rating bintang.

---

### 10. Manajemen Peran Pengguna (RBAC) & Akses Guru Pengganti (*Backup Teacher*)
* **Timeline Video**: [`52:26` s.d. `54:55`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=52m26s)
* **Tautan Langsung**:
  * [`52:32`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=52m32s) — Peran Admin: Mengelola data siswa, plotting guru, jadwal, presensi, dan invoice.
  * [`53:13`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=53m13s) — Peran Orang Tua: Akun untuk login melihat rapor dan kehadiran anak.
  * [`53:29`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=53m29s) — Tidak ada peran *Supervisor Guru* berjenjang di Sakamoto.
  * [`53:57`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=53m57s) — **Kebijakan Akses Guru Pengganti (*Backup*)**: Guru diizinkan dapat melihat seluruh murid di center agar saat menggantikan guru yang berhalangan/sakit, guru pengganti dapat mengetahui buku dan progres siswa yang dibackup.

#### Konteks & Diskusi:
* Jeff mengonfirmasi struktur otorisasi dan peran pengguna (*Role-Based Access Control*):
  * **Super Admin / Owner (Vanny)**: Akses konfigurasi menyeluruh, analitik, dan kontrol multi-cabang.
  * **Admin Operasional (Dina)**: Manajemen master data, entri siswa, pemetaan guru-murid, presensi, pencatatan paket/kupon.
  * **Guru Pembimbing (Teacher)**: Menginput nilai EHB per buku, rating aspek bulanan, dan catatan perkembangan.
  * **Orang Tua / Siswa**: Mengakses dashboard rapor, riwayat nilai, sisa kuota pertemuan, dan total poin hadiah.
* **Hak Akses Antara Guru**:
  * Awalnya dipertimbangkan apakah guru hanya bisa melihat murid bimbingannya sendiri.
  * Vanny mengklarifikasi bahwa pada praktiknya sering terjadi situasi guru berhalangan hadir dan harus digantikan oleh guru lain (*backup teacher*).
  * Oleh karena itu, antarmuka guru tetap mengutamakan daftar murid binaannya, namun guru diberikan kewenangan untuk mencari dan melihat riwayat belajar seluruh murid center untuk keperluan mengajar cadangan (*backup*).

#### Kesepakatan & Implikasi Sistem:
* Implementasi RBAC: Peran `ADMIN`, `TEACHER`, `PARENT`.
* Pada tampilan Guru (*Teacher Portal*), dibuat filter default *"Siswa Bimbingan Saya"*, dengan opsi pencarian *"Semua Siswa Center (Mode Backup)"*.

---

### 11. Fitur Gamifikasi: Poin Kehadiran, Seragam & Prestasi Harian
* **Timeline Video**: [`54:56` s.d. `57:30`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=54m56s)
* **Tautan Langsung**:
  * [`55:02`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=55m02s) — **Aturan Poin Hadiah**: Memakai baju seragam Sakamoto = +3 poin; menyelesaikan 1 lembar latihan benar = +1 poin.
  * [`55:16`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=55m16s) — Kebutuhan orang tua memantau akumulasi poin anak untuk ditukarkan hadiah fisik.
  * [`56:39`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=56m39s) — Kecepatan maksimal anak: Rata-rata 1–3 buku per bulan (belum pernah ada yang menembus 10 buku per bulan).
  * [`57:37`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=57m37s) — Biaya modul buku gratis (*sudah include kursus*).

#### Konteks & Diskusi:
* Sakamoto memiliki program gamifikasi yang sangat disukai anak-anak dan dipantau oleh orang tua: **Sistem Poin Hadiah**.
* Poin diberikan setiap sesi pertemuan:
  * Siswa datang mengenakan kaos/seragam resmi Sakamoto: Mendapatkan **3 poin**.
  * Siswa mengerjakan lembar latihan dengan benar: Mendapatkan **1 poin per lembar**.
* Poin ini diakumulasikan sepanjang waktu dan dapat ditukarkan dengan beragam hadiah menarik yang disediakan di center.
* Orang tua sering kali menanyakan jumlah poin anaknya ke admin karena anak-anak sangat antusias menukar hadiah.

#### Kesepakatan & Implikasi Sistem:
* Fitur pencatatan poin: Tabel `student_reward_points` (menyimpan: `student_id`, `date`, `uniform_points`, `worksheet_points`, `total_points`, `redeemed_points`, `balance`).
* Tampilan kartu *Reward Points* di halaman utama portal orang tua.

---

### 12. Presensi Siswa, Komunikasi Ortu & Pembayaran Paket Kursus Ganda
* **Timeline Video**: [`57:31` s.d. `64:30`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=57m31s)
* **Tautan Langsung**:
  * [`58:11`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=58m11s) — Kasus paket intensif: Siswa mengambil 2 paket dalam 1 bulan (12–16 sesi pertemuan).
  * [`58:57`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=58m57s) — Presensi siswa dicatat oleh Admin (Dina).
  * [`59:26`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=59m26s) — Tidak perlu fitur upload foto bukti kehadiran siswa.
  * [`60:05`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h00m05s) — Pengingat keterlambatan anak (15 menit) dan info penjemputan dikelola manual oleh Admin via WhatsApp, tidak perlu dimasukkan ke sistem web.
  * [`61:33`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h01m33s) — Pencatatan pembayaran berfokus pada **jumlah paket dan periode bulan**, bukan nominal rupiah di rapor.
  * [`63:35`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h03m35s) — Kasus siswa menambah paket di tengah bulan berjalan (misal anak sangat rajin mengambil 2 jam per sesi sehingga kuota 8 pertemuan habis dalam 2 minggu).
  * [`64:03`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h04m03s) — Kebutuhan sistem mendukung entri multi-paket dalam satu bulan kalender yang sama.

#### Konteks & Diskusi:
* **Presensi & Komunikasi**:
  * Pencatatan kehadiran (*attendance*) dilakukan oleh Admin (Dina) dengan mencentang kehadiran di dashboard. Tidak memerlukan bukti foto kehadiran.
  * Notifikasi keterlambatan atau kesiapan penjemputan tetap dilakukan Admin secara manual via WhatsApp pribadi, sehingga tidak perlu membangun fitur otomatisasi SMS/WA gateway yang rumit pada fase MVP.
* **Dinamika Paket Kursus & Kupon**:
  * Paket standar adalah 1 paket = 8 pertemuan (1 kupon).
  * Terdapat kasus anak yang sangat antusias dan hadir 2 jam sekaligus setiap sesi, sehingga kuota 8 pertemuan habis dalam 2 minggu. Orang tua kemudian membayar paket kedua di bulan yang sama.
  * Dina meminta agar sistem mendukung entri berulang di bulan yang sama (misalnya: Oktober Paket 1, lalu pertengahan Oktober diinput lagi Paket 2), dan sistem secara otomatis menghitung akumulasi 2 kupon untuk bulan tersebut.

#### Kesepakatan & Implikasi Sistem:
* Modul presensi admin: Tampilan kalender presensi harian per sesi kelas.
* Modul paket/pembayaran admin: `student_enrollment_packages` dengan pencatatan `package_count` dan perhitungan kupon otomatis (`coupon_units`).

---

### 13. Kebijakan Cuti Siswa (*Leave of Absence*) & Siklus Tahun Ajaran
* **Timeline Video**: [`64:31` s.d. `67:36`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h04m31s)
* **Tautan Langsung**:
  * [`64:55`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h04m55s) — Siklus tahun ajaran sertifikasi Sakamoto dihitung dari **Juli s.d. Juni tahun berikutnya**.
  * [`65:40`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h05m40s) — Perhitungan kupon siswa yang baru mendaftar di tengah tahun ajaran.
  * [`66:32`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h06m32s) — **Aturan Cuti Siswa (*Leave of Absence*)**: Siswa libur 1 bulan penuh, status siswa cuti.
  * [`67:23`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h07m23s) — Biaya administrasi cuti: Siswa tetap membayar Rp100.000 / bulan untuk menjaga keaktifan nomor anggota di kantor pusat.
  * [`67:26`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h07m26s) — Bulan cuti **TIDAK DIHITUNG** sebagai kupon sertifikat.

#### Konteks & Diskusi:
* **Tahun Ajaran Sertifikasi**:
  * Periode akumulasi sertifikasi di Sakamoto berjalan dari bulan **Juli hingga Juni tahun berikutnya** (siklus 12 bulan).
  * Siswa yang baru bergabung di bulan Oktober secara matematis hanya memiliki sisa 9 bulan kalender. Namun, jika siswa mengambil paket ganda (lebih rajin belajar), ia tetap bisa mengejar minimal 8 kupon sebelum bulan Juni dan berhak memperoleh sertifikat.
* **Kebijakan Cuti Siswa**:
  * Jika siswa berhalangan belajar selama 1 bulan penuh (misalnya liburan keluarga panjang atau urusan sekolah), orang tua dapat mengajukan cuti.
  * Biaya cuti adalah **Rp100.000 per bulan** sebagai biaya pemeliharaan nomor keanggotaan aktif ke Sakamoto Pusat.
  * Selama berstatus cuti, tidak ada penerbitan laporan belajar, dan bulan tersebut **tidak menghasilkan kupon sertifikasi**.

#### Kesepakatan & Implikasi Sistem:
* Status keanggotaan siswa: `ACTIVE`, `ON_LEAVE` (Cuti), `GRADUATED`, `INACTIVE`.
* Validasi sertifikat: Filter kalkulasi kupon mengabaikan bulan yang bertanda status `ON_LEAVE`.

---

### 14. Penutup, Komitmen Harmonisasi TKI-KBP & Langkah Tindak Lanjut (*Action Items*)
* **Timeline Video**: [`67:37` s.d. `68:41`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h07m37s)
* **Tautan Langsung**:
  * [`67:55`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h07m55s) — Komitmen Vanny untuk menyamakan sistem dan format penilaian antara cabang KBP dan TKI.
  * [`68:10`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h08m10s) — Permintaan data tindak lanjut dari Jeff (daftar master buku, contoh Excel siswa/ortu, blanko sertifikat).
  * [`68:34`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h08m34s) — Kesediaan Dina & Vanny mengirimkan berkas-berkas data pendukung.
  * [`68:41`](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h08m41s) — Penutupan sesi wawancara.

#### Konteks & Diskusi:
* Vanny menegaskan kembali keinginannya agar sistem ini menyeragamkan operasional dan standar penilaian antara cabang KBP dan JMC Kopo TKI.
* Jeff menyampaikan daftar kebutuhan data master yang perlu disiapkan oleh tim Sakamoto sebagai dasar pemodelan basis data dan pengisian data awal (*seeding*).
* Dina dan Vanny sepakat untuk mengirimkan data-data tersebut melalui Google Drive / WhatsApp.

---

## 🏗️ Matriks Kebutuhan Sistem & Pemodelan Arsitektur

Berdasarkan seluruh hasil wawancara, berikut adalah matriks kebutuhan teknis perangkat lunak yang disepakati:

### 1. Matriks Hak Akses Pengguna (Role-Based Access Control / RBAC)

| Modul / Fitur | Super Admin (Owner) | Admin Center (Dina) | Guru (Teacher) | Orang Tua (Parent) |
| :--- | :---: | :---: | :---: | :---: |
| **Manajemen Master Cabang & Kurikulum** | Full (CRUD) | View Only | View Only | No Access |
| **Pendaftaran & Master Siswa/Ortu** | Full (CRUD) | Full (CRUD) | View Only | View (Profil Sendiri) |
| **Plotting Jadwal & Kapasitas Kelas** | Full (CRUD) | Full (CRUD) | View (Jadwal Sendiri) | View (Slot Tersedia) |
| **Presensi Siswa Harian** | View / Edit | Full (Centang Presensi) | View Only | View (Riwayat Anak) |
| **Input Laporan Per-Buku & Nilai EHB** | View / Edit | View Only | Full (Input & Nilai) | View (Riwayat Nilai) |
| **Input Rating Aspek Bulanan & Narasi**| View / Edit | View Only | Full (Input & Draft) | View (Rapor Terbit) |
| **Pencatatan Poin Reward & Gamifikasi**| View / Edit | Full (CRUD) | Full (Input Sesi) | View (Total Poin) |
| **Pencatatan Paket Pembayaran & Cuti** | Full (CRUD) | Full (CRUD) | No Access | View (Status & Sisa Sesi)|
| **Pelacakan Kupon & Sertifikasi** | Full (CRUD) | Full (CRUD) | View Only | View (Progress Bar) |

---

### 2. Gambaran Skema Entitas Basis Data (Entity Relationship Hint)

```mermaid
erDiagram
    BRANCH ||--o{ ROOM : has
    BRANCH ||--o{ USER : employs
    BRANCH ||--o{ STUDENT : enrolls
    
    USER ||--o{ STUDENT_TEACHER : assigned_to
    STUDENT ||--o{ STUDENT_TEACHER : coached_by
    
    PARENT ||--o{ STUDENT : parents
    
    CURRICULUM_GRADE ||--o{ BOOK : contains
    
    STUDENT ||--o{ ENROLLMENT_PACKAGE : purchases
    ENROLLMENT_PACKAGE ||--o{ COUPON_LEDGER : generates
    
    STUDENT ||--o{ ATTENDANCE : attends
    
    STUDENT ||--o{ STUDENT_BOOK_PROGRESS : completes
    BOOK ||--o{ STUDENT_BOOK_PROGRESS : evaluated_in
    
    STUDENT ||--o{ MONTHLY_REPORT : receives
    MONTHLY_REPORT ||--o{ REPORT_ASPECT_RATING : evaluated_by
    
    STUDENT ||--o{ REWARD_POINT_LEDGER : earns
```

* **Master Data**: `branches`, `rooms`, `users`, `roles`, `curriculum_grades`, `books`, `assessment_aspects`.
* **Data Siswa & Ortu**: `parents`, `students`, `student_teacher_assignments`.
* **Operasional & Penjadwalan**: `class_schedules`, `class_sessions`, `attendances`, `reschedule_logs`.
* **Akademik & Pelaporan**: `student_book_progress` (EHB Score, completion date, notes), `monthly_reports`, `report_aspect_ratings`.
* **Finansial, Kupon & Gamifikasi**: `enrollment_packages`, `coupon_ledger`, `student_reward_points`.

---

### 3. Siklus Hidup Pelaporan (Report Lifecycle & Workflow)

```mermaid
flowchart LR
    A[Siswa Belajar Modul] --> B[Selesaikan Buku & Tes EHB]
    B --> C[Guru Input Nilai EHB & Catatan Buku]
    C --> D[Status Buku: COMPLETED]
    D --> E[Orang Tua Terima Notifikasi Progres Buku]
    
    D --> F[Akhir Bulan: Agregasi Capaian Buku]
    F --> G[Drafting Aspek Soft Skills & Narasi]
    G --> H{Gunakan AI Assistance?}
    H -- Ya --> I[AI Susun Draf Rangkuman]
    H -- Tidak --> J[Guru Tulis Manual]
    I --> K[Review & Finalisasi Guru]
    J --> K
    K --> L[Publikasikan Rapor Bulanan]
    L --> M[Orang Tua Akses Rapor & Cetak PDF]
```

---

## 📑 Tabel Indeks Navigasi Cepat Video YouTube (Video Timeline Index)

Untuk mempermudah peninjauan kembali cuplikan video rekaman, berikut adalah indeks penunjuk waktu cepat:

| Menit | Tautan Langsung ke YouTube | Topik / Pokok Bahasan Utama |
| :---: | :--- | :--- |
| `00:10` | [00:10](https://www.youtube.com/watch?v=4crYzEHxrj0&t=0m10s) | Pembukaan wawancara & skenario pendaftaran murid baru oleh Jeff |
| `01:01` | [01:01](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1m01s) | Demografi siswa Sakamoto (TK, mayoritas SD, SMP) |
| `01:48` | [01:48](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1m48s) | Kebijakan Ujian Penempatan Tingkat (UPT) untuk siswa baru |
| `03:00` | [03:00](https://www.youtube.com/watch?v=4crYzEHxrj0&t=3m00s) | Logika penentuan titik awal buku (*starting book*) tanpa diskriminasi kelas |
| `04:47` | [04:47](https://www.youtube.com/watch?v=4crYzEHxrj0&t=4m47s) | Target 15 buku per tahun untuk tingkat SD, tidak ada penurunan tingkat (*no downgrade*) |
| `05:38` | [05:38](https://www.youtube.com/watch?v=4crYzEHxrj0&t=5m38s) | Populasi buku: TK (35 buku), SD (~90 buku untuk 6 grade) |
| `06:16` | [06:16](https://www.youtube.com/watch?v=4crYzEHxrj0&t=6m16s) | Tampilan fisik buku & kode warna per grade (Hijau, Kuning, Merah) |
| `07:31` | [07:31](https://www.youtube.com/watch?v=4crYzEHxrj0&t=7m31s) | Kodefikasi nomor modul Whole Number (WHN 1–15, 16–30, 34) dari pusat |
| `09:07` | [09:07](https://www.youtube.com/watch?v=4crYzEHxrj0&t=9m07s) | Kode singkatan modul materi (WHN, SHP, Graphs, Length) |
| `11:38` | [11:38](https://www.youtube.com/watch?v=4crYzEHxrj0&t=11m38s) | Pembagian kategori buku TK: *Fun Book* dan *Serious Book* |
| `12:10` | [12:10](https://www.youtube.com/watch?v=4crYzEHxrj0&t=12m10s) | Pembelajaran fokus 1 buku per sesi sampai selesai bertahap |
| `12:55` | [12:55](https://www.youtube.com/watch?v=4crYzEHxrj0&t=12m55s) | Syarat mengambil Buku Bintang (*Star Book*): tuntas minimal 10 buku reguler |
| `13:52` | [13:52](https://www.youtube.com/watch?v=4crYzEHxrj0&t=13m52s) | Akselerasi belajar: Siswa kelas 3 SD melompat mengerjakan modul kelas 4 SD |
| `17:41` | [17:41](https://www.youtube.com/watch?v=4crYzEHxrj0&t=17m41s) | Kebutuhan orang tua melihat sisa kuota pertemuan bulanan (dari 8 sesi) |
| `18:30` | [18:30](https://www.youtube.com/watch?v=4crYzEHxrj0&t=18m30s) | Komponen master data siswa yang dicatat Admin Dina di Excel |
| `18:48` | [18:48](https://www.youtube.com/watch?v=4crYzEHxrj0&t=18m48s) | Pilihan bahasa pengantar: Versi Bahasa Indonesia vs Versi English |
| `19:14` | [19:14](https://www.youtube.com/watch?v=4crYzEHxrj0&t=19m14s) | Perbedaan kelas Reguler vs kelas promo *Happy Hour* (17:00–18:00 WIB) |
| `20:07` | [20:07](https://www.youtube.com/watch?v=4crYzEHxrj0&t=20m07s) | Pola pengiriman tagihan/invoice dan pencatatan pembayaran paket |
| `21:47` | [21:47](https://www.youtube.com/watch?v=4crYzEHxrj0&t=21m47s) | Struktur tarif SPP bulanan TK/SD/SMP untuk versi ID dan English |
| `23:42` | [23:42](https://www.youtube.com/watch?v=4crYzEHxrj0&t=23m42s) | Jam operasional center: Senin–Jumat 11:00–18:00 WIB, Sabtu 09:00–14:00 WIB |
| `25:56` | [25:56](https://www.youtube.com/watch?v=4crYzEHxrj0&t=25m56s) | Aturan toleransi reschedule: Maksimal 2x per bulan via konfirmasi admin |
| `26:46` | [26:46](https://www.youtube.com/watch?v=4crYzEHxrj0&t=26m46s) | **Batas kapasitas ruangan**: Maksimal 5 siswa per sesi per guru |
| `28:20` | [28:20](https://www.youtube.com/watch?v=4crYzEHxrj0&t=28m20s) | Fasilitas 5 ruangan Sakamoto TKI (1 ruangan TK, 4 ruangan SD) |
| `29:42` | [29:42](https://www.youtube.com/watch?v=4crYzEHxrj0&t=29m42s) | Spesialisasi pembagian jenjang asuhan per guru |
| `31:39` | [31:39](https://www.youtube.com/watch?v=4crYzEHxrj0&t=31m39s) | Alur registrasi: Deal guru dengan admin terlebih dahulu sebelum pilih jadwal |
| `33:52` | [33:52](https://www.youtube.com/watch?v=4crYzEHxrj0&t=33m52s) | Kebutuhan pembaruan status pergantian buku (*per-book update*) |
| `34:58` | [34:58](https://www.youtube.com/watch?v=4crYzEHxrj0&t=34m58s) | Guru tidak sanggup membuat laporan harian karena mengajar non-stop |
| `36:45` | [36:45](https://www.youtube.com/watch?v=4crYzEHxrj0&t=36m45s) | Evaluasi Hasil Belajar (EHB / Achievement Test) di akhir setiap modul |
| `37:59` | [37:59](https://www.youtube.com/watch?v=4crYzEHxrj0&t=37m59s) | Nilai kelulusan KKM EHB = 70; perbaikan hanya pada materi yang salah |
| `40:02` | [40:02](https://www.youtube.com/watch?v=4crYzEHxrj0&t=40m02s) | Syarat Sertifikat Tingkat: Minimal 8 kupon bayar + 11–12 buku tuntas |
| `41:37` | [41:37](https://www.youtube.com/watch?v=4crYzEHxrj0&t=41m37s) | Sertifikat resmi dari Sakamoto Pusat Indonesia diterbitkan setahun sekali |
| `45:00` | [45:00](https://www.youtube.com/watch?v=4crYzEHxrj0&t=45m00s) | Gagasan inovasi AI untuk mengompilasi draf narasi evaluasi bulanan |
| `46:58` | [46:58](https://www.youtube.com/watch?v=4crYzEHxrj0&t=46m58s) | Rubrik 4 aspek soft skills bulanan (Pemahaman, Kemandirian, Fokus, Instruksi) |
| `48:29` | [48:29](https://www.youtube.com/watch?v=4crYzEHxrj0&t=48m29s) | Perbandingan format laporan TKI (Hanan) dan KBP (David) |
| `50:23` | [50:23](https://www.youtube.com/watch?v=4crYzEHxrj0&t=50m23s) | Keputusan skor: Modul SD menggunakan **Nilai Angka**, TK menggunakan bintang |
| `51:45` | [51:45](https://www.youtube.com/watch?v=4crYzEHxrj0&t=51m45s) | Kesepakatan penyelarasan (*standardize*) format penilaian KBP dan TKI |
| `53:57` | [53:57](https://www.youtube.com/watch?v=4crYzEHxrj0&t=53m57s) | Hak akses antar guru untuk mendukung skenario guru pengganti (*backup teacher*) |
| `55:02` | [55:02](https://www.youtube.com/watch?v=4crYzEHxrj0&t=55m02s) | Gamifikasi poin reward: +3 poin pakai seragam, +1 poin per lembar benar |
| `58:11` | [58:11](https://www.youtube.com/watch?v=4crYzEHxrj0&t=58m11s) | Penanganan siswa yang mengambil paket ganda (12–16 pertemuan per bulan) |
| `58:57` | [58:57](https://www.youtube.com/watch?v=4crYzEHxrj0&t=58m57s) | Presensi dicatat oleh Admin Dina; tidak membutuhkan upload foto |
| `60:05` | [60:05](https://www.youtube.com/watch?v=1h00m05s) | Penanganan reminder keterlambatan & kepulangan secara manual oleh admin |
| `61:33` | [61:33](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h01m33s) | Fokus pencatatan pembayaran pada periode paket & kupon, bukan nilai rupiah |
| `63:35` | [63:35](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h03m35s) | Kasus siswa top-up paket di pertengahan bulan berjalan |
| `64:55` | [64:55](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h04m55s) | Siklus tahun ajaran sertifikasi: Juli hingga Juni tahun berikutnya |
| `66:32` | [66:32](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h06m32s) | Kebijakan cuti siswa (*leave of absence*): Biaya Rp100.000 / bulan, tanpa kupon |
| `67:55` | [67:55](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h07m55s) | Penegasan harmonisasi format pelaporan antara cabang TKI dan KBP |
| `68:10` | [68:10](https://www.youtube.com/watch?v=4crYzEHxrj0&t=1h08m10s) | Daftar berkas tindak lanjut yang diminta Jeff kepada pihak Sakamoto |

---

## ✅ Tindak Lanjut & Tanggung Jawab (*Action Items & Deliverables*)

| No | Tindakan / Kebutuhan Data | Penanggung Jawab (PIC) | Target Waktu | Keterangan & Bentuk Berkas |
| :---: | :--- | :---: | :---: | :--- |
| 1 | **Pengiriman Master Data Buku & Silabus** | Vanny / Dina | 1–2 Hari Kerja | Daftar kode buku (WHN, SHP, GRPH), nomor urut, tingkat grade, dan daftar isi per buku. |
| 2 | **Pengiriman Sampel Excel Siswa & Ortu** | Dina | 1–2 Hari Kerja | Template berkas Excel data siswa aktif saat ini untuk acuan format tabel pendaftaran. |
| 3 | **Pengiriman Contoh Fisik Blanko Sertifikat** | Vanny | Selesai (Diperlihatkan) | Sampel foto sertifikat resmi tingkat Sakamoto Indonesia. |
| 4 | **Penyusunan Entity Relationship Diagram (ERD)** | Jeff | 2–3 Hari Kerja | Perancangan skema database terintegrasi berdasarkan kebutuhan wawancara. |
| 5 | **Penyusunan Proposal & Wireframe UI MVP** | Jeff | 3–5 Hari Kerja | Dokumen arsitektur web app pelaporan, portal admin, portal guru, dan portal ortu. |
| 6 | **Konfirmasi Harmonisasi Format Laporan TKI & KBP**| Vanny & Jeff | Bersamaan dengan Desain UI | Finalisasi template rapor tunggal yang menggabungkan aspek EHB kuantitatif dan rubrik karakter. |

---

*Notulensi ini disusun secara komprehensif oleh Lead Developer (Jeff) untuk mendokumentasikan secara akurat seluruh kebutuhan klien (Vanny & Dina) sebagai acuan resmi perancangan dan implementasi perangkat lunak sistem pelaporan Sakamoto.*
