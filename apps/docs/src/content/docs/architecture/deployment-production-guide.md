---
title: "Panduan Deployment Produksi & CI/CD"
description: "Panduan lengkap deployment seluruh aplikasi SAKURA (Cloudflare Pages, GHCR, Dokploy VPS, PostgreSQL, Valkey, integrasi WAHA & agy-cli-srv) serta otomatisasi rilis melalui GitHub Actions."
---

**Status:** Approved  
**Tanggal:** 2026-12-31  
**Referensi Terkait:**
- [SAKURA Tech Stack Specification](/architecture/tech-stack/)
- [Panduan Setup Google OAuth2](/architecture/google-oauth2-setup/)
- [Panduan Setup WAHA Core (Multi-Cabang, Webhook & OTP)](/architecture/waha-whatsapp-setup/)
- [Panduan Setup IDrive e2 S3 Object Storage](/architecture/idrive-e2-s3-setup/)

---

## 1. Arsitektur & Topologi Subdomain Produksi

Seluruh aplikasi SAKURA di-deploy pada kombinasi **Cloudflare Pages** (frontend & docs statis) dan **Dokploy VPS** (backend API + database + cache), terhubung ke container `waha` dan `agy-cli-srv` yang sudah aktif pada jaringan internal Docker `dokploy-network`.

| Aplikasi / Workspace | Subdomain Produksi | Target Hosting | Project / Service | Status Awal |
| :--- | :--- | :--- | :--- | :--- |
| `@sakura/landing` | `https://www.sakuracenter.id` | Cloudflare Pages | `sakura-landing` | Sudah live |
| `@sakura/docs` | `https://docs.sakuracenter.id` | Cloudflare Pages | `sakura-docs` *(Basic Auth)* | Sudah live |
| `@sakura/admin-web` | `https://admin.sakuracenter.id` | Cloudflare Pages | `sakura-admin` | Baru |
| `@sakura/parents-pwa` | `https://parent.sakuracenter.id` | Cloudflare Pages | `sakura-parents` | Baru |
| `@sakura/api` | `https://api.sakuracenter.id` | Dokploy VPS (Docker Compose) | `ghcr.io/jeffreycahyono/sakura-api:latest` | Baru |
| PostgreSQL 17 | Internal only (`postgres:5432`) | Dokploy VPS (`sakura-internal`) | `postgres:17-alpine` | Baru |
| Valkey 8 | Internal only (`valkey:6379`) | Dokploy VPS (`sakura-internal`) | `valkey/valkey:8-alpine` | Baru |
| WAHA Core | Internal (`waha:3000`) | Dokploy VPS (`dokploy-network`) | Container existing | Diasumsikan live |
| `agy-cli-srv` | Internal (`agy-cli-srv:8080`) | Dokploy VPS (`dokploy-network`) | Container existing | Diasumsikan live |

> [!NOTE]
> Subdomain Portal Orang Tua distandarkan pada bentuk **tunggal**: `parent.sakuracenter.id` agar konsisten dengan konfigurasi legal di `@sakura/landing` dan dokumentasi Google OAuth2.

```mermaid
flowchart TB
    subgraph Users["Pengguna & Klien"]
        P["Orang Tua (HP / PWA)"]
        S["Owner / Admin / Guru"]
        D["Developer / Tim"]
    end

    subgraph CF["Cloudflare DNS & Pages"]
        WWW["www.sakuracenter.id (sakura-landing)"]
        DOCS["docs.sakuracenter.id (sakura-docs + Basic Auth)"]
        ADMIN["admin.sakuracenter.id (sakura-admin)"]
        PARENT["parent.sakuracenter.id (sakura-parents)"]
    end

    subgraph VPS["Dokploy VPS"]
        TRAEFIK["Traefik Reverse Proxy (HTTPS / WSS)"]
        subgraph NET_DOK["dokploy-network"]
            API["sakura-api (:4000)"]
            WAHA["waha (:3000, existing)"]
            AGY["agy-cli-srv (:8080, existing)"]
        end
        subgraph NET_INT["sakura-internal (private)"]
            PG["postgres:17-alpine (:5432)"]
            VK["valkey:8-alpine (:6379)"]
        end
    end

    EXT_S3["IDrive e2 S3 Storage"]
    EXT_GOOGLE["Google OAuth2"]

    P --> PARENT
    S --> ADMIN
    D --> DOCS
    P --> WWW

    ADMIN -->|"REST + Socket.IO"| TRAEFIK
    PARENT -->|"REST + Push"| TRAEFIK
    TRAEFIK --> API

    API --> PG
    API --> VK
    API <-->|"REST + Webhook HMAC"| WAHA
    API -->|"AI Assist"| AGY
    API --> EXT_S3
    API --> EXT_GOOGLE
```

