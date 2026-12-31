---
title: "SAKURA Tech Stack Specification"
description: "Spesifikasi final arsitektur monorepo dan tech stack SAKURA."
---

**Status:** Approved  
**Architecture:** Unified TypeScript Monorepo (Alternative 1)  
**References:**
- [ERD-Detail-Sistem-Sakamoto.md](/architecture/erd-database/)
- [sistem-kerja-dan-aturan-bisnis-sakamoto.md](/business/business-rules/)
- [Keputusan Arsitektur Parents PWA & Impersonation](/architecture/parents-pwa-architecture-decision/)

---

## 1. Monorepo Structure

Managed with **pnpm workspaces** + **Turborepo** for fast incremental builds, shared TypeScript types, and unified linting/testing.

```text
sakura/
├── apps/
│   ├── docs/          # Astro Starlight (Markdown + Mermaid → Static HTML)
│   ├── api/           # NestJS (Fastify + Socket.IO) — Single REST & WS API
│   ├── parents-pwa/   # React + Vite PWA for Parents (Gmail & WA Auth)
│   ├── admin-web/     # React + Vite Responsive Dashboard (Admin, Superadmin, Owner)
│   └── wa-bot/        # TypeScript WA Bot worker (WAHA Multi-Session + Gemma 4)
├── packages/
│   ├── db/            # Drizzle ORM schema, PostgreSQL migrations, RLS policies, seeds
│   ├── shared/        # Shared domain enums, Zod schemas, business invariants
│   ├── api-client/    # Typed REST & WebSocket client shared by PWAs & WA Bot
│   └── ui/            # Shared Tailwind + shadcn/ui components & design tokens
└── infra/
    └── docker-compose.yml  # PostgreSQL 16, Valkey, WAHA (Multi-session)
```

---

## 2. Finalized Tech Stack by Layer

| Layer | Selected Technology | Purpose & Rationale |
| :--- | :--- | :--- |
| **Monorepo** | **pnpm + Turborepo** | Fast workspace dependency linking, task caching, and single-language TypeScript DX. |
| **Documentation** | **Astro Starlight** + Mermaid plugin | Compiles all existing `.md` files (interviews, ERD, business rules, dev docs) into static HTML with native Mermaid diagram rendering and built-in Pagefind search. |
| **Backend API** | **NestJS** (Fastify adapter) + **Socket.IO** | Single REST + WebSocket API serving Parents PWA, Admin UI, and WA Bot. Modular structure maps cleanly to the 7 ERD domains with RBAC Guards and OpenAPI generation. |
| **Core Database** | **PostgreSQL 16+** | Single source of truth with ACID transactions, custom `ENUM`s, partial unique indexes, and **Row-Level Security (RLS)** for multi-branch isolation. |
| **ORM & Migrations** | **Drizzle ORM** | SQL-first TypeScript ORM supporting PostgreSQL `ENUM`s, complex joins/CTEs, and per-request RLS context (`SET LOCAL app.current_branch_id`). |
| **Search** | **PostgreSQL `pg_trgm` + `unaccent` + `tsvector`** *(Phase 1)* → **Meilisearch** *(Phase 2)* | Zero extra search infra for MVP with fast trigram/full-text GIN indexes. Upgradeable to Meilisearch via BullMQ sync workers if global typo-tolerant `Cmd+K` search is needed at higher scale. |
| **Cache & Queues** | **Valkey** (BSD-3-Clause) + **BullMQ** | 100% OSI open-source Redis-compatible store for WA OTP TTLs, Socket.IO pub/sub scaling, PDF Rapor generation jobs, billing reminders, and July 1st coupon resets. |
| **Authentication** | **Better Auth** (Google OAuth2 + Custom WA OTP) | Supports Gmail login, WhatsApp OTP login (sent via WAHA), and account linking so both methods resolve to the same Parent record, plus multi-branch RBAC for staff. |
| **Parents Web App** | **React + Vite + `vite-plugin-pwa`** + Tailwind + shadcn/ui | Installable mobile PWA with offline shell caching and free Web Push notifications (VAPID) for schedules, invoices, and monthly reports. |
| **Admin Web App** | **React + Vite + TanStack Table v8 + TanStack Query** + shadcn/ui | Desktop: expandable/nested tables (Teacher → Session → Students → Subtopics) with inline editing. Mobile: responsive Master-Detail cards + slide-over Drawers for comfortable phone usage. |
| **WhatsApp Engine** | **WAHA Core >= 2026.6.1 (1 Container, Multi-Session)** | Single open-source WAHA Core instance supporting multiple concurrent WhatsApp sessions so each Sakamoto branch can connect its own official branch WA number. *(Since version 2026.6.1, all former Plus features including multi-session are merged into WAHA Core—there is no separate WAHA Plus tier).* |
| **WA Bot Intelligence** | **TypeScript Worker + Vercel AI SDK + Gemma 4** | Interprets natural Indonesian/English requests from Parents & Admins via structured tool-calling, executes typed calls against `apps/api`, and replies through the corresponding branch WAHA session. |
| **Object Storage** | **IDrive e2 (S3-Compatible)** | Stores all managed images & documents (branch logos, director/teacher signatures, avatars, UPT worksheets, 3-page monthly PDF reports, payment proofs, reward images) in a private bucket using canonical S3 object keys tracked in `storage_objects` (PostgreSQL RLS) and short-lived presigned `GET` URLs. See [Panduan Setup IDrive e2 S3 Storage](/architecture/idrive-e2-s3-setup/). |
| **PDF Generation** | **Playwright (Chromium)** or **`@react-pdf/renderer`** | Runs inside a BullMQ background worker to render the 3-page Golden Reference monthly Rapor and upload it to IDrive e2. |

