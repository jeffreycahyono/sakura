---
title: "Panduan Setup WAHA Core (Multi-Cabang, Webhook & OTP)"
description: "Konfigurasi WAHA Core >= 2026.6.1 (multi-session), setup Webhook di dev lokal (tunnel remote Docker localhost:4444) dan produksi di VPS dengan Dokploy, HMAC-SHA512, resolusi @lid, dan kesiapan OTP parents-pwa."
---

**Status:** Approved  
**Tanggal:** 2026-12-31  
**Referensi:**
- [SAKURA Tech Stack Specification](/architecture/tech-stack/)
- [Keputusan Arsitektur Parents PWA & Impersonation](/architecture/parents-pwa-architecture-decision/)

---

## 1. Catatan Penting Edisi WAHA Core (`>= 2026.6.1`)

Mulai versi **2026.6.1**, seluruh fitur yang sebelumnya berada di **WAHA Plus** (termasuk **multi-session** dalam satu container) telah digabungkan ke **WAHA Core**. Tidak ada lagi tier WAHA Plus terpisah — cukup jalankan satu instance **WAHA Core** (`devlikeapro/waha:latest`) untuk mengelola sesi seluruh cabang Sakamoto (`sakura-tki`, `sakura-kbp`, dst.).

> [!NOTE]
> **API Key WAHA:** WAHA hanya menggunakan **satu** secret key (`WAHA_API_KEY`) yang dikirim melalui header `X-Api-Key`. Tidak ada pasangan `key_id` seperti di S3/IDrive e2 (nilai ID yang terlihat di dashboard WAHA hanya untuk manajemen/revokasi key). Pastikan Anda memakai **Admin API Key** agar SAKURA dapat membuat dan mengelola sesi semua cabang.

---

## 2. Arsitektur 2 Jalur Real-Time: Webhook vs Socket.IO

Aplikasi SAKURA menggunakan **dua jalur koneksi terpisah**:

```text
WAHA Core (Docker) ──[1. HTTP Webhook + HMAC-SHA512]──► @sakura/api ──[2. Socket.IO /socket.io]──► admin-web (Browser)
                   ◄──[Outbound REST + X-Api-Key]──────
```

* **Jalur #1 (`WAHA` → `@sakura/api`) — HTTP Webhook**: digunakan agar WAHA otomatis *retry* jika API sempat restart/deploy dan aman dijalankan di belakang *load balancer* atau multi-replica.
* **Jalur #2 (`@sakura/api` ↔ `admin-web`) — Socket.IO (`/socket.io`)**: mendorong notifikasi real-time, pesan inbox, *delivery ticks* (`✓`/`✓✓`), perubahan status sesi/QR, dan indikator *presence* antar admin.

---

## 3. Setup Webhook di Pengembangan Lokal (`localhost:4444` Tunnel)

Apabila worker WAHA Core berjalan di **Docker pada server remote** dan di-*tunnel* ke mesin lokal (mis. `ssh -L 4444:localhost:3000 user@remote-host`):

* **Outbound (`@sakura/api` → WAHA)**: selalu mengarah ke `WAHA_BASE_URL=http://localhost:4444`.
* **Inbound (`WAHA` → `@sakura/api`)**: karena WAHA berada di server remote, `http://localhost:4000` tidak bisa dijangkau langsung oleh container WAHA. Pilih salah satu opsi berikut:

### Opsi A — Cloudflare Quick Tunnel (Paling Mudah & Direkomendasikan)

1. Jalankan Cloudflare Tunnel yang mengarah ke API lokal (`4000`):
   ```bash
   cloudflared tunnel --url http://localhost:4000
   ```
2. Salin URL HTTPS yang diberikan (contoh: `https://contoh-acak.trycloudflare.com`).
3. Isi variabel berikut di `.env` lokal:
   ```bash
   WAHA_BASE_URL=http://localhost:4444
   WAHA_API_KEY=<admin-api-key-waha-anda>
   WAHA_SESSION_PREFIX=sakura
   WAHA_WEBHOOK_SECRET=<generate-dengan-openssl-rand-hex-32>
   WAHA_WEBHOOK_PUBLIC_URL=https://contoh-acak.trycloudflare.com/api/v1/whatsapp/webhooks/waha
   ```
4. Restart `@sakura/api`, lalu buka **admin-web → WhatsApp → Koneksi & Sesi** dan klik **Sync Webhook** pada setiap sesi cabang yang sudah dibuat (atau **Buat & Mulai Sesi** untuk sesi baru).