---

## 2. Alur CI/CD Otomatis (GitHub Actions)

Repositori menggunakan **per-workspace Semantic Release** (`.github/workflows/release.yml`). Setiap push ke branch `main` menjalankan alur berikut secara otomatis:

1. Menjalankan quality gate (`pnpm check && pnpm test:unit && pnpm build`).
2. Menganalisis commit *Conventional Commits* (`feat:`, `fix:`, `feat!:`, dll.) per workspace dan melakukan *cascading patch bump* bila paket `packages/*` (`shared`, `db`, `api-client`, `ui`) berubah.
3. Membuat satu commit rilis `[skip ci]`, tag `<slug>-vX.Y.Z`, dan **GitHub Release**.
4. Memanggil workflow deploy terkait secara paralel hanya untuk aplikasi yang benar-benar dirilis:
   - **`api_released`** → `.github/workflows/deploy-api.yml` → build & push `ghcr.io/jeffreycahyono/sakura-api` (tag `:latest`, `:<version>`, `:api-v<version>`, `:sha-<short>`) → `POST` webhook redeploy ke Dokploy.
   - **`admin_web_released`** → `.github/workflows/deploy-admin-web.yml` → build dengan env produksi → deploy ke Cloudflare Pages `sakura-admin`.
   - **`parents_pwa_released`** → `.github/workflows/deploy-parents-pwa.yml` → build dengan env produksi → deploy ke Cloudflare Pages `sakura-parents`.
   - **`landing_released`** → `.github/workflows/deploy-landing.yml` → Cloudflare Pages `sakura-landing`.
   - **`docs_released`** → `.github/workflows/deploy-docs.yml` → Cloudflare Pages `sakura-docs`.

Seluruh workflow juga mendukung pemicu manual lewat **GitHub → Actions → pilih workflow → Run workflow** (`workflow_dispatch`).

---

## 3. Checklist Setup Cloudflare Pages & DNS

### 3.1 Custom Domain Cloudflare Pages

Project `sakura-landing` (`www.sakuracenter.id`) dan `sakura-docs` (`docs.sakuracenter.id`) sudah aktif. Untuk dua project baru:

1. Buka **Cloudflare Dashboard → Workers & Pages**.
2. Buka project **`sakura-admin`** → tab **Custom domains** → **Set up a custom domain**:
   - Masukkan **`admin.sakuracenter.id`** → aktifkan (Cloudflare membuat record DNS otomatis).
3. Buka project **`sakura-parents`** → tab **Custom domains** → **Set up a custom domain**:
   - Masukkan **`parent.sakuracenter.id`** → aktifkan.

> [!TIP]
> Tidak perlu membuat file `404.html` pada `admin-web` maupun `parents-pwa` — Cloudflare Pages otomatis mengarahkan seluruh route SPA React Router (`/login`, `/auth/magic`, `/students/:id`, dll.) ke `/index.html`. Header keamanan & `no-cache` untuk `/sw.js` sudah dikonfigurasi di `public/_headers`.

### 3.2 DNS untuk API (`api.sakuracenter.id`)

1. Buka **Cloudflare Dashboard → DNS → Records** untuk zona `sakuracenter.id`.
2. Tambahkan record **A**:
   - **Name**: `api`
   - **IPv4 address**: `<IP publik VPS Dokploy Anda>`
   - **Proxy status**: **DNS only** (awan abu-abu) direkomendasikan saat pertama kali menerbitkan sertifikat Let's Encrypt di Traefik Dokploy. Jika ingin mengaktifkan Cloudflare Proxy (awan oranye), pastikan mode SSL/TLS diatur ke **Full (strict)** dan fitur **WebSockets** tetap aktif (dibutuhkan Socket.IO di `/socket.io`).

---

