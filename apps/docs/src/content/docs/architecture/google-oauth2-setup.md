---
title: "Panduan Setup Google OAuth2"
description: "Langkah demi langkah konfigurasi Google Cloud OAuth2 untuk login Gmail di SAKURA (Better Auth)."
---

Panduan ini menjelaskan cara mengonfigurasi **Google OAuth2 (Login dengan Gmail)** untuk **SAKURA** (`@sakura/api` dengan **Better Auth** + `@sakura/admin-web`), baik untuk pengembangan lokal maupun produksi.

---

## 1. Arsitektur Singkat & Aturan *Invite-Only*

SAKURA menerapkan kebijakan **invite-only** (pendaftaran publik dinonaktifkan). Google OAuth2 hanya mengautentikasi pengguna yang **email-nya sudah terdaftar dan aktif** di tabel `users`:

- **`auth_accounts`**: otomatis menautkan identitas Google (`provider_id = 'google'`) ke baris `users` yang cocok berkat `trustedProviders: ['google']`.
- **Email belum terdaftar**: ditolak oleh `databaseHooks.user.create.before` dengan error `ACCOUNT_NOT_PROVISIONED`.
- **Akun nonaktif (`is_active = false`)**: ditolak oleh `databaseHooks.session.create.before` dengan error `ACCOUNT_INACTIVE`.
- **Audit Log**: setiap login Google yang berhasil otomatis dicatat di `security_audit_logs` (`event_type = 'LOGIN_SUCCESS'`, `metadata.provider = 'better-auth'`).

```mermaid
sequenceDiagram
    actor Staff as Staf (Super Admin / Owner / Admin / Guru)
    participant Web as admin-web (localhost:5173)
    participant API as sakura-api (localhost:4000)
    participant Google as Google OAuth2
    participant DB as PostgreSQL (SYSTEM_AUTH)

    Staff->>Web: Klik "Masuk dengan Google"
    Web->>API: POST /api/auth/sign-in/social (provider=google)
    API-->>Web: Redirect URL Google OAuth2 (PKCE)
    Web->>Google: Login & pilih akun Gmail
    Google-->>API: GET /api/auth/callback/google?code=...&state=...
    API->>DB: Cari users berdasarkan LOWER(email)
    alt Email belum terdaftar
        DB-->>API: Tidak ditemukan -> Tolak (ACCOUNT_NOT_PROVISIONED)
    else Akun is_active = false
        DB-->>API: Nonaktif -> Tolak (ACCOUNT_INACTIVE)
    else Aktif & cocok
        API->>DB: Upsert auth_accounts (google) + buat auth_sessions
        API->>DB: Catat security_audit_logs (LOGIN_SUCCESS)
        API-->>Web: Set cookie HttpOnly sakura.session_token & redirect ke /
    end
```

---

## 2. Langkah 1 — Buat Project di Google Cloud Console