---

## 3. Key Architectural Decisions & Implementation Notes

### 3.1 Multi-Branch WhatsApp via WAHA (1 Container, Multi-Session)
* **Session Mapping:** Each Sakamoto branch (`branches` table) maps to a `waha_session_id` (e.g., `branch-tki`, `branch-kbp`).
* **Inbound Flow:** WAHA sends webhook events (including `session` name and sender phone) → `apps/wa-bot` / `apps/api` → **Gemma 4** (via Vercel AI SDK) classifies intent and invokes typed API endpoints → reply is sent back through the **same** `waha_session_id`.
* **Auth & Signed Login Link:** Parents logging in via WhatsApp can either request a 6-digit **WhatsApp OTP** from `parents-pwa` or message the branch's official WhatsApp number to receive a **one-time signed login link** (`WA_MAGIC_LOGIN_LINK`, 5–10 minute TTL) without requesting an OTP. Both are sent/replied through the registered branch's WAHA session (or fallback session).
* **Operational Note:** Because WAHA is an unofficial WhatsApp Web automation engine, enforce BullMQ rate-limiting/jitter on outbound broadcast messages (e.g., monthly invoice reminders) to minimize account ban risk.

### 3.2 Dual Authentication (Gmail + WhatsApp / Email-Password), 5-Role RBAC & Audited Impersonation
* **5-Role Hierarchy:** `SUPER_ADMIN` (`jeffreycahyono@gmail.com`) > `OWNER` (`Vanny`) > `BRANCH_ADMIN` (`Dina`/`Bella`) > `TEACHER` > `PARENT`.
* **Login Methods:** Staff (`SUPER_ADMIN`, `OWNER`, `BRANCH_ADMIN`, `TEACHER`) authenticate via **Google OAuth2 (Gmail) only** (invite-only; password login and public self-registration disabled). Parents authenticate via **Google OAuth2**, **WhatsApp OTP**, or a **WA-Initiated Signed Login Link** (sent automatically when the parent messages the branch WA number via WAHA). See [Panduan Setup Google OAuth2](/architecture/google-oauth2-setup/) and [Panduan Setup WAHA Core](/architecture/waha-whatsapp-setup/).
* **Audited "Login As" (Impersonation):** `SUPER_ADMIN` can impersonate `OWNER`/`BRANCH_ADMIN`/`TEACHER`/`PARENT` (all branches); `OWNER` can impersonate `BRANCH_ADMIN`/`TEACHER`/`PARENT` (all branches); `BRANCH_ADMIN` can impersonate `TEACHER`/`PARENT` (own branch only). When impersonating a `PARENT`, `apps/admin-web` launches `apps/parents-pwa` directly with the sticky impersonation banner using shared-subdomain `HttpOnly` auth cookies (`COOKIE_DOMAIN`) — see [Keputusan Arsitektur Parents PWA & Impersonation](/architecture/parents-pwa-architecture-decision/). Impersonation enforces the **target user's PostgreSQL RLS context**, blocks security-sensitive endpoints (`@DisallowImpersonation()`), expires after 60 minutes, and records immutable audit trails in `impersonation_audit_logs` and `security_audit_logs`.
* **Eager User Creation & Multi-Parent Households (Single Source of Truth):** Each `parents` record represents a household (`branch_id`, `family_label`, `phone_secondary`, `address`, `notes`) linked to **one or more** `users` (`role = 'PARENT'`) via `parent_members` (supporting separate logins for Mother, Father, or Guardian). When a Branch Admin registers a family or adds a guardian member, the backend atomically creates a new `users` row (`email_verified = Boolean(email)` so Google OAuth2 auto-links immediately) and a `parent_members` link. Contact fields stay solely in `users` to prevent data drift.
* **Account Linking:** `users` supports both Google OAuth2 (via Better Auth `accounts`) and a verified `phone_whatsapp`.
* **Onboarding & Proactive Google Account Linking:** Parents can immediately sign in via **WA-Initiated Signed Login Link** or **WhatsApp OTP** matching their pre-registered `users.phone_whatsapp`. Once signed in, if `users.email` / Google OAuth2 is not yet linked (and the session is not impersonated), `apps/parents-pwa` passively checks for an active Google account on the mobile device via **Google Identity Services (One Tap)** and proactively prompts the parent to link it with one tap—enabling frictionless Gmail login on future visits. Conversely, when a parent signs in with **Gmail** for the first time and their email is not yet linked, prompt a one-time WhatsApp OTP verification to link the Google account and populate `users.email` on the existing `users` record.

