---
title: "Panduan Setup IDrive e2 S3 Object Storage"
description: "Konfigurasi penyimpanan objek S3 khusus (IDrive e2) untuk semua gambar dan dokumen di SAKURA."
---

Panduan ini menjelaskan arsitektur dan konfigurasi **IDrive e2 (S3-Compatible Object Storage)** sebagai penyimpanan tunggal untuk seluruh gambar dan dokumen di **SAKURA** (`@sakura/api`, `@sakura/admin-web`, dan `@sakura/parents-pwa`).

---

## 1. Arsitektur Penyimpanan & Keamanan (Private Bucket + RLS)

Semua berkas yang dikelola SAKURA disimpan di **1 bucket privat IDrive e2** dengan isolasi berbasis *key prefix* lingkungan (`S3_KEY_PREFIX`: `dev/`, `staging/`, `prod/`), isolasi cabang melalui **PostgreSQL Row-Level Security (RLS)** pada tabel `storage_objects`, serta akses baca melalui **presigned `GET` URL** berumur pendek (default 15 menit).

```mermaid
sequenceDiagram
    actor User as Staf / Orang Tua
    participant API as sakura-api (Fastify)
    participant DB as PostgreSQL (storage_objects + RLS)
    participant S3 as IDrive e2 (ap-southeast-1, Private)

    User->>API: POST /api/v1/storage/upload (multipart: file, category, branchId)
    API->>API: Validasi RBAC, ukuran & magic bytes (PNG/JPEG/WebP/PDF)
    API->>S3: PutObject (key: {prefix}/branches/{branchId}/{folder}/{uuid}.{ext})
    S3-->>API: 200 OK
    API->>DB: INSERT storage_objects (RLS terverifikasi)
    API->>S3: Presign GetObject (TTL 900 detik)
    API-->>User: { id, objectKey, signedUrl, ... }

    User->>API: PATCH /api/v1/branches/:id { logoUrl: objectKey }
    API->>DB: Validasi objectKey (status=UPLOADED, category & branch cocok)
    API-->>User: Branch DTO + logoSignedUrl (presigned GET)
```

### Aturan Kunci Arsitektur
- **Canonical S3 Object Key di Database**: Kolom seperti `branches.logo_url`, `branches.director_signature_url`, `users.signature_image_url`, `students.upt_worksheet_url`, `monthly_reports.pdf_file_url`, `invoice_payments.proof_image_url`, dan `reward_catalog_items.image_url` menyimpan **object key** (bukan URL *presigned* yang kedaluwarsa dan bukan URL eksternal bebas).
- **Validasi *Magic Bytes***: Setiap unggahan diperiksa isi *byte* aslinya (bukan sekadar ekstensi atau `Content-Type` dari browser).
- **Avatar Google OAuth2 (`users.image`)**: Tetap mendukung URL profil Google dari OAuth2 sekaligus mendukung unggahan kustom `USER_AVATAR` ke IDrive e2.

---

## 2. Konvensi Kategori & Struktur Object Key

| Kategori (`storage_category_enum`) | Kolom Referensi | Format & Batas Ukuran | Pola Object Key |
| :--- | :--- | :--- | :--- |
| `BRANCH_LOGO` | `branches.logo_url` | PNG, JPEG, WebP · ≤ 2 MB | `{prefix}/branches/{branchId}/logo/{uuid}.{ext}` |
| `DIRECTOR_SIGNATURE` | `branches.director_signature_url` | PNG, WebP · ≤ 2 MB | `{prefix}/branches/{branchId}/director-signature/{uuid}.{ext}` |
| `TEACHER_SIGNATURE` | `users.signature_image_url` | PNG, WebP · ≤ 2 MB | `{prefix}/users/{userId}/signature/{uuid}.{ext}` |
| `USER_AVATAR` | `users.image` | PNG, JPEG, WebP · ≤ 2 MB | `{prefix}/users/{userId}/avatar/{uuid}.{ext}` |
| `UPT_WORKSHEET` | `students.upt_worksheet_url` | PDF, PNG, JPEG, WebP · ≤ 10 MB | `{prefix}/branches/{branchId}/upt-worksheets/{uuid}.{ext}` |
| `MONTHLY_REPORT_PDF` | `monthly_reports.pdf_file_url` | PDF · ≤ 15 MB | `{prefix}/branches/{branchId}/reports/{uuid}.pdf` |
| `PAYMENT_PROOF` | `invoice_payments.proof_image_url` | PNG, JPEG, WebP, PDF · ≤ 5 MB | `{prefix}/branches/{branchId}/payment-proofs/{uuid}.{ext}` |
| `REWARD_PRIZE_IMAGE` | `reward_catalog_items.image_url` | PNG, JPEG, WebP · ≤ 5 MB | `{prefix}/branches/{branchId}/rewards/{uuid}.{ext}` |

