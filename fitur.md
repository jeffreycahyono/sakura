# 📋 Spesifikasi Fitur Sistem Pelaporan Belajar & Operasional Sakamoto
## Berdasarkan Wawancara Klien & Sampel Data Administrasi

Dokumen ini memetakan seluruh kebutuhan fitur perangkat lunak sistem pelaporan belajar dan operasional center Sakamoto. Pemetaan ini disusun secara komprehensif berdasarkan hasil wawancara mendalam bersama manajemen (*Center Owner & Director*) dan staf administrasi pada [Notulensi Wawancara (06-10-2026)](file:///home/albertus/sandbox/Sakamoto%20Vanny/client-interviews/2026-10-06-Minute-of-Meeting-Jeff-Vanny-Dina.md), serta verifikasi terhadap berkas data riil pada folder `excel-admin-samples` ([siswa.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/siswa.tsv), [EHB.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/EHB.tsv), [pembayaran-biaya-kursus-2026.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/pembayaran-biaya-kursus-2026.tsv), [invoice.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/invoice.tsv), [pelunasan.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/pelunasan.tsv), dan [get-student.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/get-student.tsv)).

---

## 📌 Ringkasan Arsitektur Peran Pengguna

Sistem dirancang untuk melayani 4 kelompok pengguna dengan batas wewenang yang terisolasi secara tegas (*Role-Based Access Control*):

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                 SISTEM SAKAMOTO WEB APP                                │
├────────────────────────┬────────────────────────┬───────────────────┬──────────────────┤
│   1. OWNER SAKAMOTO    │ 2. ADMIN CABANG        │ 3. GURU           │ 4. ORANG TUA     │
│   (Multi-Cabang)       │ (1 Orang per Cabang)   │ (Teacher)         │ (Parent)         │
│   • Kontrol Bisnis     • Operasional Harian     • Penilaian EHB     • Pantau Progres   │
│   • Mutu Kurikulum     • Pendaftaran & Siswa    • Rapor Bulanan     • Rapor & PDF A4   │
│   • Konsolidasi Finansial • Presensi & Kuota Sesi • AI Drafter Co-Pilot • Dompet Poin   │
│   • Audit Sertifikasi  • Billing & Invoice      • Backup Murid Lain • Tracking Kupon   │
└────────────────────────┴────────────────────────┴───────────────────┴──────────────────┘
```

---

## 1. Owner Sakamoto (Super Admin / Multi-Cabang)

> **Karakteristik Peran**: Pemilik bisnis (*Center Director / Franchisee*) yang mengelola lebih dari satu cabang (misalnya cabang JMC Kopo TKI dan cabang KBP). Memerlukan visibilitas tingkat tinggi terhadap performa bisnis, konsolidasi keuangan, pengawasan mutu pelaporan antar-cabang, serta tata kelola kurikulum dan sertifikasi resmi Sakamoto Indonesia.

### A. Manajemen Multi-Cabang (*Multi-Branch Management*)
1. **Peralihan Cabang (*Branch Switcher*)**:
   - Kemampuan berpindah konteks antar-cabang secara instan dalam satu sesi login tanpa logout.
   - Pilihan melihat data per cabang tunggal (Kopo TKI atau KBP) atau tampilan agregat seluruh cabang.
2. **Dashboard Eksekutif Konsolidasi Lintas Cabang**:
   - Metrik komparatif jumlah siswa aktif, siswa cuti (*on leave*), dan siswa tidak aktif per cabang.
   - Tingkat okupansi/utilisasi kapasitas kelas harian per cabang (monitoring beban ruangan dan kapasitas guru).
   - Rasio guru terhadap murid aktif di tiap cabang.
3. **Pengaturan Identitas & Legalitas Cabang**:
   - Konfigurasi profil masing-masing cabang: nama resmi, logo center, alamat, kontak WhatsApp layanan, nomor rekening bank penerima, dan jam operasional.
   - Manajemen aset tanda tangan digital *Center Director* dan stempel center untuk pengesahan resmi rapor PDF dan sertifikat.

### B. Standardisasi Kurikulum & Mutu Akademik Global
1. **Master Data Katalog Kurikulum Sakamoto**:
   - Pengelolaan katalog serial modul:
     - **TK**: 35 modul (*Fun Book* FB-1 s.d. FB-4 dan *Serious Book* seperti DC, CJ, SP, BBQ, dsb.).
     - **SD**: ~90 modul bertingkat dengan kode subjek resmi (`WHN`/Whole Number, `SHP`/Shapes, `MSR`/Measurement, `GRPH`/Graphs, `PER`/Percentage) dan **Buku Bintang (*Star Book*)**.
     - **SMP**: Kurikulum matematika logika SMP (G-7 s.d. G-9).
   - Penegakan standar ambang batas kelulusan modul: **KKM EHB = 70** kuantitatif.
2. **Standarisasi Format Pelaporan Tunggal (*Unified Report Template*)**:
   - Mengharmonisasi perbedaan format pelaporan cabang Kopo TKI (analisis kualitatif & kendala soal) dan cabang KBP (metrik capaian ringkas) menjadi satu standar digital terpadu.
   - Master 4 Aspek Soft Skills & Karakter Belajar (skala bintang 1–5):
     1. *Pemahaman Materi (Concept Understanding)*
     2. *Kemandirian (Independence / Autonomy)*
     3. *Fokus & Ketelitian (Focus & Carefulness)*
     4. *Memahami Instruksi (Problem Comprehension)*

### C. Konfigurasi Finansial, Kupon & Syarat Sertifikasi
1. **Master Struktur Tarif SPP & Biaya Cuti**:
   - Pengaturan tarif kursus standar per jenjang dan bahasa pengantar:
     - TK/SD Bahasa Indonesia: Rp650.000 / bulan.
     - TK/SD English Version: Rp750.000 / bulan.
     - SMP Bahasa Indonesia: Rp750.000 / bulan.
     - SMP English Version: Rp850.000 / bulan.
     - Skema khusus kelas promo *Happy Hour* (pukul 17:00–18:00 WIB).
   - Pengaturan biaya cuti siswa: **Rp100.000 / bulan** untuk memelihara nomor keanggotaan aktif di Sakamoto Pusat (dengan aturan sistem: status cuti = 0 kupon, tidak menerbitkan rapor).
2. **Master Skema Diskon & Loyalty Marketing (Berdasarkan `get-student.tsv`)**:
   - Program rujukan siswa baru (*Get Student*): Diskon Rp200.000.
   - Apresiasi juara kompetisi Sakamoto (Agustus / Wosamac): Diskon Rp50.000 s.d. Rp150.000.
   - Program testimoni orang tua (Google Maps Review, Instagram Story/Post, Chat Testimonial): Diskon Rp50.000.
3. **Audit Kesiapan Sertifikat Tingkat Sakamoto Pusat**:
   - Laporan kelayakan tahunan siswa yang memenuhi kriteria resmi Sakamoto Indonesia pada akhir siklus ajaran (Juli s.d. Juni):
     - Memiliki minimal **8 Kupon Pembayaran** dalam 1 grade, **DAN**
     - Menyelesaikan minimal **10 Buku Reguler + 1 Buku Bintang**.
   - Otorisasi pengajuan kolektif blanko sertifikat resmi ke kantor pusat Sakamoto Indonesia.

### D. Tata Kelola Akun Staf & Audit Log (RBAC)
1. **Manajemen Akun Staf**:
   - Membuat dan mengelola akun Admin Cabang (1 orang admin per cabang) dan akun Guru Pembimbing.
   - Mengatur penugasan (*assignment*) admin dan guru ke cabang tertentu.
2. **Audit Log & Pengawasan Mutu**:
   - Melacak histori penerbitan rapor guru (mencegah keterlambatan pengiriman rapor ke orang tua).
   - Monitoring riwayat pembatalan/penyesuaian invoice oleh admin cabang.

---

## 2. Admin Cabang Sakamoto (1 Orang per Cabang, misal Ms. Dina)

> **Karakteristik Peran**: Penanggung jawab operasional harian cabang. Bertanggung jawab langsung atas pendaftaran murid baru, penjadwalan kelas berbasis alokasi guru, presensi harian siswa, penerbitan invoice tagihan, pencatatan transfer pelunasan, pengelolaan kuota reschedule, administrasi cuti, serta pendistribusian laporan ke orang tua.

### A. Manajemen Siswa & Kontak Orang Tua (*Student CRM*)
1. **Pendaftaran Siswa Baru (Mengacu pada Kolom `siswa.tsv`)**:
   - Input data profil lengkap siswa:
     - Nomor Induk Siswa Sakamoto (NIS, misal `SS070280001`).
     - Nama Lengkap & Nama Panggilan.
     - Jenis Kelamin (L/P) & Tanggal Lahir / Usia.
     - Asal Sekolah Formal & Jenjang Kelas Sekolah (*Grade 1–6 / SMP*).
     - Pilihan Versi Bahasa Modul: **Bahasa Indonesia**, **English**, atau **Bilingual**.
     - Tipe Kelas: **Reguler** atau **Happy Hour**.
     - Bulan/Tahun Masuk & Status Awal.
   - Input data orang tua/wali:
     - Nama Orang Tua/Wali.
     - Nomor Telepon/WhatsApp 1 (kontak utama).
     - Nomor Telepon/WhatsApp 2 (kontak alternatif/ayah).
     - Alamat Lengkap Domisili.
   - Fitur Akun Keluarga (*Family Link*): Mengelompokkan siswa bersaudara (kakak-beradik) dalam satu kontak orang tua terpadu.
2. **Pencatatan Ujian Penempatan Tingkat (UPT / Placement Test)**:
   - Pencatatan tanggal UPT, skor diagnostik logika, dan penetapan buku awal mulai (*starting book*, misal: siswa kelas 4 SD memulai dari buku WHN 1 jika konsep dasarnya lemah, atau langsung melompat ke WHN 6 jika lulus UPT).
   - Pilihan *Bypass UPT*: Siswa langsung diarahkan ke buku pertama tanpa UPT jika sejak awal guru/admin mengidentifikasi fondasi logika anak belum terbentuk.
3. **Manajemen Siklus Status Siswa**:
   - Pembaruan status siswa secara dinamis: **Aktif**, **Cuti (*On Leave*)**, **Lulus (*Graduated*)**, atau **Tidak Aktif**.
   - Pengarsipan data (*soft delete*) agar data rekam jejak akademik tetap tersimpan aman.

### B. Manajemen Penjadwalan & Batas Kapasitas Kelas
1. **Penjadwalan Berbasis Alokasi Guru (*Teacher-Centric Scheduling*)**:
   - Pemetaan guru spesialis jenjang (misal: Guru A mengajar SD 1–2, Guru B SD 3–4, Guru TK di ruangan khusus TK).
   - Alur booking terpandu: Orang tua baru berkonsultasi dengan admin terlebih dahulu mengenai karakter anak, admin menentukan guru yang cocok, baru memilih slot jam kosong milik guru tersebut.
2. **Validasi Kapasitas Keras (*Hard Limit*: Maksimal 5 Siswa per Sesi)**:
   - Jam operasional kelas:
     - Senin–Jumat: 11:00–18:00 WIB (sesi terakhir 17:00; istirahat 12:00–13:00).
     - Sabtu: 09:00–14:00 WIB (sesi terakhir 13:00).
   - Sistem memvalidasi dan mengunci slot secara otomatis jika telah terisi **5 siswa per sesi per guru** (*auto-detect full*). Admin tidak dapat memaksakan penambahan siswa tanpa peringatan kuota penuh.
3. **Manajemen Reschedule Jadwal Siswa**:
   - Pelacak jatah kompensasi jadwal: Sistem membatasi hak reschedule maksimal **2 kali per bulan per siswa**.
   - Fitur pemindahan sesi sementara (*temporary reschedule*) ke slot guru lain yang kapasitasnya masih tersedia ($< 5$ anak) tanpa merusak master jadwal mingguan permanen siswa.

### C. Presensi Harian & Pemantauan Kuota Sesi
1. **Form Presensi Cepat Harian**:
   - Tampilan kalender presensi harian per sesi kelas.
   - Admin mencentang kehadiran (*Hadir, Izin, Reschedule, Alpa*) dengan satu klik tanpa perlu mengunggah foto bukti fisik.
2. **Penghitung Otomatis Sisa Sesi Paket (*Session Counter*)**:
   - 1 Paket kursus standar memuat **8 sesi pertemuan** per bulan (2 sesi per minggu).
   - Setiap centang kehadiran otomatis mengurangi saldo kuota pertemuan siswa (misal: tersisa 5 dari 8 sesi) yang langsung tersinkronisasi ke portal orang tua.

### D. Billing, Tagihan Invoice, Diskon Marketing & Pelunasan
1. **Pembuat Invoice Tagihan Kursus (*Invoice Generator* mengacu `invoice.tsv`)**:
   - Pembuatan invoice tagihan berkala untuk paket 1 bulan, 3 bulan, 6 bulan, atau 1 tahun.
   - Komponen invoice terstandarisasi: Nomor Invoice, Tanggal Tagihan, NIS, Nama Siswa, Tingkat, Versi Buku, Rincian Periode Kursus, Subtotal, Potongan Diskon, Total Bayar, Nomor Rekening BCA Center, dan Batas Pembayaran.
2. **Penerapan Diskon & Reward Marketing (Berdasarkan `get-student.tsv`)**:
   - Integrasi otomatis saldo reward ke invoice tagihan:
     - Diskon rujukan siswa baru (*Get Student*): Potongan Rp200.000.
     - Reward Juara Lomba Matematika Sakamoto (Agustus / Wosamac): Potongan Rp50.000 s.d. Rp150.000.
     - Reward Testimoni Instagram / Google Maps / Chat: Potongan Rp50.000.
3. **Pencatatan Pelunasan & Rekapitulasi Kasir (Mengacu `pelunasan.tsv`)**:
   - Pencatatan pembayaran: tanggal bayar, tanggal dana masuk mutasi bank, nominal pelunasan, metode bayar (Transfer BCA / Tunai), dan status Lunas / Belum Lunas.
4. **Dukungan Multi-Paket & Kursus Intensif**:
   - Penanganan siswa yang hadir intensif (misal 2 jam berturut-turut atau 4x seminggu) sehingga kuota 8 sesi habis dalam 2 minggu. Admin dapat menginput paket kedua di bulan berjalan yang sama (menghasilkan 2 kupon).
5. **Administrasi Biaya Cuti Siswa (*Leave Fee*)**:
   - Entri tagihan cuti Rp100.000/bulan dengan validasi otomatis: tidak menghasilkan kupon sertifikat dan menonaktifkan penerbitan rapor bulanan pada periode tersebut.

### E. Pelacakan Kupon Pembayaran & Kesiapan Sertifikasi Cabang
1. **Buku Besar Kupon Pembayaran (*Student Coupon Ledger*)**:
   - Monitoring akumulasi kupon siswa per tahun ajaran berjalan (Juli s.d. Juni) mengacu lembar [pembayaran-biaya-kursus-2026.tsv](file:///home/albertus/sandbox/Sakamoto%20Vanny/excel-admin-samples/pembayaran-biaya-kursus-2026.tsv).
   - Logika kupon otomatis: Paket standar = 1 kupon; Paket ganda = 2 kupon; Bulan cuti = 0 kupon. Saldo kupon otomatis direset ke 0 saat siswa naik grade baru.
2. **Dashboard Verifikasi Kelayakan Sertifikat Cabang**:
   - Memantau siswa cabang yang telah memenuhi syarat sertifikasi (minimal 8 kupon $+ \ge 10$ buku reguler $+ 1$ buku bintang) menjelang bulan Juni untuk diverifikasi ke Owner.

### F. Pengawasan Rapor & Distribusi ke Orang Tua
1. **Monitoring Siklus Hidup Rapor Guru**:
   - Memantau progres pengerjaan rapor guru (`DRAFT` $\rightarrow$ `REVIEWED` $\rightarrow$ `PUBLISHED`).
2. **Penerbitan & Pengiriman Tautan Akses Aman (*Magic Link Delivery*)**:
   - Menyetujui penerbitan rapor resmi.
   - Menghasilkan tautan unik aman (*secure token*) atau mengirimkan notifikasi via WhatsApp bahwa laporan bulanan atau update modul baru telah terbit.

### G. Manajemen Gamifikasi & Hadiah Fisik
1. **Pencatatan Penukaran Poin Hadiah**:
   - Melihat total akumulasi poin penghargaan siswa.
   - Mencatat transaksi penukaran poin saat siswa mengambil hadiah fisik/merchandise di center.

---

## 3. Guru (Teacher / Pembimbing Belajar)

> **Karakteristik Peran**: Guru pembimbing matematika yang mendampingi siswa secara intensif di kelas (maksimal 5 anak per jam). Mengajar maraton dari pukul 11:00 hingga 18:00 WIB tanpa jeda jam luang, sehingga antarmuka harus sangat responsif, minim ketikan manual, dan didukung kecerdasan buatan (*AI Co-Pilot*) untuk mempercepat penyusunan narasi evaluasi.

### A. Ruang Kerja & Jadwal Mengajar Harian (*Teacher Workspace*)
1. **Daftar Siswa Hari Ini (*Today's Student Roster*)**:
   - Tampilan jadwal mengajar per slot jam (misal 11:00, 13:00, 14:00, dst.) berisi maksimal 5 siswa per sesi.
   - Kartu profil ringkas siswa: nama panggilan, buku aktif (*current book*), bahasa pengantar, dan riwayat catatan belajar terakhir.
2. **Mode Akses Guru Pengganti (*Backup Teacher Mode*)**:
   - Guru dapat mencari dan membuka rekam jejak buku seluruh murid di center (bukan hanya siswa binaan tetapnya) saat harus menggantikan rekan guru yang berhalangan hadir atau sakit.
   - Guru pengganti dapat langsung mengetahui posisi halaman buku dan melanjutkan bimbingan secara mulus.

### B. Input Progres Per-Buku & Nilai Evaluasi Hasil Belajar (EHB)
1. **Pencatatan Modul Selesai Cepat (*Per-Book Progress Entry*)**:
   - Memilih judul buku yang tuntas dari katalog kurikulum (misal `WHN 18`, `SHP 02`, `MSR 01`).
   - Mencatat tanggal penyelesaian modul (*completion date*).
2. **Entri Nilai Angka EHB (0–100) & Validasi KKM 70**:
   - Input nilai angka kuantitatif hasil tes evaluasi akhir buku (skala 0–100).
   - Validasi otomatis status kelulusan:
     - Nilai $\ge 70$: Status otomatis `PASSED (Lulus)` $\rightarrow$ Buku tuntas, anak berhak naik ke buku berikutnya.
     - Nilai $< 70$: Status otomatis `REMEDIAL_REVIEW (Perbaikan)` $\rightarrow$ Menandai submateri/latihan soal tertentu yang harus diulang (bukan mengulang 1 buku utuh).
3. **Penilaian Khusus Jenjang TK**:
   - Input penilaian skala bintang (1–5) khusus untuk jenjang TK (karena jenjang TK tidak mengikuti ujian tertulis EHB).
4. **Catatan Evaluasi Singkat per Buku**:
   - Input 1–2 kalimat mengenai kendala atau penguasaan logika spesifik anak pada buku tersebut (misal: *"Anak sudah lancar perkalian susun, namun perlu lebih teliti pada operasi simpan"*).
   - Menyimpan dan memicu pembaruan instan (*real-time update*) ke dashboard orang tua.

### C. Penyusunan Rapor Bulanan Komprehensif (*Monthly Report Builder*)
1. **Agregasi Capaian Buku Otomatis**:
   - Sistem secara otomatis menarik seluruh buku yang diselesaikan anak dalam bulan berjalan beserta nilai EHB-nya, ditambah buku yang sedang aktif dipelajari (*In Progress*).
2. **Rubrik Penilaian 4 Aspek Soft Skills & Logika (Skala 1–5 Bintang)**:
   - Memberikan rating bintang dan catatan observasi kualitatif pada 4 aspek:
     - **Pemahaman Materi**: Kecepatan mencerna konsep logika matematika baru.
     - **Kemandirian**: Kemampuan menuntaskan latihan mandiri tanpa bergantung penuh pada bimbingan guru.
     - **Fokus & Ketelitian**: Ketahanan konsentrasi dan minimnya kesalahan ceroboh (*careless mistakes*).
     - **Memahami Instruksi**: Ketepatan memahami maksud soal cerita (*story sums*).
3. **Indikator Kecepatan & Capaian Belajar**:
   - Pemilihan opsi *Learning Pace* (*Fast, Steady, Slow*) dan *Overall Achievement* (*Excellent, Very Good, Good, Need Improvement*).
4. **Analisis Studi Kasus & Rekomendasi**:
   - Kolom analisis kendala nyata: contoh soal cerita yang keliru dijawab anak vs pola pikir logika yang seharusnya dibangun.
   - Kolom Target Peningkatan Bulan Depan (*Improvement Focus*).
   - Kolom Pesan Khusus untuk Orang Tua (*Teacher's Message to Parents*).

### D. Asistensi Kecerdasan Buatan (*AI-Assisted Narrative Drafter / Teacher Co-Pilot*)
1. **Generator Draf Narasi Otomatis (1-Klik AI)**:
   - Guru cukup menginput skor EHB, memilih rating bintang 4 aspek, dan mengetik poin-poin kendala singkat (*bullet points*).
   - Dengan menekan tombol **"✨ Buat Draf Narasi dengan AI"**, sistem otomatis merangkum data tersebut menjadi paragraf narasi evaluasi bulanan yang santun, memotivasi, objektif, dan profesional.
2. **Kendali Penuh Guru (*Human-in-the-Loop*)**:
   - Guru dapat membaca, mengedit, atau menambahkan penekanan khusus pada teks hasil AI sebelum mengajukan draf rapor (`SUBMIT`), memastikan sentuhan personal guru tetap terjaga.

### E. Input Poin Harian Gamifikasi Siswa
1. **Pencatatan Poin Sesi Belajar**:
   - Di akhir jam sesi kelas, guru mencatat perolehan poin anak:
     - Hadir mengenakan kaos/seragam resmi Sakamoto = **+3 Poin**.
     - Mengerjakan lembar latihan dengan benar = **+1 Poin per lembar**.

### F. Pelacakan Target Buku Bimbingan
1. **Monitoring Target Menuju Sertifikat**:
   - Guru dapat memantau status target buku anak bimbingannya (apakah anak sudah menyelesaikan 10 buku reguler dan siap diberikan tantangan Buku Bintang/Star Book).

---

## 4. Orang Tua Siswa (Parent / Wali Murid)

> **Karakteristik Peran**: Wali murid yang memantau perkembangan belajar anak melalui perangkat seluler (*mobile-first*). Membutuhkan transparansi nilai, kemudahan akses tanpa hambatan sandi, kepastian sisa pertemuan, serta kemudahan melihat dan mengunduh berkas rapor resmi.

### A. Akses Mudah & Tanpa Beban Sandi (*Frictionless Mobile Access*)
1. **Tautan Langsung Tanpa Password (*Secure Magic Link*)**:
   - Orang tua dapat membuka rapor dan dasbor progres anak langsung melalui tautan aman ber-token unik yang dikirim via WhatsApp/Email tanpa harus menghafal *username/password*.
2. **Opsi Login Mandiri & Pengalihan Multi-Anak (*Multi-Child Switcher*)**:
   - Pilihan login menggunakan Nomor WhatsApp terdaftar + OTP/PIN.
   - Jika orang tua mendaftarkan lebih dari satu anak (kakak-beradik), tersedia tombol *switcher* satu-klik untuk berpindah melihat progres masing-masing anak.

### B. Dasbor Progres Belajar Real-Time (*Parent Dashboard*)
1. **Profil Akademik Anak**:
   - Menampilkan identitas anak, nomor NIS Sakamoto, jenjang sekolah formal, grade Sakamoto aktif, cabang tempat kursus, serta nama guru pembimbing tetap.
2. **Notifikasi Progres Per-Buku (*Per-Book Updates*)**:
   - Menerima pembaruan seketika saat anak menuntaskan satu modul buku lengkap dengan nilai angka tes EHB (0–100) dan catatan guru, tanpa harus menunggu akhir bulan.

### C. Portal Rapor Digital Bulanan & Unduh PDF Resmi
1. **Tampilan Rapor Bulanan Interaktif**:
   - Menampilkan visualisasi performa bulanan: grafik bintang 4 aspek soft skills, rekapitulasi buku yang diselesaikan, analisis kendala soal, dan pesan hangat dari guru.
2. **Unduh Rapor PDF Berstandar Cetak Resmi (Ukuran A4)**:
   - Tombol satu-klik **"Unduh Rapor Resmi (PDF)"**.
   - Dokumen PDF rapi berstandar cetak A4 yang memuat kop surat resmi Sakamoto Center, logo cabang, tanda tangan digital guru pembimbing dan Center Director, serta barcode verifikasi keabsahan (*digital verification hash / QR code*).
3. **Arsip Riwayat Rapor (*Historical Archive*)**:
   - Orang tua dapat membuka kembali seluruh arsip rapor dari bulan-bulan terdahulu untuk memantau tren perkembangan anak dari waktu ke waktu.

### D. Peta Perjalanan Kurikulum Modul (*Book Roadmap Timeline*)
1. **Linimasa Visual Modul Belajar**:
   - Peta perjalanan visual yang memperlihatkan daftar buku yang telah diselesaikan anak sejak awal masuk, tanggal lulus, dan perolehan skor EHB-nya.
   - Menampilkan buku yang saat ini sedang aktif dipelajari anak di kelas.

### E. Pelacakan Presensi & Sisa Sesi Pertemuan
1. **Informasi Sisa Kuota Sesi Kursus**:
   - Menampilkan sisa pertemuan bulan berjalan secara transparan (contoh: *"Tersisa 3 dari 8 sesi pertemuan paket Oktober"*).
2. **Riwayat Kehadiran & Reschedule**:
   - Kalender sesi yang mencatat tanggal anak hadir, izin, atau jadwal kompensasi *reschedule* yang telah disetujui admin.

### F. Dompet Poin Hadiah Gamifikasi (*Reward Points Wallet*)
1. **Saldo Poin Penghargaan Anak**:
   - Menampilkan total poin hadiah yang berhasil dikumpulkan anak (+3 poin seragam, +1 poin latihan benar).
   - Riwayat perolehan poin dan penukaran hadiah di center untuk memotivasi anak belajar.

### G. Indikator Progres Sertifikasi Kelulusan Tingkat (SD)
1. **Batang Kemajuan Sertifikat (*Certification Progress Bar*)**:
   - Memberikan kepastian capaian anak menuju sertifikat resmi Sakamoto Pusat di akhir tahun ajaran (Juni):
     - **Progres Kupon Pembayaran**: misal `6 / 8 Kupon (75%)`.
     - **Progres Buku Reguler**: misal `9 / 10 Buku (90%)`.
     - **Progres Buku Bintang**: misal `1 / 1 Buku Bintang (100% Selesai)`.

### H. Transparansi Tagihan & Status Paket Belajar
1. **Informasi Status Paket Aktif**:
   - Menampilkan masa aktif paket kursus dan rincian invoice tagihan (termasuk transparansi potongan diskon promosi *Get Student* atau reward prestasi lomba).

---

## 5. Matriks Perbandingan Hak Akses Pengguna (RBAC Matrix)

| Modul / Fitur Sistem | Owner Sakamoto (Multi-Cabang) | Admin Cabang (Dina) | Guru (Teacher) | Orang Tua (Parent) |
| :--- | :---: | :---: | :---: | :---: |
| **Peralihan Multi-Cabang (*Branch Switcher*)** | ✅ Penuh (Seluruh Cabang) | ❌ Khusus Cabangnya | ❌ Khusus Cabangnya | ❌ Khusus Cabang Anak |
| **Pengaturan Master Kurikulum & Tarif SPP** | ✅ Kelola Penuh (CRUD) | 👁️ Hanya Lihat | 👁️ Hanya Lihat | ❌ Tidak Ada Akses |
| **Pendaftaran & Manajemen Siswa/Ortu** | ✅ Supervisi Penuh | ✅ Kelola Penuh (CRUD) | 👁️ Lihat Siswa Binaan/Backup | 👁️ Profil Anak Sendiri |
| **Plotting Jadwal & Kontrol Kuota (Maks 5)**| ✅ Konfigurasi Aturan | ✅ Eksekusi Plotting & Reschedule | 👁️ Lihat Jadwal Mengajarnya | 👁️ Lihat Jadwal Anak |
| **Centang Presensi Harian Siswa** | 👁️ Supervisi Audit | ✅ Eksekusi Presensi | 👁️ Lihat Presensi Kelas | 👁️ Pantau Kehadiran & Sisa Sesi |
| **Input Nilai EHB Per-Buku (KKM 70)** | ✅ Audit & Edit Khusus | 👁️ Pantau Progres Buku | ✅ Input Nilai & Catatan Buku | 👁️ Lihat Skor EHB Anak |
| **Input Rating 4 Aspek & Narasi Bulanan** | ✅ Audit Mutu Rapor | 👁️ Pantau Status Rapor | ✅ Input Rating & Tulis Evaluasi | 👁️ Baca Rapor Terbit |
| **Asistensi Draf Narasi AI (*AI Drafter*)** | ✅ Konfigurasi Prompt AI | ❌ Tidak Ada Akses | ✅ Generate & Edit Draf | ❌ Tidak Ada Akses |
| **Penerbitan Rapor (*Publish Report*)** | ✅ Otorisasi Terbit | ✅ Otorisasi & Kirim Link | 📝 Ajukan Draf (*Submit*) | 👁️ Baca Rapor Terbit |
| **Unduh Berkas Cetak Rapor PDF (A4)** | ✅ Seluruh Siswa | ✅ Seluruh Siswa Cabang | ✅ Khusus Siswa Binaan | ✅ Khusus Anak Sendiri |
| **Pencatatan Poin Gamifikasi (Seragam & Latihan)**| 👁️ Supervisi Saldo Poin | ✅ Catat Tukar Hadiah | ✅ Input Poin Harian Kelas | 👁️ Cek Saldo Dompet Poin |
| **Billing, Tagihan Invoice & Cuti (Rp100k)**| ✅ Laporan Finansial | ✅ Buat Invoice & Catat Bayar | ❌ Tidak Ada Akses | 👁️ Lihat Rincian Tagihan |
| **Pelacakan Kupon & Kesiapan Sertifikat** | ✅ Audit & Ajukan ke Pusat | ✅ Pantau Ledger Kupon Cabang | 👁️ Pantau Target Siswa | 👁️ Pantau Progress Bar |
| **Akses Mode Guru Pengganti (*Backup*)** | ✅ Seluruh Siswa | ✅ Seluruh Siswa Cabang | ✅ Lihat Murid Cabang (Mode Backup) | ❌ Tidak Ada Akses |

---

## 6. Integrasi Alur Kerja Antar-Pengguna (*End-to-End Workflow*)

```mermaid
sequenceDiagram
    autonumber
    actor Ortu as Orang Tua (Parent)
    actor Admin as Admin Cabang (Dina)
    actor Guru as Guru (Teacher)
    actor Owner as Owner Sakamoto

    Note over Ortu,Admin: 1. Pendaftaran & Penjadwalan Siswa
    Ortu->>Admin: Konsultasi & Pendaftaran Murid Baru
    Admin->>Admin: Catat Profil Siswa (NIS, Versi ID/EN), Input Hasil UPT & Starting Book
    Admin->>Admin: Tentukan Guru Pembimbing & Plot Jadwal (Validasi Maks. 5 Siswa/Sesi)
    Admin->>Ortu: Terbitkan Invoice (Potongan Get Student/Juara) & Konfirmasi Jadwal

    Note over Admin,Guru: 2. Operasional Sesi & Presensi Harian
    Admin->>Admin: Centang Presensi Harian (Sisa Kuota Otomatis Berkurang dari 8 Sesi)
    Guru->>Guru: Input Poin Harian (+3 Poin Seragam, +1 Poin per Lembar Benar)

    Note over Guru,Ortu: 3. Ketuntasan Buku & Evaluasi EHB (Jalur 1)
    Guru->>Guru: Murid Tuntas 1 Modul -> Input Nilai EHB (0-100, KKM 70)
    Guru->>Admin: Modul Selesai (Status: PASSED)
    Admin-->>Ortu: Notifikasi Cepat Buku Selesai & Nilai EHB Anak Terbit

    Note over Guru,Owner: 4. Pelaporan Rapor Bulanan & AI (Jalur 2)
    Guru->>Guru: Akhir Bulan: Input Rating 4 Aspek Soft Skills
    Guru->>Guru: Klik "Buat Draf Narasi dengan AI" -> Review & Koreksi Narasi
    Guru->>Admin: Ajukan Rapor Bulanan (Submit Draft)
    Admin->>Admin: Review Rapor & Publikasikan (PUBLISHED)
    Admin-->>Ortu: Kirimkan Secure Magic Link via WhatsApp
    Ortu->>Ortu: Buka Portal Mobile, Pantau Rapor, & Unduh Berkas PDF (A4)

    Note over Admin,Owner: 5. Siklus Kupon & Pengajuan Sertifikat Tahunan
    Admin->>Admin: Catat Pembayaran Paket Bulanan (+1 Kupon, Status Cuti = +0 Kupon)
    Ortu->>Ortu: Pantau Progress Bar Sertifikat (Kupon & Buku Reguler + Bintang)
    Admin->>Owner: Rekapitulasi Akhir Siklus Juni (Siswa Memenuhi 8 Kupon + 11 Buku)
    Owner->>Owner: Verifikasi Kolektif & Ajukan Sertifikat ke Sakamoto Pusat
```