### 3.3 Responsive Complex Tables (Admin / Superadmin / Owner)
* **Desktop (`>= 1024px`):** Full **TanStack Table v8** with expandable nested rows, pinned columns, and inline attendance/EHB score entry.
* **Mobile (`< 768px`):** Automatically switches to a **Card + Bottom Drawer** view for quick actions on a phone (approving reschedules, checking daily teacher schedules, verifying payment proofs).

### 3.4 PostgreSQL RLS & Search
* **RLS:** Every authenticated API request wraps database queries in a transaction setting `SET LOCAL app.current_user_id` and `SET LOCAL app.current_branch_id`, enforcing branch isolation directly in PostgreSQL.
* **Search:** Enable `pg_trgm` and `unaccent` extensions in PostgreSQL migrations for fast `ILIKE` / similarity search across student names, parent phone numbers, book codes, and invoice numbers.

### 3.5 Timezone Standard & Date/Time Display Policy
* **Default Application Timezone (`Asia/Jakarta` / UTC+7 / WIB):** All times displayed and written across SAKURA (`admin-web`, `parents-pwa`, generated PDFs, and WhatsApp notifications) default to **Jakarta time (`Asia/Jakarta`, UTC+7 / WIB)**.
* **Global Constant (No Per-Branch DB Column):** Configured as a single global application constant (`Asia/Jakarta`) in `@sakura/shared`; no `timezone` column is added to `branches` at this stage since both TKI and KBP operate in Bandung (WIB).
* **Storage & Server Evaluation:**
  * Audit and event timestamps are stored in PostgreSQL as `TIMESTAMPTZ` in **UTC** and formatted at the presentation boundary.
  * Pure calendar dates use `DATE` (`YYYY-MM-DD`) and recurring class slots use `TIME` (`HH:mm`), always interpreted in `Asia/Jakarta` (UTC+7).
  * All server-side business rules and scheduled jobs (operating hours, `Happy Hour` `17:00–18:00`, invoice overdue cut-off on the 10th at `12:00 WIB`, July 1st coupon reset, BullMQ reminders) are **always evaluated in `Asia/Jakarta` (UTC+7)**.
* **Optional Client-Side Device Timezone Toggle:** Users accessing the web/PWA apps from outside WIB (e.g., WITA/WIT or abroad) may toggle display timestamps to their **device/browser local timezone** as a client-side UI preference. When toggled, the displayed timezone label dynamically reflects the active local zone so users never confuse local time with WIB; underlying business cut-offs remain anchored to `Asia/Jakarta`.
* **Timezone Label & 24-Hour Bilingual Format:**
  * Display an **explicit timezone label** (`WIB` by default, or the active local zone when toggled) on timestamps and critical deadlines (invoice due dates, payment timestamps, audit logs, WhatsApp notifications, official PDFs).
  * Keep recurring **schedule slots compact** (e.g., `15:00–16:00`, with timezone context shown in the section/table header when helpful).
  * Use a **uniform 24-hour clock format** across both Indonesian (`ID`) and English (`EN`) interfaces and PDFs (e.g., `17:00 WIB`, `15:00–16:00`) to avoid AM/PM ambiguity.

---

## 4. Licensing & Cost Summary

### 100% Open Source (Zero License Fees)
* `pnpm`, `Turborepo`, `Astro Starlight`, `Mermaid`, `Pagefind`
* `NestJS`, `Fastify`, `Socket.IO`, `Drizzle ORM`, `Better Auth`, `BullMQ`, `Vercel AI SDK`
* `React`, `Vite`, `vite-plugin-pwa`, `Tailwind CSS`, `shadcn/ui`, `TanStack Table`, `TanStack Query`
* `PostgreSQL 16+`, `Valkey` (BSD-3-Clause), `Playwright`

### Paid / External Services
1. **VPS / Cloud Server** — Hosts `apps/api`, `apps/wa-bot`, `apps/docs`, PWAs, PostgreSQL, Valkey, and the WAHA container.
2. **Domain & SSL** — Required for HTTPS, PWA installation, and Google OAuth callbacks.
3. **WAHA Core (>= 2026.6.1)** — Single open-source edition that includes multi-session and all former Plus features (no separate WAHA Plus license fee).
4. **IDrive e2** — Pay-as-you-go S3-compatible object storage for PDF reports and media.
5. **Gemma 4 Inference** — Free if self-hosted (e.g., Ollama on GPU server), or pay-per-token if called via a hosted Gemini/Gemma API endpoint.
6. **Free External Services:** Google OAuth2 (Gmail login) and Web Push API (PWA notifications) have **no per-use fees**.