> [!TIP]
> URL `trycloudflare.com` berubah setiap kali `cloudflared` dijalankan ulang. Setiap kali URL berubah, perbarui `WAHA_WEBHOOK_PUBLIC_URL`, restart API, dan klik **Sync Webhook** di `admin-web`.

### Opsi B — SSH Reverse Tunnel (Langsung ke VPS WAHA)

Jika container WAHA di VPS dapat mengakses port host (via `host.docker.internal` atau bridge IP `172.17.0.1`), teruskan port lokal `4000` ke VPS:

```bash
ssh -N -L 4444:127.0.0.1:3000 -R 127.0.0.1:14000:127.0.0.1:4000 user@vps-anda
```

Lalu arahkan `WAHA_WEBHOOK_PUBLIC_URL` ke alamat yang dapat dijangkau container WAHA (contoh: `http://host.docker.internal:14000/api/v1/whatsapp/webhooks/waha` atau IP gateway Docker `http://172.17.0.1:14000/api/v1/whatsapp/webhooks/waha`). Pastikan firewall VPS membatasi akses port `14000` hanya untuk jaringan lokal/Docker.

### Opsi C — Tanpa Reverse Tunnel (Pull Sync Sementara)

Biarkan `WAHA_WEBHOOK_PUBLIC_URL=` kosong di `.env`. Anda tetap dapat:
* Membuat sesi & menautkan perangkat (QR / Pairing Code)
* Mengirim pesan tertemplat, kustom, dan OTP
* Menekan tombol **Sinkronkan Pesan** di tab **Koneksi & Sesi** untuk menarik status & pesan terbaru langsung dari WAHA API.

---

## 4. Setup Webhook di Produksi (VPS dengan Dokploy)

Pada VPS produksi dengan **Dokploy**, sesuaikan `WAHA_WEBHOOK_PUBLIC_URL` berdasarkan posisi container WAHA terhadap `@sakura/api`:

### Skenario A — Satu VPS & Satu Jaringan Docker (`dokploy-network`, Direkomendasikan)

Jika container `sakura-api` dan `waha` sama-sama berada di VPS/Dokploy yang sama:

1. Pastikan kedua service terhubung ke jaringan internal Docker Dokploy (`dokploy-network`).
2. Gunakan nama service/container internal (latensi paling rendah & webhook tidak perlu melewati internet publik):
   ```bash
   # Outbound dari sakura-api ke WAHA
   WAHA_BASE_URL=http://waha:3000
   WAHA_API_KEY=<admin-api-key-waha-prod>
   WAHA_SESSION_PREFIX=sakura

   # Inbound dari WAHA ke sakura-api (internal Docker)
   WAHA_WEBHOOK_PUBLIC_URL=http://sakura-api:4000/api/v1/whatsapp/webhooks/waha
   WAHA_WEBHOOK_SECRET=<secret-random-minimal-32-byte>
   ```
   *(Sesuaikan `waha:3000` dan `sakura-api:4000` dengan **Internal Service Name** & port di panel Dokploy Anda.)*

### Skenario B — Beda VPS atau Melalui Domain Publik (Traefik + HTTPS)

Jika WAHA berjalan di VPS terpisah dari `sakura-api`, arahkan webhook ke domain HTTPS publik API yang dikelola Traefik Dokploy:

```bash
WAHA_BASE_URL=https://waha.<domain-anda>
WAHA_API_KEY=<admin-api-key-waha-prod>
WAHA_SESSION_PREFIX=sakura

WAHA_WEBHOOK_PUBLIC_URL=https://api.<domain-anda>/api/v1/whatsapp/webhooks/waha
WAHA_WEBHOOK_SECRET=<secret-random-minimal-32-byte>
```

> [!WARNING]
> **Keamanan Proxy Produksi:** Jangan pernah mengaktifkan *rate limit* terlalu ketat pada path `/api/v1/whatsapp/webhooks/waha` di Cloudflare/Traefik, dan pastikan **WebSocket** diizinkan pada `/socket.io` untuk koneksi real-time `admin-web`.

### Variabel Lingkungan Produksi Tambahan (`sakura-api` di Dokploy)

```bash
CORS_ORIGIN=https://admin.<domain-anda>,https://portal.<domain-anda>
COOKIE_DOMAIN=.<domain-anda>
PARENTS_PWA_PUBLIC_URL=https://portal.<domain-anda>

# Opsional: sesi cadangan untuk OTP login bila sesi cabang sedang terputus
WAHA_FALLBACK_SESSION=
WHATSAPP_DEFAULT_ENGINE=WEBJS
```