## 4. Checklist GitHub Actions Secrets, Variables & GHCR

### 4.1 Repository Secrets & Variables

Buka **GitHub Repository → Settings → Secrets and variables → Actions**:

| Tipe | Nama | Wajib? | Keterangan |
| :--- | :--- | :--- | :--- |
| **Secret** | `CLOUDFLARE_API_TOKEN` | Ya *(sudah ada)* | Token Cloudflare dengan izin `Cloudflare Pages: Edit` |
| **Secret** | `CLOUDFLARE_ACCOUNT_ID` | Ya *(sudah ada)* | Account ID Cloudflare |
| **Secret** | `DOKPLOY_API_DEPLOY_WEBHOOK_URL` | Ya (untuk auto-redeploy API) | Salin dari Dokploy → Compose Service → **Deployments** → `...` → **Copy Webhook URL** |
| **Secret** | `RELEASE_TOKEN` | Opsional | Fine-grained PAT (`Contents: write`) bila branch protection memblokir push dari `GITHUB_TOKEN` |
| **Variable** | `VITE_API_BASE_URL` | Opsional | Default: `https://api.sakuracenter.id` |
| **Variable** | `VITE_PARENTS_PWA_URL` | Opsional | Default: `https://parent.sakuracenter.id` |
| **Variable** | `VITE_ADMIN_WEB_URL` | Opsional | Default: `https://admin.sakuracenter.id` |

### 4.2 Akses Dokploy ke GHCR (`ghcr.io`)

Apabila paket container `ghcr.io/jeffreycahyono/sakura-api` bersifat **Private**:

1. Buka **GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)**.
2. Buat token baru dengan scope **`read:packages`** (dan masa berlaku sesuai kebijakan rotasi Anda).
3. Di **Dokploy Dashboard → Settings → Registry** (atau Docker login di VPS):
   - **Registry URL**: `ghcr.io`
   - **Username**: `jeffreycahyono`
   - **Password**: `<PAT read:packages>`

---

## 5. Setup Stack Backend di Dokploy VPS

