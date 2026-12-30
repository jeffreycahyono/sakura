---
title: "Keputusan Arsitektur: Parents PWA Terpisah & Impersonation Lintas Subdomain"
description: "Pertimbangan arsitektur dan keputusan memisahkan apps/parents-pwa dari apps/admin-web serta alur Admin Impersonation (Login As Parent) menggunakan cookie lintas subdomain."
---

**Status:** Approved / Decided  
**Tanggal:** 2026-12-22  
**Referensi:**
- [SAKURA Tech Stack Specification](/architecture/tech-stack/)
- [Panduan Setup Google OAuth2](/architecture/google-oauth2-setup/)
- [ERD Detail Sistem Sakamoto](/architecture/erd-database/)

---

## 1. Konteks & Permasalahan

Portal Orang Tua SAKURA memiliki karakteristik penggunaan yang sangat berbeda dibandingkan dashboard operasional staf (`apps/admin-web`):

- **Portal Orang Tua (`PARENT`)**: sekitar **90% mode baca (*browse mode*)** — mengutamakan kejelasan informasi, kemudahan penggunaan di ponsel (*mobile-first*), navigasi bawah (*bottom navigation*), *Sibling Switcher* (perpindahan cepat antar anak), tampilan dwibahasa (`ID`/`EN`), pratinjau/unduh PDF Rapor 3 halaman, serta aksi ringan seperti pengajuan *reschedule* dan unggah bukti transfer.
- **Dashboard Staf (`SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, `TEACHER`)**: ruang kerja operasional dengan **manipulasi data yang padat** — tabel bersarang **TanStack Table v8** (Guru → Sesi → Murid → Subtopik), pencatatan sesi harian `< 1 menit`, pengelolaan kuota & *override* kapasitas, verifikasi pembayaran, manajemen pengguna/cabang, serta log audit keamanan.

Pertanyaan arsitektur yang perlu diputuskan adalah: apakah tampilan orang tua **digabung di dalam `apps/admin-web`** (melalui rute `/parent-portal`) atau **dibangun sebagai aplikasi monorepo terpisah (`apps/parents-pwa`)**, serta bagaimana alur **Admin Impersonation ("Login As Parent")** bekerja pada opsi yang dipilih.

---

## 2. Alternatif yang Dipertimbangkan

### Opsi A: Aplikasi Monorepo Terpisah (`apps/parents-pwa`) — Dipilih

Membangun `@sakura/parents-pwa` sebagai aplikasi React + Vite + `vite-plugin-pwa` mandiri di dalam monorepo, sementara tetap berbagi `@sakura/ui`, `@sakura/shared`, dan `@sakura/api-client`.

### Opsi B: Terintegrasi di dalam `apps/admin-web` (`/parent-portal`) — Ditolak

Menambahkan *shell* khusus orang tua (`ParentShell`) dan *routing* berbasis peran di dalam satu bundle `apps/admin-web`.

### Matriks Perbandingan

| Aspek | Opsi A: `apps/parents-pwa` Terpisah (Dipilih) | Opsi B: Gabung di `apps/admin-web` (Ditolak) |
| :--- | :--- | :--- |
| **UX & Kejelasan (90% *browse mode*)** | Bersih, *mobile-first*, fokus pada kebutuhan orang tua tanpa kompromi tata letak (*chrome*) admin. | Memerlukan dua *layout shell* berbeda (`AppShell` vs `ParentShell`) dan percabangan rute berbasis peran yang rawan makin kompleks. |
| **PWA Manifest, Installability & Web Push** | Manifest, ikon, *offline shell*, dan notifikasi **Web Push (VAPID)** khusus *"Sakamoto Parent"* tanpa mengganggu staf. | Canggung karena staf dan orang tua berbagi satu manifest/ikon aplikasi PWA yang sama. |
| **Ukuran Bundle & Performa Mobile** | Ringan dan cepat di ponsel — tanpa `@tanstack/react-table`, *form* operasional, atau modul staf. | Lebih berat kecuali dilakukan *code-splitting* yang sangat disiplin dan terus dijaga. |
| **Isolasi Auth & Keamanan Data** | Metode login berbeda (WA OTP + Gmail di `portal.*` vs staf *invite-only* di `admin.*`). Meminimalkan risiko kebocoran UI internal atau percobaan EHB `< 70`. | Seluruh rute staf dan orang tua berada dalam satu aplikasi, meningkatkan risiko kesalahan *routing*/kondisional UI. |
| **Efisiensi Monorepo** | Duplikasi minimal karena tetap memakai `@sakura/ui` (design token & komponen), `@sakura/shared` (Zod & *pure domain logic*), serta `@sakura/api-client`. | Satu build/deployment, tetapi batas kode staf vs orang tua lebih kabur seiring bertambahnya modul. |
| **Admin Impersonation ("Login As Parent")** | Membuka `apps/parents-pwa` secara langsung dengan **banner impersonation** melalui cookie `HttpOnly` lintas subdomain (`Domain=.<domain>`). Staf melihat pengalaman asli 100% identik dengan orang tua. | Beralih di tempat ke `/parent-portal` di dalam `admin-web` (tidak menguji aplikasi PWA asli yang dipakai orang tua). |

---

## 3. Keputusan Arsitektur

1. **Aplikasi Terpisah (`apps/parents-pwa`)**:
   - Buat **`apps/parents-pwa` (`@sakura/parents-pwa`)** sebagai aplikasi monorepo mandiri khusus orang tua (`PARENT`).
   - Domain produksi: **`https://portal.<domain>`** (pengembangan lokal: **`http://localhost:5174`**).
   - Fokus pada kesederhanaan, keterbacaan *mobile-first*, instalabilitas PWA (`vite-plugin-pwa`), dan Web Push VAPID.
2. **Fokus Staf di `apps/admin-web`**:
   - Pertahankan **`apps/admin-web` (`@sakura/admin-web`)** khusus untuk peran staf (`SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, `TEACHER`).
   - Domain produksi: **`https://admin.<domain>`** (pengembangan lokal: **`http://localhost:5173`**).
3. **Berbagi Paket Inti Monorepo**:
   - `apps/parents-pwa` wajib menggunakan **`@sakura/ui`** (design tokens & komponen shadcn/ui), **`@sakura/shared`** (enum, skema Zod, helper domain murni), dan **`@sakura/api-client`** (klien REST/WS bertipe) agar tidak ada duplikasi logika maupun penyimpangan desain.
4. **Admin Impersonation Lintas Aplikasi**:
   - Saat staf mengaktifkan **"Login As Parent"** dari `apps/admin-web`, sistem **langsung meluncurkan/mengarahkan browser ke `apps/parents-pwa`** lengkap dengan **Impersonation Banner** di bagian atas layar.
   - Autentikasi sesi dibagi secara aman melalui **cookie `HttpOnly` lintas subdomain** (`COOKIE_DOMAIN=.<domain>` pada produksi, dan *shared host cookie* pada `localhost` untuk pengembangan lokal).

---

## 4. Arsitektur Admin Impersonation ("Login As Parent") Lintas Aplikasi

Alur berikut memastikan staf (`SUPER_ADMIN`, `OWNER`, atau `BRANCH_ADMIN` khusus cabangnya sendiri) melihat tampilan Portal Orang Tua yang **persis sama** dengan yang dilihat wali murid, dengan **PostgreSQL RLS target** tetap aktif dan **jejak audit penuh** tercatat di backend:

```mermaid
sequenceDiagram
    actor Staff as Staf Admin atau Owner
    participant AdminWeb as admin-web
    participant API as sakura-api
    participant DB as PostgreSQL
    participant ParentPWA as parents-pwa

    Staff->>AdminWeb: Pilih akun PARENT di ImpersonationSwitcher
    AdminWeb->>API: POST /api/v1/auth/impersonation/start
    API->>DB: Validasi hak akses realUser dan batas cabang
    API->>DB: Catat impersonation_audit_logs dan security_audit_logs
    API->>DB: Update auth_sessions dengan impersonated_user_id dan TTL 60 mnt
    API-->>AdminWeb: 200 OK dengan cookie HttpOnly tetap aktif
    AdminWeb->>ParentPWA: Redirect ke VITE_PARENTS_PWA_URL
    ParentPWA->>API: GET /api/v1/auth/me dengan credentials include
    Note over ParentPWA,API: Browser otomatis mengirim cookie lintas subdomain
    API->>DB: Muat sesi dan terapkan konteks RLS milik PARENT target
    API-->>ParentPWA: realUser, effectiveUser PARENT, dan impersonation expiresAt
    ParentPWA-->>Staff: Tampilkan UI asli orang tua + Impersonation Banner sticky
    Staff->>ParentPWA: Klik "Kembali ke Akun Saya"
    ParentPWA->>API: POST /api/v1/auth/impersonation/stop
    API->>DB: Bersihkan impersonation di auth_sessions dan tutup audit log
    API-->>ParentPWA: 200 OK dengan sesi asli realUser dipulihkan
    ParentPWA->>AdminWeb: Redirect kembali ke VITE_ADMIN_WEB_URL
```

### Ringkasan Tahapan

1. Staf memilih akun `PARENT` melalui `ImpersonationSwitcher` di `apps/admin-web`, yang memanggil `POST /api/v1/auth/impersonation/start`.
2. `@sakura/api` memvalidasi otorisasi berdasarkan **`realUser`** (bukan `effectiveUser`), mencatat audit log ke `impersonation_audit_logs` dan `security_audit_logs`, lalu memperbarui `auth_sessions` (`impersonated_user_id`, batas waktu **60 menit**) tanpa mengganti cookie sesi `HttpOnly` yang sudah ada (`sakura.session_token` / cookie sesi Better Auth).
3. `apps/admin-web` langsung mengarahkan browser ke **`VITE_PARENTS_PWA_URL`** (`https://portal.<domain>` atau `http://localhost:5174`).
4. Browser secara otomatis menyertakan cookie sesi `HttpOnly` pada permintaan lintas subdomain (`Domain=.<domain>`) atau antar-port di `localhost`.
5. `apps/parents-pwa` memanggil `GET /api/v1/auth/me` (`credentials: 'include'`), menerima payload `realUser`, `effectiveUser` (`PARENT`), dan `impersonation` (`expiresAt`), lalu menampilkan **Impersonation Banner** *sticky* di bagian atas UI asli orang tua. Di sisi database, **PostgreSQL RLS** otomatis membatasi data ke milik `PARENT` target, sementara dekorator **`@DisallowImpersonation()`** memblokir endpoint sensitif.
6. Saat staf menekan **"Kembali ke Akun Saya"** di `apps/parents-pwa`, aplikasi memanggil `POST /api/v1/auth/impersonation/stop` lalu mengarahkan browser kembali ke **`VITE_ADMIN_WEB_URL`** (`https://admin.<domain>` atau `http://localhost:5173`).

---

## 5. Konfigurasi Cookie, Domain & Keamanan

### Variabel Lingkungan (Lokal vs Produksi)

| Variabel | Lokasi / Penggunaan | Lokal (Dev) | Produksi |
| :--- | :--- | :--- | :--- |
| **`COOKIE_DOMAIN`** | `@sakura/api` (di `auth-cookie.util.ts` & `better-auth.service.ts`) | *(kosong)* — cookie pada `localhost` otomatis berlaku lintas port (`5173`, `5174`, `4000`) | `.sakamoto-center.id` *(ganti dengan root domain produksi diawali titik)* |
| **`CORS_ORIGIN`** | `@sakura/api` (daftar putih eksplisit, dipisah koma) | `http://localhost:5173,http://localhost:5174` | `https://admin.sakamoto-center.id,https://portal.sakamoto-center.id` |
| **`VITE_PARENTS_PWA_URL`** | `apps/admin-web` (tujuan redirect saat impersonate `PARENT`) | `http://localhost:5174` | `https://portal.sakamoto-center.id` |
| **`VITE_ADMIN_WEB_URL`** | `apps/parents-pwa` (tujuan redirect saat keluar impersonation) | `http://localhost:5173` | `https://admin.sakamoto-center.id` |
| **Google OAuth2 Origins** | Google Cloud Console (lihat [Setup Google OAuth2](/architecture/google-oauth2-setup/)) | `http://localhost:4000`, `http://localhost:5173`, `http://localhost:5174` | `https://api.sakamoto-center.id`, `https://admin.sakamoto-center.id`, `https://portal.sakamoto-center.id` |

### Atribut Cookie Sesi (Sudah Diimplementasikan)

Pada `apps/api/src/modules/auth/application/auth-cookie.util.ts`, cookie sesi `sakura.session_token` dikonfigurasi dengan:

- **`HttpOnly`**: tidak dapat dibaca oleh JavaScript sisi klien (mitigasi XSS).
- **`SameSite=Lax`**: kompatibel dengan alur redirect lintas subdomain & OAuth2 callback sambil melindungi dari CSRF lintas situs.
- **`Path=/`**: tersedia di seluruh endpoint API.
- **`Secure`**: aktif otomatis saat `NODE_ENV=production` (wajib HTTPS).
- **`Domain=<COOKIE_DOMAIN>`**: ditambahkan otomatis apabila `COOKIE_DOMAIN` terisi.

### Pagar Keamanan (*Security Guardrails*)

- **Whitelist `CORS_ORIGIN` ketat**: jangan pernah menggunakan `*` dengan `credentials: true`.
- **HTTPS wajib di produksi**: seluruh subdomain (`api.*`, `admin.*`, `portal.*`) wajib menggunakan TLS/HTTPS dengan atribut `Secure`.
- **Blokir aksi sensitif**: endpoint yang ditandai `@DisallowImpersonation()` tetap ditolak selama sesi impersonation aktif.
- **Kedaluwarsa otomatis**: sesi impersonation otomatis berakhir setelah **60 menit** (`IMPERSONATION_TTL_MINUTES`).
- **Audit trail tidak dapat diubah**: setiap aksi mulai/ganti/berhenti impersonation tercatat di `impersonation_audit_logs` dan `security_audit_logs`.

---

## 6. Rencana Transisi dari Kondisi Saat Ini

Saat keputusan ini ditulis, **`apps/parents-pwa` belum di-*scaffold***. Rute `/parent-portal` di `apps/admin-web` (`apps/admin-web/src/features/auth/parent-portal-preview-page.tsx`) berfungsi sebagai **placeholder sementara** untuk memverifikasi autentikasi dan impersonation akun `PARENT` pada Domain 1.

Saat `apps/parents-pwa` mulai dibangun:

1. **Tampilkan `ImpersonationBanner` di `apps/parents-pwa`** (diekstrak ke komponen bersama atau diselaraskan dengan banner kuning di `admin-web`) lengkap dengan sisa waktu dan tombol **"Kembali ke Akun Saya"** yang mengarahkan kembali ke `VITE_ADMIN_WEB_URL`.
2. **Perbarui `ImpersonationSwitcher` di `apps/admin-web`** agar ketika target memiliki peran `PARENT` dan `VITE_PARENTS_PWA_URL` terkonfigurasi, browser langsung diarahkan ke `VITE_PARENTS_PWA_URL` (hanya *fallback* ke `/parent-portal` jika variabel belum diset).
3. **Hapus / pensiunkan `ParentPortalPreviewPage`** di `apps/admin-web` setelah `apps/parents-pwa` aktif di lingkungan dev maupun produksi.