---

## 3. Konfigurasi Variabel Lingkungan (`.env`)

Tambahkan variabel berikut pada root `.env` (mengacu pada `.env.example`):

```bash
# Dedicated S3 Object Storage (IDrive e2)
S3_ENDPOINT=https://s3.ap-southeast-1.idrivee2.com
S3_REGION=ap-southeast-1
S3_BUCKET=sakura
S3_ACCESS_KEY_ID=<access-key-id-anda>
S3_SECRET_ACCESS_KEY=<secret-access-key-anda>
S3_FORCE_PATH_STYLE=true
S3_PRESIGNED_URL_TTL_SECONDS=900
S3_KEY_PREFIX=dev
```

> **Produksi & Keamanan:** Gunakan `S3_KEY_PREFIX=prod` untuk lingkungan produksi dan **buat pasangan Access Key ID / Secret Access Key khusus produksi** (jangan memakai ulang key pengembangan atau menyimpannya ke Git).

---

## 4. Verifikasi Koneksi Langsung (*Smoke Test*)

Jalankan skrip uji end-to-end terhadap IDrive e2 untuk memastikan `HeadBucket`, `PutObject`, `Presigned GET`, dan `DeleteObject` berfungsi normal:

```bash
pnpm --filter @sakura/api s3:smoke-test
```

Output yang diharapkan:
```text
[s3-smoke-test] 1/4 HeadBucket OK
[s3-smoke-test] 2/4 PutObject OK (dev/_smoke-test/<uuid>.png)
[s3-smoke-test] 3/4 Presigned GET fetch + byte match OK (70 bytes)
[s3-smoke-test] 4/4 DeleteObject OK
[s3-smoke-test] PASS: Dedicated IDrive e2 S3 storage is fully operational.
```

---

## 5. Troubleshooting Umum

| Gejala / Error | Penyebab | Solusi |
| :--- | :--- | :--- |
| `SignatureDoesNotMatch` / `InvalidAccessKeyId` | Kredensial salah atau tidak cocok dengan endpoint region. | Pastikan `S3_ENDPOINT`, `S3_REGION` (`ap-southeast-1`), dan Access Key aktif di konsol IDrive e2. |
| `MissingContentLength` / checksum error di SDK v3 | Default CRC32 checksum pada `@aws-sdk/client-s3` v3. | `S3StorageGateway` sudah menyetel `requestChecksumCalculation: 'WHEN_REQUIRED'` dan `responseChecksumValidation: 'WHEN_REQUIRED'`. |
| `NoSuchBucket` | Nama `S3_BUCKET` tidak sesuai bucket di IDrive e2. | Verifikasi nama bucket persis (case-sensitive) di konsol IDrive e2. |
| `422 STORAGE_REFERENCE_INVALID` saat simpan form | Nilai bukan *object key* hasil unggah `/api/v1/storage/upload` atau kategori tidak cocok. | Gunakan komponen `FileUploadField` agar berkas diunggah ke S3 terlebih dahulu. |
| Gambar tidak tampil di browser | Presigned URL sudah melewati TTL (`900` detik). | Refresh halaman / *refetch* API agar server menerbitkan presigned URL baru. |
