---
title: "Q&A Arsitektur & Keputusan Desain"
description: "Catatan tanya-jawab, hasil review, dan keputusan desain arsitektur serta ERD sistem SAKURA."
sidebar:
  order: 3
---

Dokumen ini merangkum pertanyaan kritis, hasil *review* teknis, dan keputusan desain (*Architecture Decision Q&A*) selama penyempurnaan spesifikasi teknis dan ERD sistem **SAKURA**.

---

## 1. Penggunaan Tabel `rooms` pada Penjadwalan Guru-Sentris

### Pertanyaan / Konteks
Berdasarkan hasil [Wawancara Sesi 2 — Q&A (29 Okt 2026)](/interviews/2026-10-29-mom-qa/), klien memilih untuk tidak mendefinisikan ruangan kelas secara wajib di dalam operasional penjadwalan center, sehingga setiap slot jadwal dicatat berdasarkan kombinasi **Guru + Hari + Jam Sesi** (contoh: `Ms. Marlinne - Selasa - 15:00`). Apakah tabel `rooms` perlu dihapus dari ERD atau tetap dipertahankan?

### Keputusan
**Tabel `rooms` TETAP dipertahankan di ERD, dengan sifat OPSIONAL (*optional*) untuk digunakan.**

Cabang yang belum membutuhkan manajemen ruangan (seperti operasional harian TKI dan KBP saat ini) dapat membiarkan data ruangan kosong dan langsung mengelola slot jadwal murni berbasis **Guru × Hari × Jam**. Apabila di kemudian hari sebuah cabang ingin melacak alokasi ruangan fisik (misalnya ruang khusus TK atau mencegah bentrok ruangan ketika jumlah guru melebihi jumlah ruang fisik), fitur ini dapat langsung diaktifkan tanpa migrasi perubahan skema.

### Dasar Pertimbangan & Kesesuaian Skema ERD
Rancangan pada [ERD & Skema Basis Data PostgreSQL](/architecture/erd-database/) telah mendukung penggunaan `rooms` secara opsional tanpa mengganggu alur *teacher-centric*:

1. **Relasi Opsional (`NULLABLE`)**:
   - Kolom `teacher_schedule_slots.room_id` bertipe `UUID NULLABLE` (`FK -> rooms(id)`), sehingga slot mengajar guru tetap valid dibuat meskipun `room_id = NULL`.
2. **Identitas Slot Murni Guru-Sentris**:
   - Batasan keunikan slot pada `teacher_schedule_slots` menggunakan `UNIQUE (teacher_id, day_of_week, start_time)` dan **tidak** menyertakan `room_id`.
3. **Sumber Tunggal Kapasitas (*Single Source of Truth*)**:
   - Kapasitas *soft cap* 5 siswa per sesi tetap mengacu pada `teacher_schedule_slots.soft_capacity_limit` (dengan nilai bawaan dari `branches.default_max_slot_capacity`), bukan bergantung pada `rooms.capacity`.
4. **Dampak Isolasi Domain**:
   - Tabel `rooms` hanya direferensikan oleh `teacher_schedule_slots.room_id` dan tidak berdampak pada Domain Siswa/Ortu, Kurikulum, Progres/EHB/Rapor, Finansial/Kupon/Cuti, Gamifikasi, maupun indeks & kebijakan *Row-Level Security* (RLS).

### Implikasi Implementasi (UI/UX & Operasional)

| Aspek | Panduan Implementasi |
| :--- | :--- |
| **Onboarding & Master Data Cabang** | Pengisian Master Ruangan (`rooms`) bersifat **opsional** di menu pengaturan cabang; cabang baru tidak diwajibkan membuat data ruangan sebelum mulai menyusun jadwal. |
| **Form Slot Guru & Reschedule** | Field pilihan *Ruangan* (`room_id`) pada form pembuatan slot guru bersifat opsional (dan dapat disembunyikan di UI apabila cabang belum mendaftarkan satu pun baris di `rooms`). |
| **Tampilan Kalender Jadwal** | Tampilan utama jadwal tetap menggunakan matriks **Guru × Hari × Jam** (`[Nama Guru] - [Hari] - [Jam]`); label ruangan hanya ditampilkan jika `room_id` terisi. |
| **Pemisahan Jenjang TK vs. SD/SMP** | Selama ruangan belum dipakai, pemisahan murid TK tetap ditegakkan melalui spesialisasi guru (`users.teacher_specialization`) dan plotting *Admin-Assisted*. |
| **Kesiapan Skala Masa Depan** | Jika di masa mendatang jumlah guru aktif yang mengajar paralel melebihi jumlah ruangan fisik cabang, `rooms` sudah siap dipakai untuk validasi bentrok ruangan dan pemetaan `dedicated_level` (mis. ruang khusus `'TK'`). |

---

## 2. Pemisahan Tabel `parents` vs. `users` & Dukungan Multi-Login Wali (`parent_members`)

