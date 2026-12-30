# SAKURA Monorepo

**Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi — Sakamoto Center (Multi-Cabang)**

Repositori ini dikelola sebagai TypeScript monorepo menggunakan **pnpm workspaces** dan **Turborepo** sesuai spesifikasi pada [TECH-STACK.md](apps/docs/src/content/docs/architecture/tech-stack.md).

## Struktur Workspace

```text
sakura/
├── apps/
│   ├── docs/          # @sakura/docs — Astro Starlight + astro-mermaid + Pagefind (http://localhost:4321)
│   ├── api/           # @sakura/api — NestJS (Fastify) REST API & Swagger (http://localhost:4000, /docs)
│   └── admin-web/     # @sakura/admin-web — React + Vite + TanStack Table/Query Dashboard (http://localhost:5173)
├── packages/
│   ├── shared/        # @sakura/shared — Pure domain logic, Zod schemas, enums, invariants
│   ├── db/            # @sakura/db — Drizzle ORM schema, SQL migrations, RLS policies, seeds
│   ├── api-client/    # @sakura/api-client — Typed REST client with Zod response validation
│   └── ui/            # @sakura/ui — Shared Tailwind CSS tokens & accessible shadcn/ui primitives
└── infra/
    ├── docker-compose.yml            # PostgreSQL 16, Valkey 8, optional WAHA (--profile wa)
    └── postgres/init/01-init-databases.sh
```

> **Catatan Domain 1 (Tanpa Autentikasi Sementara):** Saat ini `AUTH_MODE=disabled` digunakan melalui `DevContextGuard` sehingga seluruh endpoint API dan `@sakura/admin-web` berjalan langsung dengan konteks `OWNER` untuk pengembangan cepat Domain 1 (`branches`, `rooms`, `users`). Header opsional `x-dev-role`, `x-dev-branch-id`, dan `x-dev-user-id` didukung pada mode non-produksi untuk menguji isolasi PostgreSQL RLS secara nyata.

## Layanan Infrastruktur Lokal (Docker)

Salin `.env.example` menjadi `.env` jika ingin menyesuaikan kredensial/port lokal, lalu jalankan:

```bash
# Jalankan PostgreSQL 16 (sakura_dev & sakura_test) dan Valkey 8
docker compose -f infra/docker-compose.yml up -d

# Opsional: jalankan WAHA (membutuhkan WAHA Plus untuk multi-session)
docker compose -f infra/docker-compose.yml --profile wa up -d

# Cek status layanan
docker compose -f infra/docker-compose.yml ps
```

## Perintah Utama

```bash
# Pasang seluruh dependensi workspace
pnpm install

# Migrasi, hapus data, seed, dan reset Domain 1 (TKI: 5 ruangan, KBP: 0 ruangan, 5 staf)
pnpm db:migrate
pnpm db:clear   # Kosongkan seluruh tabel (diblokir saat NODE_ENV=production; migrasi tetap aman)
pnpm db:seed    # Muat data seed secara idempoten
pnpm db:reset   # Kosongkan lalu muat ulang data seed (berguna untuk E2E testing)

# Jalankan server pengembangan masing-masing aplikasi
pnpm api:dev     # API @ http://localhost:4000 (Swagger: http://localhost:4000/docs)
pnpm admin:dev   # Admin Web @ http://localhost:5173
pnpm docs:dev    # Docs @ http://localhost:4321

# Pemeriksaan tipe, pengujian, dan build seluruh workspace
pnpm check
pnpm test
pnpm build
```

## Versioning & Semantic Release

Setiap aplikasi (`apps/*`) dan paket bersama (`packages/*`) memiliki versi **independen** dengan format tag git `<slug>-vX.Y.Z` (contoh: `landing-v0.2.0`, `api-v0.2.0`, `db-v0.1.1`, `admin-web-v0.2.0`).

- **Aturan Conventional Commits** (dianalisis otomatis oleh `@semantic-release/commit-analyzer` + `@semantic-release/release-notes-generator`):
  - `fix:`, `fix(scope):`, `perf:`, `revert:` → **patch** (`0.1.0` → `0.1.1`)
  - `feat:`, `feat(scope):` → **minor** (`0.1.0` → `0.2.0`)
  - `feat!:`, `fix!:`, atau footer `BREAKING CHANGE:` → **major** (`0.1.0` → `1.0.0`)
  - `chore:`, `docs:`, `refactor:`, `test:`, `ci:`, `style:`, `build:` → tidak memicu rilis
- **Cascading Dependency Bump**: Ketika paket di `packages/*` (mis. `@sakura/ui` atau `@sakura/shared`) mengalami rilis, seluruh workspace yang bergantung padanya secara otomatis mendapatkan **patch bump** (atau tetap menggunakan bump yang lebih tinggi jika memiliki perubahan langsung) dan mencatat perubahan dependensi di `CHANGELOG.md`.
- **Otomatisasi CI/CD**:
  - Setiap push ke `main` menjalankan `.github/workflows/release.yml` (quality gate → bump versi & `CHANGELOG.md` → satu commit `[skip ci]` → tag git per workspace → GitHub Release).
  - Jika `@sakura/landing` dirilis, `deploy-landing.yml` otomatis dipanggil via `workflow_call` untuk deploy ke Cloudflare Pages.
- **Pratinjau lokal (tanpa mengubah file/git)**:

```bash
pnpm release:dry   # Lihat rencana rilis per workspace berdasarkan riwayat git
pnpm release:test  # Jalankan unit & integration test tool rilis
```