File Compose produksi tersedia di [`infra/docker-compose.dokploy.yml`](https://github.com/jeffreycahyono/sakura/blob/main/infra/docker-compose.dokploy.yml) dan template environment di [`infra/.env.dokploy.example`](https://github.com/jeffreycahyono/sakura/blob/main/infra/.env.dokploy.example).

### 5.1 Verifikasi Jaringan & Nama Container Existing

Jalankan di terminal SSH VPS untuk memastikan nama jaringan, `waha`, dan `agy-cli-srv`:

```bash
docker network ls | grep dokploy
docker network inspect dokploy-network --format '{{range .Containers}}{{.Name}} {{end}}'
```

Catat nama service/container aktual serta port internal untuk:
- **WAHA**: mis. `http://waha:3000`
- **agy-cli-srv**: mis. `http://agy-cli-srv:8080`

### 5.2 Buat Docker Compose Service di Dokploy

1. Buka **Dokploy Dashboard → Project Anda → Create Service → Compose**.
2. Beri nama service, misalnya **`sakura-backend`**.
3. Di tab **General / Source**:
   - **Provider**: GitHub (repositori `jeffreycahyono/sakura`, branch `main`), **Compose Path**: `infra/docker-compose.dokploy.yml`.
   - *(Pastikan file `infra/postgres/init-prod/01-init-prod.sh` ikut tersinkronisasi lewat Git agar Postgres menginisialisasi user non-superuser `sakura_app` serta ekstensi `pgcrypto`, `pg_trgm`, `unaccent` saat volume pertama kali dibuat.)*
   - Aktifkan **Autodeploy**.
4. Di tab **Environment**:
   - Salin seluruh isi `infra/.env.dokploy.example` dan ganti placeholder dengan nilai produksi.
   - Generate secret kriptografis:
     ```bash
     openssl rand -hex 32   # Untuk BETTER_AUTH_SECRET dan WAHA_WEBHOOK_SECRET
     npx web-push generate-vapid-keys   # Untuk VAPID_PUBLIC_KEY & VAPID_PRIVATE_KEY
     ```
   - Gunakan password **URL-safe** (hindari karakter `@ : / ? # %`) untuk `POSTGRES_PASSWORD`, `POSTGRES_APP_PASSWORD`, dan `VALKEY_PASSWORD`.
   - Untuk **bootstrap data awal pertama kali**, set **`AUTO_SEED=true`** sementara (lalu ubah kembali ke `false` setelah deploy sukses).
5. Di tab **Settings → Deploy**:
   - Aktifkan **Pull latest images on deploy** (agar Dokploy selalu menarik tag `:latest` terbaru dari GHCR).
6. Di tab **Domains**:
   - **Service Name**: `api`
   - **Host**: `api.sakuracenter.id`
   - **Container Port**: `4000`
   - **HTTPS**: Aktif (Let's Encrypt)
7. Klik **Deploy**.
8. Setelah deploy pertama berhasil, buka tab **Deployments** → menu `...` → **Copy Webhook URL**, lalu simpan ke GitHub Secret **`DOKPLOY_API_DEPLOY_WEBHOOK_URL`**.

> [!IMPORTANT]
> **Fallback Inisialisasi Postgres Manual:** Script `infra/postgres/init-prod/01-init-prod.sh` hanya dijalankan Docker Postgres saat volume `sakura_postgres_data` masih kosong. Jika volume sudah terlanjur dibuat tanpa user `sakura_app`, jalankan perintah berikut sekali:
> ```bash
> docker exec -it <container-postgres> psql -U postgres -d sakura_prod -c "
> CREATE ROLE sakura_app WITH LOGIN PASSWORD '<APP_PASSWORD>' NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
> CREATE EXTENSION IF NOT EXISTS pgcrypto;
> CREATE EXTENSION IF NOT EXISTS pg_trgm;
> CREATE EXTENSION IF NOT EXISTS unaccent;
> GRANT CONNECT ON DATABASE sakura_prod TO sakura_app;
> GRANT USAGE ON SCHEMA public TO sakura_app;
> ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO sakura_app;
> ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO sakura_app;"
> ```

### 5.3 Migrasi & Seed Database

- **Otomatis setiap start container (`AUTO_MIGRATE=true`)**: `docker-entrypoint.sh` menjalankan `node /app/node_modules/@sakura/db/dist/migrate.js` secara aman menggunakan PostgreSQL advisory lock.
- **Seed idempoten sekali jalan (`AUTO_SEED=false` default)**: setelah container pertama sehat, ubah `AUTO_SEED=true` sekali lalu redeploy, **atau** jalankan manual:
  ```bash
  docker exec -it <container-api> node /app/node_modules/@sakura/db/dist/seed.js
  ```
  Pada `NODE_ENV=production`, script seed **tidak** membuat password dev maupun akun dummy orang tua — hanya cabang, ruangan, katalog kurikulum, dan akun staf/Super Admin bootstrap (`BOOTSTRAP_SUPER_ADMIN_EMAIL`).

### 5.4 Rotasi Password PostgreSQL & Valkey

Perilaku rotasi berbeda antara **Valkey** dan **PostgreSQL**:

- **Valkey (`VALKEY_PASSWORD`)**: **Cukup** ubah nilai di Dokploy Environment lalu **redeploy**. `valkey-server` membaca `--requirepass ${VALKEY_PASSWORD}` setiap kali container start dan tidak menyimpan password di dalam volume.
- **PostgreSQL (`POSTGRES_PASSWORD` & `POSTGRES_APP_PASSWORD`)**: **Tidak cukup** hanya mengubah env. Postgres hanya membaca env inisialisasi saat volume `sakura_postgres_data` masih kosong. Jika volume sudah ada, mengubah env saja hanya memperbarui container `api` dan memicu error `password authentication failed for user "sakura_app"`.

Gunakan password yang **URL-safe** (hindari karakter `@ : / ? # %`), misalnya:

```bash
openssl rand -hex 24
```

**Langkah rotasi:**

1. **Ubah password di dalam PostgreSQL terlebih dahulu** (SSH ke VPS):
   ```bash
   docker exec -it <container-postgres> psql -U postgres -d sakura_prod -c "
     ALTER ROLE postgres WITH PASSWORD '<NEW_PG_SUPERUSER_PASSWORD>';
     ALTER ROLE sakura_app WITH PASSWORD '<NEW_PG_APP_PASSWORD>';
   "
   ```
   *(Contoh nama container di Dokploy saat ini: `sakura-backend-mlnms3-postgres-1`.)*
2. **Perbarui environment variable di Dokploy** (**Compose Service → Environment**):
   - `POSTGRES_PASSWORD=<NEW_PG_SUPERUSER_PASSWORD>`
   - `POSTGRES_APP_PASSWORD=<NEW_PG_APP_PASSWORD>`
   - `VALKEY_PASSWORD=<NEW_VALKEY_PASSWORD>`
3. **Redeploy Compose stack** di Dokploy agar `valkey`, `postgres`, dan `api` restart dengan kredensial baru.
4. **Verifikasi kesehatan seluruh layanan**:
   ```bash
   # API + PostgreSQL + IDrive e2 S3
   curl -fsS https://api.sakuracenter.id/health/ready

   # Valkey di dalam container
   docker exec <container-valkey> sh -c 'valkey-cli -a "$VALKEY_PASSWORD" ping'
   ```
   Pastikan seluruh container (`api`, `postgres`, `valkey`) berstatus **`healthy`**.

---

## 6. Checklist Integrasi Eksternal Pasca-Deploy

### 6.1 Google Cloud OAuth2 (Production Client)

Pastikan OAuth Client produksi di Google Cloud Console memuat URL berikut (detail: [Panduan Setup Google OAuth2](/architecture/google-oauth2-setup/)):

- **Authorized JavaScript origins**:
  - `https://api.sakuracenter.id`
  - `https://admin.sakuracenter.id`
  - `https://parent.sakuracenter.id`
- **Authorized redirect URIs**:
  - `https://api.sakuracenter.id/api/auth/callback/google`
- Pastikan **OAuth consent screen** sudah berstatus **In production** saat go-live untuk staf & orang tua.

### 6.2 IDrive e2 S3 Object Storage

- Gunakan `S3_KEY_PREFIX=prod` agar objek produksi terpisah dari `dev` / `test`.
- Pastikan aturan **CORS** bucket mengizinkan origin:
  - `https://admin.sakuracenter.id`
  - `https://parent.sakuracenter.id`
- Uji konektivitas melalui endpoint readiness `https://api.sakuracenter.id/health/ready`.

### 6.3 WAHA Webhook & Sesi Cabang

1. Login ke `https://admin.sakuracenter.id` menggunakan Gmail Super Admin.
2. Buka **WhatsApp → Koneksi & Sesi**.
3. Pastikan badge status WAHA **Terhubung** dan **Webhook Aktif** menyala.
4. Klik **Sync Webhook** pada setiap sesi cabang (`sakura-tki`, `sakura-kbp`).

---

## 7. Verifikasi & Rollback

### 7.1 Verifikasi Smoke Test Pasca-Deploy

```bash
# 1. API Liveness & Readiness (PostgreSQL + IDrive e2 S3)
curl -fsS https://api.sakuracenter.id/health/live
curl -fsS https://api.sakuracenter.id/health/ready

# 2. Pastikan Swagger mati di produksi (404)
curl -i https://api.sakuracenter.id/docs

# 3. Verifikasi HMAC webhook WAHA aktif (wajib 401 tanpa signature)
curl -i -X POST https://api.sakuracenter.id/api/v1/whatsapp/webhooks/waha \
  -H "Content-Type: application/json" \
  -d '{"event":"message","session":"sakura-tki","payload":{}}'

# 4. Verifikasi Basic Auth pada dokumentasi
curl -i https://docs.sakuracenter.id/

# 5. Verifikasi semua frontend merespons 200 OK
curl -sI https://www.sakuracenter.id/ | head -n 1
curl -sI https://admin.sakuracenter.id/ | head -n 1
curl -sI https://parent.sakuracenter.id/ | head -n 1
```

### 7.2 Prosedur Rollback

- **API (Dokploy)**: ubah `SAKURA_API_TAG` di Environment Dokploy dari `latest` ke versi sebelumnya (mis. `0.4.0` atau `sha-<commit>`), lalu klik **Deploy**.
- **Cloudflare Pages (`landing`, `docs`, `admin`, `parents`)**: buka **Cloudflare Dashboard → project → Deployments** → pilih deployment sebelumnya → klik **`...` → Rollback to this deployment**.
