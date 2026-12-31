---
title: "Panduan Setup Google Sheets API (Read-Only)"
description: "Langkah demi langkah konfigurasi Google Cloud Service Account untuk sinkronisasi data siswa dari Google Sheets (read-only) di SAKURA."
---

Panduan ini menjelaskan cara mengonfigurasi **Google Sheets API (Read-Only)** menggunakan **Service Account** di Google Cloud Console untuk fitur **Sinkronisasi Data Siswa** (`/students/sync`) di SAKURA (`@sakura/api` + `@sakura/admin-web`).

Dengan Service Account, Google Sheet data siswa setiap cabang **tetap bersifat privat** (tidak perlu disetel *"Anyone with the link"*) — Admin cabang cukup membagikan sheet sebagai **Viewer** ke satu email Service Account SAKURA.

---

## 1. Perbandingan Mode Koneksi

| Mode | Kebutuhan Setup | Privasi Sheet | Dukungan Multi-Tab |
| :--- | :--- | :--- | :--- |
| **Service Account (Direkomendasikan)** | Enable Sheets API + buat Service Account key + set `.env` | **Privat** (*share* sebagai `Viewer` ke email SA) | **Penuh** (deteksi judul & semua tab otomatis) |
| **Link Publik / CSV Fallback** | Tidak perlu setup GCP | Harus *"Anyone with the link can view"* | Terbatas pada tab `gid` di URL |

> Tanpa kredensial Service Account, SAKURA otomatis memakai **Link Publik / CSV Fallback** agar pengembangan lokal tetap cepat. Untuk operasional produksi cabang TKI & KBP, **gunakan Service Account**.

---

## 2. Alur Kerja Autentikasi

```mermaid
sequenceDiagram
    actor Admin as Admin Cabang (TKI / KBP)
    participant Web as admin-web (/students/sync)
    participant API as sakura-api (GoogleSheetsAdapter)
    participant OAuth as Google OAuth2 Token
    participant Sheets as Google Sheets API v4

    Admin->>Web: Tempel URL Google Sheet & klik "Periksa Sheet"
    Web->>API: POST /api/v1/students/sync/google-sheet/inspect
    API->>API: Buat RS256 JWT (scope: spreadsheets.readonly)
    API->>OAuth: Tukar JWT dengan access_token (di-cache ~59 menit)
    OAuth-->>API: access_token
    API->>Sheets: GET /v4/spreadsheets/{id}?fields=properties.title,sheets...
    Sheets-->>API: Judul & daftar tab worksheet
    API-->>Web: Pilihan tab + baris header untuk ditarik
```

---

## 3. Langkah 1 — Pilih atau Buat Project di Google Cloud Console