### Pertanyaan / Konteks
Pada MVP 1 diputuskan bahwa orang tua sudah langsung menggunakan akun login (via WhatsApp OTP maupun Google OAuth2 dengan Better Auth), dan pada revisi Domain 2 diputuskan bahwa **1 siswa (dan seluruh saudara kandungnya) dapat memiliki lebih dari 1 akun login orang tua** (mis. **Ibu** dan **Ayah** secara terpisah). Bagaimana model datanya agar tidak ada redundansi (*data drift*) dan tetap menjaga isolasi RLS?

### Keputusan
**Tabel `parents` TETAP dipisahkan dari `users` sebagai entitas *Keluarga (Household)*, dan dihubungkan ke satu atau lebih akun login `users` melalui tabel penghubung `parent_members` (migrasi `0006_multi_parent_members.sql`).**

### Kelebihan `parents` + `parent_members`
1. **Satu Siswa & *Sibling* Dapat Memiliki Banyak Akun Login (Ibu, Ayah, Wali)**: Menambahkan akun login Ayah ke `parent_members` otomatis memberi Ayah akses ke seluruh anak (*sibling*) dalam keluarga tersebut tanpa perlu menautkan ulang per siswa atau mengubah `students.parent_id` / `invoices.parent_id`.
2. **Pemisahan *Auth Identity* vs. *Domain Profile***: `users` menjadi *Single Source of Truth* untuk `full_name`, `phone_whatsapp`, `email`, `email_verified`, dan `is_active` masing-masing wali, sedangkan `parents` fokus menyimpan profil keluarga (`branch_id`, `family_label`, `phone_secondary`, `address`, `notes`).
3. **Aturan Kontak Utama & Auto-Promotion**: *Partial unique index* memastikan tepat 1 Kontak Utama (`is_primary_contact = TRUE`) per keluarga. Jika Kontak Utama dihapus sementara anggota lain masih ada, sistem otomatis mempromosikan anggota tertua berikutnya menjadi Kontak Utama dan menampilkan notifikasi kepada Admin. Anggota terakhir tidak dapat dihapus.
4. **Isolasi Multi-Cabang (RLS Non-Rekursif)**: `parent_members` menyimpan `branch_id` dengan *composite FK* `(parent_id, branch_id) -> parents(id, branch_id)`. Kebijakan `SELECT` pada `parent_members` hanya memeriksa `user_id = current_user_id` (tanpa subquery ke `parents`), sehingga kebijakan `parents` dan `students` dapat memeriksa `EXISTS (SELECT 1 FROM parent_members ...)` tanpa risiko rekursi RLS (`42P17`).

### Alur *Eager User Creation* (Selalu Buat Akun `PARENT` Baru)
1. Saat Admin mendaftarkan keluarga baru (bisa langsung 1 atau 2 wali sekaligus) atau menambah akun wali baru di halaman Detail Keluarga, backend **selalu membuat akun `users` baru** (`role = 'PARENT'`, `branch_id = parents.branch_id`) dan baris `parent_members` dalam **satu transaksi database**.
2. Email yang diisi Admin otomatis ditandai **`email_verified = TRUE`**, sehingga orang tua dapat langsung masuk via **Google OAuth2 (Gmail)** maupun **WhatsApp OTP**.
3. Jika suatu saat seorang wali dihapus dari keluarga dan tidak lagi terhubung ke keluarga mana pun, akun `users`-nya dinonaktifkan (`is_active = FALSE`) untuk menjaga histori audit.

---

## 3. Penundaan Implementasi Fitur Mutasi Siswa Antar-Cabang (`student_branch_transfers`)

### Pertanyaan / Konteks
Berdasarkan aturan bisnis **RB-ORG-03** dan hasil [Wawancara Sesi 2 — Q&A (29 Okt 2026)](/interviews/2026-10-29-mom-qa/), sistem dimungkinkan menghadapi mutasi siswa antar-cabang (misalnya dari KBP ke TKI, atau ke cabang lain seperti Setrasari) dengan syarat seluruh sisa paket kursus di cabang asal harus dihabiskan terlebih dahulu (*no refund*). Apakah tabel `student_branch_transfers` perlu dihapus dari ERD jika fitur mutasi belum akan dibangun pada tahap awal?

### Keputusan
**Skema tabel `student_branch_transfers` TETAP dipertahankan di ERD, tetapi fitur/alur mutasi siswa antar-cabang TIDAK diimplementasikan dulu (ditunda).**

### Dasar Pertimbangan
1. **Kebutuhan Operasional Tetap Ada**: Mutasi antar-cabang adalah skenario nyata dalam operasional Sakamoto, sehingga mempertahankan skema memastikan struktur data tetap siap tanpa perlu migrasi besar saat fitur diaktifkan nanti.
2. **Menjaga Kontinuitas Data & Isolasi RLS**: Jika tabel dihapus dan suatu saat siswa pindah cabang, risiko pembuatan profil ganda, bentrok `students.nis` (`UNIQUE`), terputusnya histori akademik (progres buku, EHB, rapor, poin), serta inkonsistensi `branch_id` pada kebijakan *Row-Level Security* (RLS) akan meningkat.
3. **Menjaga Fokus Ruang Lingkup MVP**: Penundaan pembangunan UI, endpoint API, dan alur verifikasi otomatis `remaining_packages_verified_zero` menjaga fokus pengerjaan Fase 1 (MVP Inti) tetap ramping dan cepat rilis.

