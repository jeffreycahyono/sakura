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

## 2. Pemisahan Tabel `parents` vs. `users` & Penghapusan Redundansi Field (MVP 1 Parent Login)

### Pertanyaan / Konteks
Pada MVP 1 diputuskan bahwa orang tua sudah langsung menggunakan akun login (via WhatsApp OTP maupun Google OAuth2 dengan Better Auth). Apa kelebihan memisahkan tabel `parents` dari `users`, dan bagaimana menangani kolom yang sebelumnya redundan (`full_name`, `email`, `phone_primary` vs. `phone_whatsapp`)?

### Keputusan
**Tabel `parents` TETAP dipisahkan dari `users`, dengan menerapkan pola *Eager User Creation* dan menghapus seluruh kolom redundan dari `parents` (Opsi A).**

### Kelebihan `parents` Tetap Dipisah dari `users`
1. **Pemisahan *Auth Identity* vs. *Domain Profile***: `users` berfokus pada identitas autentikasi, sesi, dan RBAC (terintegrasi dengan Better Auth), sedangkan `parents` menyimpan profil keluarga (`branch_id`, `phone_secondary`, `address`, `notes`) dan menjadi jangkar relasi ke `students` serta `invoices`.
2. **Dukungan Multi-Peran (*Dual Role*)**: Apabila suatu saat seorang Guru atau Admin juga mendaftarkan anaknya sebagai siswa, satu akun `users` dapat sekaligus tertaut ke profil `parents` tanpa konflik peran tunggal.
3. **Kesiapan Multi-Login Keluarga (Ayah & Ibu)**: Pemisahan `parents` memudahkan evolusi di masa depan jika Ayah dan Ibu ingin memiliki akun login terpisah untuk memantau anak yang sama tanpa mengubah relasi `students.parent_id` dan `invoices.parent_id`.
4. **Isolasi Multi-Cabang (RLS)**: `parents.branch_id` (`NOT NULL`) mengikat profil keluarga ke cabang terdaftar untuk kebutuhan RLS, sedangkan `users.branch_id` untuk peran `PARENT` dapat tetap `NULL` (global) guna mendukung mutasi cabang atau anak lintas cabang.

### Perubahan Skema & Pencegahan *Data Drift*
Untuk menghilangkan risiko ketidaksinkronan data (*data drift*) antara kredensial login dan kontak operasional:
- **`parents.user_id`** diubah menjadi **`NOT NULL` (`UNIQUE`, `FK -> users(id) ON DELETE RESTRICT`)**.
- **Kolom dihapus dari `parents`**: `full_name`, `phone_primary`, dan `email`.
- ***Single Source of Truth***: `users.full_name`, `users.phone_whatsapp`, dan `users.email` menjadi sumber data tunggal untuk autentikasi, profil, penagihan invoice, maupun komunikasi WhatsApp.
- **Struktur ramping tabel `parents`**: `id`, `user_id`, `branch_id`, `phone_secondary`, `address`, `notes`, `created_at`, `updated_at`.

### Alur *Eager User Creation* dengan Better Auth
1. Saat Admin cabang mendaftarkan wali murid baru, backend otomatis membuat baris `users` (`role = 'PARENT'`, `full_name`, `phone_whatsapp`, `email` opsional) dan baris `parents` dalam **satu transaksi database**.
2. Orang tua dapat langsung login via **WhatsApp OTP** menggunakan nomor `users.phone_whatsapp` yang sudah didaftarkan Admin.
3. Apabila orang tua memilih login pertama kali via **Gmail (Google OAuth2)** dan emailnya belum tertaut, aplikasi meminta verifikasi **WA OTP** satu kali untuk menautkan akun Google (tabel `accounts` Better Auth) serta mengisi `users.email` pada baris `users` yang sudah ada.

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