1. Buka [Google Cloud Console](https://console.cloud.google.com/).
2. Klik pemilih project di bagian atas → **New Project**.
3. Isi nama project, misalnya **`SAKURA Sakamoto Center`**, lalu klik **Create**.
4. Pastikan project tersebut sudah terpilih di header atas sebelum lanjut ke langkah berikutnya.

---

## 3. Langkah 2 — Konfigurasi OAuth Consent Screen (*Google Auth Platform*)

1. Buka menu **APIs & Services** → **OAuth consent screen** (atau **Google Auth Platform** → **Overview** / **Branding**).
2. Jika diminta memilih tipe pengguna (*Audience*):
   - Pilih **External** (karena staf dan orang tua menggunakan akun Gmail pribadi `@gmail.com`, bukan satu organisasi Google Workspace).
3. Isi informasi **Branding**:
   - **App name**: `SAKURA — Sakamoto Center`
   - **App logo**: unggah aset siap pakai `apps/docs/public/sakura-google-oauth-logo-512.png` (`512×512 px`, PNG latar putih dengan zona aman lingkaran sesuai panduan Google)
   - **User support email**: `admin@sakuracenter.id` (atau email admin resmi center)
   - **Developer contact email**: email tim pengembang/owner
   - *(Khusus Produksi)* **Authorized domains**: masukkan domain utama Anda: `sakuracenter.id` (verifikasi sekali di **Google Search Console** melalui DNS TXT record di Cloudflare).
   - *(Khusus Produksi)* **App domain URLs** (dilayani statis oleh `@sakura/landing` di Cloudflare Pages):
     - **Application home page**: `https://www.sakuracenter.id`
     - **Application privacy policy link**: `https://www.sakuracenter.id/privacy` *(versi Bahasa Inggris untuk kemudahan verifikasi; Bahasa Indonesia tersedia di `/id/privacy`)*
     - **Application terms of service link**: `https://www.sakuracenter.id/terms` *(versi Bahasa Indonesia tersedia di `/id/terms`)*
4. **Scopes (Izin Akses)**:
   - Pastikan hanya memakai scope dasar non-sensitif: `openid`, `.../auth/userinfo.email`, dan `.../auth/userinfo.profile`.
   - Scope ini **tidak** memerlukan audit keamanan berbayar dari Google.
5. **Test Users vs. Production**:
   - Selama status masih **Testing** (cocok untuk lokal/staging), buka tab **Audience** → **Test users** → klik **Add users**, lalu tambahkan semua email Gmail yang akan diuji (mis. `jeffreycahyono@gmail.com`, email Vanny, Dina, Bella, dan guru).
   - Saat siap *go-live* untuk seluruh staf dan orang tua, klik **Publish App** agar status berubah menjadi **In production** (tidak dibatasi daftar test users).

---

## 4. Langkah 3 — Buat OAuth 2.0 Client ID

1. Buka **APIs & Services** → **Credentials** (atau **Google Auth Platform** → **Clients**).
2. Klik **+ Create Credentials** → **OAuth client ID**.
3. Pilih **Application type**: **`Web application`**.
4. Isi **Name**: misalnya `SAKURA Web (Local)` (disarankan membuat client terpisah untuk **Local** dan **Production**).
5. Isi **Authorized JavaScript origins**:

   | Environment | Authorized JavaScript origins |
   | :--- | :--- |
   | **Lokal (Dev)** | `http://localhost:4000`<br>`http://localhost:5173` |
   | **Produksi** | `https://api.sakuracenter.id`<br>`https://admin.sakuracenter.id`<br>`https://parent.sakuracenter.id` *(saat `parents-pwa` aktif)* |

6. Isi **Authorized redirect URIs** (wajib **persis** termasuk path Better Auth `/api/auth/callback/google`):

   | Environment | Authorized redirect URIs |
   | :--- | :--- |
   | **Lokal (Dev)** | `http://localhost:4000/api/auth/callback/google` |
   | **Produksi** | `https://api.sakuracenter.id/api/auth/callback/google` |

7. Klik **Create**, lalu simpan nilai **Client ID** dan **Client Secret** yang muncul.

> **Catatan keamanan:** Jangan pernah menyimpan `GOOGLE_CLIENT_SECRET` di Git, file frontend (`VITE_*`), atau repositori publik.

---

## 5. Langkah 4 — Konfigurasi Variabel Lingkungan (`.env`)

Tambahkan/perbarui variabel berikut di file root `.env` (mengacu pada `.env.example`):

### Contoh `.env` Lokal

```bash
NODE_ENV=development
AUTH_MODE=enforced

# Buat secret acak minimal 32 byte: openssl rand -base64 32
BETTER_AUTH_SECRET=<hasil-openssl-rand-base64-32>
BETTER_AUTH_URL=http://localhost:4000
CORS_ORIGIN=http://localhost:5173

# Kredensial dari Google Cloud Console (Langkah 3)
GOOGLE_CLIENT_ID=<client-id-anda>.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=<client-secret-anda>

# Biarkan kosong pada localhost
COOKIE_DOMAIN=

BOOTSTRAP_SUPER_ADMIN_EMAIL=jeffreycahyono@gmail.com
IMPERSONATION_TTL_MINUTES=60
```

### Contoh `.env` Produksi

```bash
NODE_ENV=production
AUTH_MODE=enforced

BETTER_AUTH_SECRET=<secret-acak-produksi-min-32-byte>
BETTER_AUTH_URL=https://api.sakuracenter.id
CORS_ORIGIN=https://admin.sakuracenter.id,https://parent.sakuracenter.id

GOOGLE_CLIENT_ID=<client-id-produksi>.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=<client-secret-produksi>

# Membagikan cookie sesi HttpOnly antar subdomain (admin & parent)
COOKIE_DOMAIN=.sakuracenter.id

BOOTSTRAP_SUPER_ADMIN_EMAIL=jeffreycahyono@gmail.com
IMPERSONATION_TTL_MINUTES=60
```

> **Penting saat menjalankan `@sakura/api` lokal:**
> `@sakura/api` memuat `.env` dari root monorepo secara otomatis (dengan prioritas `.env` lokal di `apps/api/.env` jika ada), sehingga `pnpm api:dev` langsung membaca `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, dan `AUTH_MODE` tanpa perlu `source .env`:
>
> ```bash
> pnpm api:dev
> ```

---

## 6. Langkah 5 — Pastikan Email Staf Sudah Terdaftar di Tabel `users`

1. Jalankan migrasi dan seed awal untuk memastikan akun bootstrap `SUPER_ADMIN` tersedia:
   ```bash
   pnpm db:migrate && pnpm db:seed
   ```
   Secara default `jeffreycahyono@gmail.com` langsung dibuat dengan peran `SUPER_ADMIN` dan `is_active = true`.
2. Untuk staf lain (**Vanny**, **Dina**, **Bella**, dan para **Guru**), pastikan kolom **`users.email`** menyimpan alamat **Gmail asli** mereka (huruf besar/kecil dinormalisasi otomatis ke lowercase) dan status **`is_active = true`**:
   - Login sebagai `SUPER_ADMIN` / `OWNER` → buka menu **Staf & Pengguna** → klik **Ubah** pada staf terkait → isi alamat Gmail yang benar → **Simpan Perubahan**.
   - Untuk **Orang Tua (`PARENT`)**, email dapat diisi oleh Admin saat registrasi atau ditautkan otomatis saat *account linking* Google OAuth2—baik setelah verifikasi **WhatsApp OTP** maupun secara proaktif melalui **Google One Tap** di `parents-pwa` setelah orang tua berhasil masuk via WhatsApp (*Signed Login Link* / *OTP*).

---

## 7. Langkah 6 — Uji Coba End-to-End & Verifikasi Audit Log

1. Pastikan API dan Admin Web berjalan (dengan `.env` sudah dimuat):
   ```bash
   # Terminal 1
   set -a && source .env && set +a && pnpm api:dev

   # Terminal 2
   pnpm admin:dev
   ```
2. Buka `http://localhost:5173` (otomatis diarahkan ke `/login`).
3. Pada tab **Staf (Email / Google)**, klik tombol **Masuk dengan Google**.
4. Pilih akun **`jeffreycahyono@gmail.com`** dan setujui halaman konfirmasi Google.
5. Pastikan Anda diarahkan kembali ke `/` dan masuk sebagai **Jeffrey Cahyono (`Super Admin`)** dengan akses ke cabang **TKI** & **KBP** serta menu **Log Audit**.
6. Verifikasi penautan akun & audit log:
   - Buka **`/audit`** → tab **`Log Keamanan`** → pastikan muncul baris `LOGIN_SUCCESS` dengan metadata `provider: 'better-auth'` untuk `Jeffrey Cahyono`.
   - Di database (`auth_accounts`), pastikan baris dengan `provider_id = 'google'` telah terbentuk untuk `user_id` tersebut.
7. *(Uji negatif yang disarankan)* Coba login dengan akun Gmail lain yang **belum** terdaftar di tabel `users` — pastikan ditolak (`ACCOUNT_NOT_PROVISIONED`) dan tidak membuat baris user baru.

---

## 8. Troubleshooting Umum

| Gejala / Error | Penyebab Umum | Solusi |
| :--- | :--- | :--- |
| `Error 400: redirect_uri_mismatch` | URL callback di Google Cloud Console tidak persis sama dengan `BETTER_AUTH_URL + /api/auth/callback/google`. | Pastikan Authorized redirect URI persis `http://localhost:4000/api/auth/callback/google` (tanpa trailing slash) dan sesuai `BETTER_AUTH_URL`. |
| `Error 403: access_denied` | Aplikasi masih dalam mode **Testing** dan email Google belum ditambahkan sebagai Test User. | Buka **Google Auth Platform → Audience → Test users**, tambahkan email Gmail tersebut (atau publikasikan app ke **In production**). |
| `ACCOUNT_NOT_PROVISIONED` | Email Google valid, tetapi belum terdaftar di tabel `users` SAKURA. | Login sebagai `SUPER_ADMIN`/`OWNER`, daftarkan email Gmail tersebut pada menu **Staf & Pengguna** (peran `OWNER`/`BRANCH_ADMIN`/`TEACHER`). |
| `ACCOUNT_INACTIVE` | Akun ada di tabel `users`, tetapi `is_active = false`. | Aktifkan kembali akun di menu **Staf & Pengguna** oleh `SUPER_ADMIN`/`OWNER`. |
| `"Login Google belum tersedia"` | `GOOGLE_CLIENT_ID` atau `GOOGLE_CLIENT_SECRET` kosong saat API dijalankan. | Periksa root `.env` dan pastikan API dinyalakan dengan `set -a && source .env && set +a && pnpm api:dev`, lalu restart API. |
| Cookie sesi hilang setelah redirect | `CORS_ORIGIN`, `BETTER_AUTH_URL`, atau `COOKIE_DOMAIN` tidak selaras (atau `NODE_ENV=production` di HTTP non-HTTPS). | Pada lokal, biarkan `COOKIE_DOMAIN` kosong dan `NODE_ENV=development`. Pada produksi, gunakan HTTPS dan `COOKIE_DOMAIN=.domain-anda`. |