### Checklist Setelah Deploy di Dokploy

1. **Verifikasi HMAC aktif** — kirim request uji tanpa signature, pastikan API membalas `401 Unauthorized`:
   ```bash
   curl -i -X POST https://api.<domain-anda>/api/v1/whatsapp/webhooks/waha \
     -H "Content-Type: application/json" \
     -d '{"event":"message","session":"sakura-tki","payload":{}}'
   ```
2. **Daftarkan ulang webhook per sesi** — buka `https://admin.<domain-anda>/whatsapp/sessions`, lalu klik **Sync Webhook** pada setiap cabang (atau **Buat & Mulai Sesi** untuk sesi baru).
3. **Periksa badge status** — di bagian atas tab **Koneksi & Sesi**, pastikan status WAHA **Terhubung** dan badge **Webhook Aktif** (bukan *Mode Dev*) menyala.
4. **Uji dua arah** — kirim pesan dari HP luar ke nomor WA cabang, pastikan muncul **real-time** di Bell Notifikasi & Kotak Masuk `admin-web` tanpa menekan tombol sinkronisasi.

---

## 5. Keamanan Webhook (`X-Webhook-Hmac` SHA-512)

Saat `WAHA_WEBHOOK_PUBLIC_URL` dan `WAHA_WEBHOOK_SECRET` terisi, `@sakura/api` otomatis mendaftarkan konfigurasi webhook per sesi dengan event:

* `session.status` — perubahan status (`STARTING`, `SCAN_QR_CODE`, `WORKING`, `STOPPED`, `FAILED`)
* `message` — pesan masuk baru dari kontak
* `message.any` — termasuk pesan keluar yang dibalas langsung admin dari HP (`fromMe: true`)
* `message.ack` — status pengiriman (`SENT`, `DELIVERED`, `READ`, `FAILED`)

Setiap webhook diverifikasi menggunakan **HMAC-SHA512** atas *raw request body bytes* (`X-Webhook-Hmac`) dengan `crypto.timingSafeEqual`. Request dengan tanda tangan tidak valid ditolak dengan `401 Unauthorized`.

Generate secret aman dengan:
```bash
openssl rand -hex 32
```

> [!TIP]
> **Namespacing Sesi Bersama:** Jika worker WAHA juga dipakai proyek lain, prefix default `sakura` menghasilkan nama sesi unik (`sakura-tki`, `sakura-kbp`). Endpoint webhook SAKURA otomatis mengabaikan event dari sesi yang tidak terdaftar di tabel `whatsapp_sessions` (`200 OK`, `{ ignored: true }`).

---

## 6. Penautan Perangkat: QR Code & Pairing Code 8-Digit

Di halaman **WhatsApp → Koneksi & Sesi** pada `admin-web`:

1. Klik **Buat & Mulai Sesi** untuk cabang terkait (mis. `TKI` → `sakura-tki`).
2. Pilih metode penautan di modal **Tautkan Perangkat**:
   * **Scan QR Code**: pindai dari menu *WhatsApp → Perangkat Tertaut → Tautkan Perangkat* (QR otomatis diperbarui tiap 15 detik, dan modal tertutup otomatis saat status `WORKING`).
   * **Pairing Code 8-Digit**: masukkan nomor WA cabang (mis. `0812...`), cocok saat Owner/Super Admin membantu menautkan HP Admin cabang dari jarak jauh.

---

## 7. Resolusi Identifier `@lid` WhatsApp Modern

WhatsApp modern sering mengirim JID berformat `...@lid` alih-alih nomor telepon `628...@c.us`. Saat webhook menerima pengirim `@lid`, `@sakura/api` otomatis memanggil `GET /api/{session}/lids/{lid}` (dan memeriksa field alternatif payload) untuk mendapatkan nomor E.164 (`+62...`) lalu mencocokkannya dengan `users.phone_whatsapp` orang tua terdaftar.

---

## 8. Keamanan OTP, Signed Login Link WA & Checklist Kesiapan `parents-pwa`