1. Buka [Google Cloud Console](https://console.cloud.google.com/).
2. Gunakan project SAKURA yang sama dengan [Panduan Setup Google OAuth2](/architecture/google-oauth2-setup/) (mis. **`SAKURA Sakamoto Center`**), atau buat project baru lewat pemilih project di header atas → **New Project**.
3. Pastikan project yang benar sudah aktif di header atas.

---

## 4. Langkah 2 — Aktifkan Google Sheets API

1. Buka menu **APIs & Services** → **Library**.
2. Cari **`Google Sheets API`**.
3. Klik hasil **Google Sheets API**, lalu klik **Enable**.
4. Tunggu beberapa detik hingga status berubah menjadi **API Enabled**.

> **Catatan:** Anda **tidak** perlu mengaktifkan Google Drive API untuk fitur ini karena `GoogleSheetsAdapter` membaca langsung menggunakan Spreadsheet ID dari URL (`https://docs.google.com/spreadsheets/d/{spreadsheetId}/...`).

---

## 5. Langkah 3 — Buat Service Account

1. Buka menu **IAM & Admin** → **Service Accounts**.
2. Klik **+ Create Service Account**.
3. Isi **Service account details**:
   - **Service account name**: `sakura-sheets-sync`
   - **Service account ID**: otomatis terisi (contoh: `sakura-sheets-sync`)
   - **Service account description**: `Read-only Google Sheets access for SAKURA student roster sync`
4. Klik **Create and continue**.
5. Pada bagian **Grant this service account access to project** (Role):
   - **Lewati / biarkan kosong** (*No project role needed*). Akses diberikan secara eksplisit per Google Sheet melalui tombol *Share* (**prinsip least privilege**).
6. Klik **Continue**, lalu **Done**.
7. Salin **Email Service Account** yang baru dibuat, misalnya:
   ```text
   sakura-sheets-sync@nama-project-123456.iam.gserviceaccount.com
   ```

---

## 6. Langkah 4 — Buat & Unduh Private Key (JSON)

1. Di daftar **Service Accounts**, klik email `sakura-sheets-sync@...` yang baru dibuat.
2. Buka tab **Keys**.
3. Klik **Add Key** → **Create new key**.
4. Pilih tipe kunci **JSON**, lalu klik **Create**.
5. File `.json` akan otomatis terunduh ke komputer Anda (contoh: `nama-project-123456-abc123def456.json`).

> **Peringatan Keamanan:**
> - **Jangan** commit file JSON key ke Git atau menaruhnya di folder frontend (`apps/admin-web` / `VITE_*`).
> - Simpan file asli di *password manager* tim, dan hapus dari folder `Downloads` setelah selesai disalin ke `.env` / secret manager server.

---

## 7. Langkah 5 — Konfigurasi Variabel Lingkungan (`.env`)

`GoogleSheetsAdapter` mendukung **2 cara konfigurasi** di file root `.env` (atau environment server produksi). Pilih **salah satu**:

### Opsi A — Pasang Email + Private Key Terpisah (Paling Jelas)

Buka file JSON yang diunduh, lalu salin nilai `client_email` dan `private_key`:

```bash
GOOGLE_SERVICE_ACCOUNT_EMAIL=sakura-sheets-sync@nama-project-123456.iam.gserviceaccount.com
GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG...\n-----END PRIVATE KEY-----\n"
```

> Pastikan seluruh `\n` tetap dipertahankan di dalam tanda kutip ganda (`"..."`) — `GoogleSheetsAdapter` otomatis mengonversi `\\n` menjadi baris baru saat menandatangani JWT.

### Opsi B — Satu Variabel `GOOGLE_SERVICE_ACCOUNT_JSON` (Cocok untuk Docker/Cloud Secret)

Bisa berupa string JSON satu baris **atau** hasil encode **Base64** (disarankan agar tidak bermasalah dengan escape karakter):

```bash
# Hasilkan string Base64 (Linux/macOS):
base64 -w 0 nama-project-123456-abc123def456.json

# Tempel ke .env:
GOOGLE_SERVICE_ACCOUNT_JSON=ewogICJ0eXBlIjogInNlcnZpY2VfYWNjb3VudCIsCiAg...
```

> Jika kedua opsi diisi, `GOOGLE_SERVICE_ACCOUNT_JSON` diprioritaskan terlebih dahulu. Setelah mengubah `.env`, **restart** server `@sakura/api`.

---

## 8. Langkah 6 — Bagikan Google Sheet Cabang (Read-Only)

Lakukan langkah ini untuk setiap Google Sheet cabang (mis. TKI dan KBP):

1. Buka Google Sheet data siswa cabang.
2. Klik tombol **Share** di kanan atas.
3. Tempel email Service Account (`sakura-sheets-sync@...@iam.gserviceaccount.com`).
4. Pastikan peran (role) dipilih **`Viewer`** (*Pelihat / Read-Only*) — **bukan** Editor.
5. Hapus centang **Notify people** (tidak wajib karena ini akun robot).
6. Klik **Share**.

> Tip: Di halaman `/students/sync` pada `admin-web`, email Service Account tampil langsung lengkap dengan tombol **Salin Email** sehingga Admin Cabang tidak perlu menghafalnya.

---

## 9. Verifikasi Koneksi

1. Pastikan `@sakura/api` sudah berjalan dengan `.env` terbaru.
2. Login ke `admin-web` sebagai `SUPER_ADMIN`, `OWNER`, atau `BRANCH_ADMIN`.
3. Buka menu **Siswa** → klik **Sinkronisasi Sheet** (`/students/sync`).
4. Periksa badge status di kanan atas:
   - Badge hijau **`Google Sheets SA Aktif`** menandakan kredensial Service Account sudah terbaca.
5. Tempel URL Google Sheet cabang di tab **Google Sheets**, lalu klik **Periksa Sheet**.
6. Judul spreadsheet dan daftar tab worksheet akan muncul di dropdown — siap untuk **Baca Data & Lanjut** dan disimpan sebagai profil cabang (*1-klik pull* berikutnya).

---

## 10. Troubleshooting Umum

| Gejala / Error | Penyebab | Solusi |
| :--- | :--- | :--- |
| Badge masih **`Google Sheets (Link Publik / CSV)`** | Env belum terbaca atau `private_key` tidak mengandung `PRIVATE KEY` | Cek penulisan `.env`, pastikan API sudah di-restart, atau coba Opsi B (Base64). |
| **`GOOGLE_SHEET_ACCESS_DENIED`** (*403 Forbidden*) | Sheet belum di-share ke email Service Account | Buka sheet → **Share** → tambahkan email Service Account sebagai **Viewer**. |
| **`GOOGLE_SHEET_NOT_FOUND`** (*404*) | URL/Spreadsheet ID salah atau file sudah dihapus | Salin ulang URL lengkap dari browser (`https://docs.google.com/spreadsheets/d/.../edit`). |
| **`GOOGLE_AUTH_FAILED`** | Jam server melenceng, key dicabut, atau Sheets API belum aktif | Pastikan **Google Sheets API** berstatus Enabled, jam server (NTP) akurat, dan key belum dihapus di tab **Keys**. |
| **`INVALID_GOOGLE_SHEET_URL`** | URL bukan dari `docs.google.com/spreadsheets/d/...` | Pastikan memakai tautan Google Sheets asli (bukan link Google Drive `/file/d/...` untuk file `.xlsx` mentah). |