### Implikasi Implementasi

| Aspek | Panduan Saat Ini (Fase 1) |
| :--- | :--- |
| **Skema Database / Migrasi** | Tabel `student_branch_transfers` tetap ada di ERD/skema database sesuai [ERD & Skema Basis Data PostgreSQL](/architecture/erd-database/). |
| **API & UI Aplikasi** | Endpoint, validasi alur mutasi otomatis, dan halaman/form mutasi antar-cabang **tidak dibangun dulu**. |
| **Penanganan Kasus Mutasi Sementara** | Jika ada mutasi antar-cabang selama fitur belum rilis, ditangani manual oleh `OWNER` (atau lewat prosedur admin/skrip terbatas) dengan tetap mencatat histori ke `student_branch_transfers` agar data akademik dan RLS tetap konsisten. |
| **Pindah ke Cabang Eksternal (di luar sistem)** | Jika cabang tujuan belum dikelola dalam SAKURA (misalnya cabang luar), status siswa cukup diubah menjadi `INACTIVE` dengan catatan pindah cabang. |
| **Rencana Aktivasi** | Alur mutasi otomatis (termasuk verifikasi saldo paket nol `remaining_packages_verified_zero`) dapat diaktifkan pada fase berikutnya setelah modul paket & invoice berjalan. |

---

## 4. Pertanyaan Follow-up untuk Klien (Terbuka)

Daftar pertanyaan berikut perlu dikonfirmasi kepada **Vanny** (Owner), **Dina** (Admin TKI), dan **Bella** (Admin KBP) pada sesi *follow-up* berikutnya sebelum mengunci otomasi terkait.

### 4.1 Mekanisme Pembuatan (*Generation*) NIS Siswa

- **Status:** Menunggu konfirmasi klien
- **Konteks:** Pada transkrip wawancara [6 Okt 2026](/interviews/2026-10-06-mom-initial/) (`18:30`), NIS hanya disebut sebagai salah satu kolom yang diinput Dina di Excel, dan pada `67:23` biaya cuti Rp 100.000/bulan dijelaskan untuk menjaga keaktifan nomor anggota di kantor pusat. Pada sampel [siswa.tsv](/files/excel-admin-samples/siswa.tsv), nomor tampak berurutan dengan prefiks tetap (`SS070280001`, `SS070280002`, `SS070280003`, dst.).
- **Pertanyaan untuk Klien:**
  1. Apakah **NIS diterbitkan/ditentukan oleh Sakamoto Indonesia (Pusat)** lalu baru diinput ke sistem, atau **bebas di-*generate* sendiri oleh masing-masing cabang**?
  2. Jika di-*generate* oleh cabang, apakah formatnya selalu **`[Kode Center] + [Nomor Urut 4 Digit]`** (contoh TKI: `SS07028XXXX`), dan berapa **kode prefiks resmi untuk cabang KBP** (dan cabang lain bila ada)?
  3. Jika siswa berstatus `INACTIVE` lalu melakukan **registrasi ulang**, apakah tetap memakai **NIS lama** atau mendapat **NIS baru**?
  4. Jika siswa **pindah antar-cabang** (mis. KBP ke TKI), apakah **NIS cabang asal dipertahankan** atau diganti mengikuti kode cabang tujuan?
- **Asumsi Sementara di Kode (Domain 2):** Kolom `students.nis` bersifat **opsional (`nullable`) dan input manual** dengan validasi unik (`UNIQUE` case-insensitive pada `UPPER(nis)`). Desain ini aman untuk kedua skenario: Admin dapat mengosongkannya dulu bila menunggu nomor dari Pusat, atau langsung mengetik manual bila dibuat cabang.
- **Implikasi Jika Otomasi Diaktifkan Nanti:** Apabila cabang yang membuat NIS, kita dapat menambahkan kolom `branches.nis_prefix` dan generator nomor urut atomik per cabang (opsional, tetap mengizinkan input manual untuk migrasi data lama / siswa pindahan).

### Ringkasan Daftar Follow-up

| No | Topik | Narasumber | Status | Asumsi Sementara Saat Ini |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Sumber & format pembuatan **NIS siswa** (Pusat vs. Cabang, prefiks KBP, aturan registrasi ulang & mutasi) | Vanny, Dina, Bella | Terbuka | `students.nis` opsional (`nullable`), input manual, `UNIQUE` case-insensitive |
| 2 | Preferensi **notifikasi WA** untuk multi-wali (`parent_members`) — apakah tagihan & rapor dikirim ke Kontak Utama saja atau ke semua wali yang aktif (`receive_wa_notifications`) | Vanny, Dina, Bella | Terbuka | Disimpan per anggota via flag `receive_wa_notifications` (default `TRUE`) |