* **Redaksi OTP & Signed Login Link**: Pesan bertipe `OTP` maupun balasan *signed login link* (`WA_MAGIC_LOGIN_LINK`) disimpan di `whatsapp_messages` dalam bentuk teredaksi (tanpa kode 6 digit maupun token login) sehingga Admin dapat memantau status kirim (`SENT`/`DELIVERED`/`FAILED`) tanpa pernah melihat kredensial login orang tua.
* **Fallback OTP**: Jika sesi cabang sedang `STOPPED`/`FAILED`, set `WAHA_FALLBACK_SESSION` ke sesi cadangan yang `WORKING` agar login orang tua di `parents-pwa` tidak terganggu.
* **Anti-Ban**: Pengiriman keluar dibatasi rate-limit per sesi (default 20 pesan/menit via Valkey).
* **Impersonation Guard**: Mutasi sesi WAHA dan pengiriman pesan diblokir otomatis saat staf sedang dalam mode *Login Sebagai* (`@DisallowImpersonation()`).

### Alur Login via Chat WA ke Admin Cabang (*WA-Initiated Signed Login Link*)

Selain meminta OTP langsung di halaman login `parents-pwa`, orang tua dapat masuk **tanpa perlu meminta atau mengetik kode OTP** dengan mengirim pesan WhatsApp ke nomor resmi WA Admin cabang:

```mermaid
sequenceDiagram
    autonumber
    actor Parent as Orang Tua (HP)
    participant PWA as parents-pwa
    participant WAHA as WAHA Session Cabang
    participant API as "@sakura/api"
    participant Valkey as Valkey (Token Store)

    Parent->>PWA: Ketuk "Masuk lewat WhatsApp" (opsional, buka wa.me)
    Parent->>WAHA: Kirim chat WA ke nomor Admin cabang (mis. "LOGIN" / "MASUK")
    WAHA->>API: POST /api/v1/whatsapp/webhooks/waha (X-Webhook-Hmac SHA-512)
    API->>API: Resolusi @lid → E.164 & cocokkan users.phone_whatsapp (role = PARENT, is_active = true)
    API->>Valkey: Simpan hash one-time signed token (TTL 5–10 menit, single-use)
    API->>WAHA: Balas otomatis dengan link bertanda tangan (WA_MAGIC_LOGIN_LINK)
    WAHA-->>Parent: Pesan WA berisi https://portal.<domain>/auth/magic?token=...
    Parent->>PWA: Ketuk tautan dari WhatsApp
    PWA->>API: POST /api/v1/auth/wa-magic/verify { token }
    API->>Valkey: Verifikasi & hanguskan token (single-use)
    API-->>PWA: Set cookie sesi HttpOnly Better Auth & redirect ke Beranda
```

**Aturan Keamanan *WA-Initiated Signed Login Link*:**
1. **Resolusi Pengirim Akurat**: Mendukung pengirim berformat modern `@lid` maupun `@c.us`, dicocokkan ke `users.phone_whatsapp` yang berstatus `is_active = true` dan `role = 'PARENT'`.
2. **Pengirim Tidak Terdaftar**: Jika nomor pengirim bukan `PARENT` aktif, API **tidak** mengirim link dan **tidak** membocorkan status akun; pesan tetap masuk normal ke inbox Admin cabang.
3. **Single-Use & TTL Singkat**: Token bersifat acak kriptografis (HMAC/random 256-bit), disimpan dalam bentuk hash di Valkey dengan masa berlaku singkat (**5–10 menit**), dan langsung dihapus begitu berhasil ditukar menjadi sesi.
4. **Rate Limit Per Nomor**: Terapkan *cooldown* (mis. 60 detik) dan batas permintaan per jam di Valkey untuk mencegah penyalahgunaan/spam webhook.
5. **Template Sistem**: Gunakan template sistem `WA_MAGIC_LOGIN_LINK` yang mencantumkan masa berlaku tautan dan peringatan agar tidak meneruskan pesan ke orang lain.

### Checklist Sebelum Scaffold `apps/parents-pwa`

1. `WAHA_BASE_URL` & `WAHA_API_KEY` valid (status WAHA **Terhubung** di panel Kesiapan).
2. Minimal 1 sesi cabang berstatus **`WORKING`**.
3. `WAHA_WEBHOOK_PUBLIC_URL` + `WAHA_WEBHOOK_SECRET` aktif di produksi (opsional di dev lokal dengan tombol Pull Sync).
4. `PARENTS_PWA_PUBLIC_URL` dan `CORS_ORIGIN` sudah mencakup origin `parents-pwa`.
5. Template sistem `PARENT_PORTAL_INVITE`, `WA_OTP_LOGIN`, dan `WA_MAGIC_LOGIN_LINK` tersedia dan teruji lewat tombol **Uji Kirim Pesan**.
