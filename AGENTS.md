# AGENTS.md — SAKURA Monorepo Operating Guide

This file is the authoritative engineering and operational guide for AI agents working in the **SAKURA** monorepo (*Sistem Informasi Operasional & Pelaporan Belajar Sakamoto Center — JMC Kopo TKI & Kota Baru Parahyangan*).

Before making architectural or domain changes, consult the living specifications in `apps/docs`:
- **Tech Stack & Architecture**: `apps/docs/src/content/docs/architecture/tech-stack.md`
- **PostgreSQL ERD (31 tables, 7 domains, RLS)**: `apps/docs/src/content/docs/architecture/erd-database.md`
- **Business Rules & Invariants**: `apps/docs/src/content/docs/business/business-rules.md`

---

## 1. Monorepo Layout & Operating Commands

SAKURA is a unified TypeScript monorepo managed by **pnpm workspaces** and **Turborepo**.
- **Runtime**: Node `>= 22.23.4`, pnpm `>= 9.0.0` (pinned via `packageManager` in root `package.json`).
- **Package Scope**: All internal apps and packages use the `@sakura/*` scope.

### Workspace Topology

```text
sakura/
├── apps/
│   ├── docs/          # @sakura/docs — Astro Starlight + Mermaid + Pagefind (active)
│   ├── api/           # @sakura/api — NestJS (Fastify + Socket.IO) REST & WS API
│   ├── parents-pwa/   # @sakura/parents-pwa — React + Vite PWA for Parents
│   ├── admin-web/     # @sakura/admin-web — React + Vite Dashboard (Owner/Admin/Teacher)
│   └── wa-bot/        # @sakura/wa-bot — WAHA Multi-Session + Vercel AI SDK + Gemma 4
├── packages/
│   ├── shared/        # @sakura/shared — Pure domain logic, Zod schemas, enums, invariants
│   ├── db/            # @sakura/db — Drizzle ORM schema, SQL migrations, RLS policies, seeds
│   ├── api-client/    # @sakura/api-client — Typed REST & WS client for PWAs & WA Bot
│   └── ui/            # @sakura/ui — Shared Tailwind CSS + shadcn/ui + design tokens
└── infra/
    └── docker-compose.yml  # PostgreSQL 17+, Valkey, WAHA (Multi-Session)
```

> **Note on current state**: New apps and packages are added incrementally according to the phased rollout in `business-rules.md` §11.3. Never assume an uncreated app/package exists—check the filesystem first, and when scaffolding a new workspace package, register it cleanly under `apps/*` or `packages/*` with matching Turborepo tasks in `turbo.json`.

### Common Commands

```bash
pnpm install                          # Install all workspace dependencies
pnpm dev                              # Run dev servers across workspaces via Turborepo
pnpm check                            # Run type-checking / schema checks across workspaces
pnpm build                            # Production build across all workspaces
pnpm preview                          # Preview production build (e.g., docs)
pnpm --filter @sakura/<pkg> <script>  # Run a script in a single workspace package
```

When adding new apps/packages, standardize package scripts so Turborepo can orchestrate them uniformly: `dev`, `build`, `check` (typecheck), `lint`, `test`, `test:unit`, `test:integration`.

### Dependency Boundaries (No Cycles)

- `packages/shared` has **zero** runtime dependency on NestJS, React, Drizzle, or any I/O library.
- `packages/db` may depend on `@sakura/shared` (enums/types), never on `apps/*`.
- `packages/api-client` depends on `@sakura/shared`, never on `apps/api` internals.
- `packages/ui` depends only on React/Tailwind/shadcn primitives and `@sakura/shared` types.
- `apps/*` consume `packages/*`; apps must **never** import directly from another app.

---

## 2. Core Engineering Principles

### 2.1 Agile & Test-Driven Development (Test First, Then Code)

Follow a strict **Red → Green → Refactor** workflow for every feature and bug fix:

1. **Red**: Write a failing test first that encodes the requirement or business invariant (cite the relevant `RB-*` rule or invariant from `business-rules.md` / `erd-database.md` in the test description).
2. **Green**: Implement the simplest, cleanest code that makes the test pass.
3. **Refactor**: Extract pure functions, tighten types, and remove duplication while keeping all tests green.

**Agile execution rules:**
- Deliver in small, vertical, verifiable slices aligned with the Phased Rollout (Phase 1 → Phase 2 → Phase 3).
- Every bug fix **must** begin with a failing regression test reproducing the bug.
- **Bugs found during live testing**: Do **not** immediately patch production code. First write a test that replicates the exact bug, run it and confirm it **fails** (Red), then apply the fix (Green), and re-run the test until it **passes** to prove the bug is resolved and cannot regress.
- Never delete, skip (`.skip`), or weaken an existing test to make a build pass.
- Do not over-engineer speculative abstractions for future phases; build clean seams so future phases plug in cleanly.

### 2.2 Functional Core, Imperative Shell (Prefer Pure Functions)

Design every domain capability around **pure functions** separated from I/O and side effects:

- **Pure Domain Core** (`packages/shared` or `<module>/domain/`):
  - Deterministic: same inputs always produce the same output.
  - Zero side effects: no database calls, no HTTP requests, no filesystem I/O, no `process.env`, no `new Date()` or `Math.random()` inside pure logic—inject `now: Date`, `config`, or `idGenerator` as explicit parameters.
  - Immutable: never mutate input objects or arrays; return new values or discriminated union results (e.g., `{ ok: true, value } | { ok: false, error }`).
  - Examples of pure logic in SAKURA:
    - Slot occupancy & soft-cap (`5`) warning/override evaluation (`ACTIVE` + `ON_LEAVE`).
    - Operating hours & `Happy Hour` (`17:00–18:00`) validation.
    - Session duration deduplication (*Cek Durasi*).
    - EHB KKM (`>= 70`) pass/fail evaluation & parent-safe score/predicate projection (hiding `< 70` attempts and honoring `show_ehb_numeric_score`).
    - Reschedule monthly quota (`MAX_RESCHEDULE = 2`) & holiday exemption logic.
    - Leave eligibility (`MAX_LEAVE = 2`, non-consecutive check, admin override).
    - Invoice overdue evaluation (cut-off 10th at `12:00 WIB`).
    - SD certificate eligibility (`coupons >= 8 && regularBooks >= 10 && starBooks >= 1`) and SMP exclusion.
    - Reward ledger running balance computation.
- **Imperative Shell** (NestJS services/controllers, Drizzle repositories, BullMQ workers, React components):
  - Keep thin. Read state from DB/API → invoke pure domain functions → persist resulting changes / emit events.
  - Because business rules live in pure functions, 80%+ of domain behavior is tested in milliseconds without mocking databases or HTTP stacks.

### 2.3 TypeScript & Code Quality Standards

- Enable `"strict": true`, `"noUncheckedIndexedAccess": true`, and `"exactOptionalPropertyTypes": true` (where practical) across all `tsconfig.json` files.
- **No `any`**: Use `unknown` + Zod validation or narrow types explicitly.
- **Single Source of Truth for Contracts**: Define domain enums, request/response DTOs, and validation schemas with **Zod** in `@sakura/shared` and infer TypeScript types with `z.infer<typeof ...>`.
- **Currency & Time Discipline**:
  - Store Indonesian Rupiah (IDR) as integer `BIGINT` (in TypeScript, `number` within safe integer bounds or `bigint` as standardized in `@sakura/shared`), never floating-point.
  - **Default Timezone (`Asia/Jakarta` / UTC+7 / WIB)**: All times displayed/written across the app, PDFs, and WhatsApp notifications default to **Jakarta time (`Asia/Jakarta`, UTC+7 / WIB)** via a global constant in `@sakura/shared` (no `branches.timezone` DB column). Users may optionally toggle UI display to their device/browser local timezone, while all server-side business rules and scheduled jobs remain evaluated in `Asia/Jakarta`.
  - **Formatting**: Store timestamps as `TIMESTAMPTZ` in UTC; format at the presentation boundary using a **uniform 24-hour clock** across both `ID` and `EN` (e.g., `17:00 WIB`). Show the explicit timezone label (`WIB` or active local zone when toggled) on timestamps and critical deadlines (invoices, audit logs, WA messages), and keep recurring schedule slots compact (e.g., `15:00–16:00`).
  - Use ISO `YYYY-MM-DD` strings for calendar `DATE` fields and `HH:mm` / `HH:mm:ss` for class slot `TIME` fields.

---

## 3. Tech Stack & Architectural Guardrails

Follow `tech-stack.md` strictly—do not introduce competing frameworks, ORMs, or state managers without explicit approval.

| Layer | Standard | Key Guardrail |
| :--- | :--- | :--- |
| **Backend API** | NestJS (Fastify adapter) + Socket.IO | Modular architecture matching the 7 ERD domains; OpenAPI generated. |
| **Database & ORM** | PostgreSQL 17+ & Drizzle ORM | SQL-first migrations, custom `ENUM`s, partial unique indexes, **mandatory RLS**. |
| **Search** | `pg_trgm` + `unaccent` + `tsvector` | Enable in migrations for student names, parent WA phones, book codes, invoice numbers (Phase 1). |
| **Cache & Queues** | Valkey + BullMQ | OTP TTLs, Socket.IO adapter, PDF Rapor worker, billing reminders, July 1st coupon resets, WAHA broadcast rate-limiting/jitter. |
| **Auth** | Better Auth (Google OAuth2 + WA OTP) | **Eager User Creation**: creating a parent atomically creates `users` (`role = 'PARENT'`) + `parents` (`user_id NOT NULL`). Never duplicate `full_name`, `phone_whatsapp`, or `email` in `parents`. |
| **Frontend** | React + Vite + Tailwind + shadcn/ui | TanStack Query + TanStack Table v8 (`admin-web`); `vite-plugin-pwa` + Web Push VAPID (`parents-pwa`). |
| **WhatsApp & AI** | WAHA (Multi-Session) + Vercel AI SDK + Gemma 4 | Route inbound/outbound strictly via branch `waha_session_id`. Bot calls typed `@sakura/api-client`, never touches DB directly. |
| **Object Storage** | IDrive e2 (`@aws-sdk/client-s3`) | Presigned URLs for 3-page PDF Rapor, transfer proofs, UPT worksheets, avatars. |
| **PDF Generation** | Playwright or `@react-pdf/renderer` | Always executed asynchronously inside a BullMQ worker, never blocking an HTTP request. |

---

## 4. Testable, Production-Ready API Foundation (`apps/api`)

### 4.1 Domain-Aligned Module Structure

Mirror the 7 ERD domains in `apps/api/src/modules/` (e.g., `organization`, `students`, `curriculum`, `scheduling`, `academics`, `billing`, `rewards`). Within each module, maintain a strict 4-layer separation:

```text
modules/<domain>/
├── domain/          # Pure functions, domain rules, value objects, error types (unit-tested)
├── application/     # Use-cases / services: transaction orchestration, RLS context, events
├── infrastructure/  # Drizzle repositories & external adapters (S3, WAHA, BullMQ)
└── presentation/    # Fastify controllers, WS gateways, Zod pipes, RBAC guards, response mappers
```

### 4.2 Security, Multi-Tenancy (RLS), and Data Safety

- **Mandatory RLS Transaction Wrapper**: Every authenticated request touching tenant data **must** execute inside a PostgreSQL transaction that sets:
  ```sql
  SET LOCAL app.current_user_id = '<uuid>';
  SET LOCAL app.current_user_role = '<OWNER|BRANCH_ADMIN|TEACHER|PARENT>';
  SET LOCAL app.current_branch_id = '<uuid-or-empty>';
  ```
- **Never Trust Client Tenant Inputs**: Derive `user_id`, `role`, and `branch_id` exclusively from verified session claims (only `OWNER` may filter or act across branches).
- **Default-Deny RBAC**: Protect all endpoints with an auth guard and explicit `@Roles(...)` decorator; mark public routes explicitly (e.g., `@Public()` for health/auth webhooks with HMAC verification).
- **Explicit Response Serialization (No Data Leaks)**: Map database records through explicit DTO serializers before returning responses. In particular:
  - **Never** expose failed EHB attempts (`score < 70`) in parent-facing payloads or PDF Rapor data.
  - Respect branch toggle `show_ehb_numeric_score` (show numeric score for TKI; convert `70–89 → Very Good`, `90–100 → Excellent` for KBP).
  - Keep `reward_points_ledger` decoupled from academic `monthly_reports`.
- **Idempotency & Auditability**:
  - Financial and ledger writes (`invoice_payments`, `student_coupon_ledger`, `reward_points_ledger`) must be append-only/transactional and support idempotency keys to prevent duplicate charges or double-counted points.
  - Admin overrides (e.g., slot capacity `> 5`, leave `> 2`) must persist `override_by`, `override_reason`, and timestamp.

### 4.3 API Contracts, Errors & Observability

- Validate all params, query strings, and bodies with Zod schemas from `@sakura/shared`.
- Return a consistent structured error envelope (`code`, `message`, `details`, `requestId`) with proper HTTP status codes (`400`, `401`, `403`, `404`, `409`, `422`).
- Use Fastify's structured Pino logger with request correlation IDs; **never** log secrets, OTPs, tokens, or raw PII.
- Expose `/health/live` and `/health/ready` (checking PostgreSQL & Valkey connectivity).

### 4.4 API Testing Strategy

1. **Unit Tests (Vitest)**: Test every pure function in `domain/` and `@sakura/shared` covering happy paths, boundary conditions (e.g., EHB `69` vs `70`, slot `5` vs `6`, day 10 `11:59 WIB` vs `12:01 WIB`), and invalid inputs.
2. **Integration Tests (Vitest + Fastify `app.inject()` + real PostgreSQL)**:
   - Run against an isolated test database with real migrations and **real RLS policies enabled** (never mock away RLS).
   - Explicitly test cross-branch isolation: a `BRANCH_ADMIN` or `TEACHER` from TKI must receive `403`/`404` or empty results when querying KBP records; `PARENT` must only see their own linked children.
   - Test transactional rollbacks (e.g., Eager User Creation rollback if `parents` insert fails).
3. **Contract Tests**: Ensure API responses parse cleanly against `@sakura/shared` schemas used by `@sakura/api-client`.

---

## API & Swagger Documentation Rules

SAKURA derives OpenAPI 3.0 schemas and parameter rules directly from `@sakura/shared` Zod schemas (`apps/api/src/common/openapi/`). Future agent sessions MUST keep the Swagger/OpenAPI specification strictly synchronized with the live API.

- **Mandatory Sync Rule:** Any PR or task that adds, modifies, or deletes an API route, guard/middleware, query/path/header parameter, request body, response payload, status code, or authentication requirement MUST update the corresponding Swagger/OpenAPI annotations and spec files (`apps/api/src/common/openapi/schemas.ts` and `apps/api/src/common/openapi/operations/*.operations.ts`) in the same change.
- **Documentation Checklist for New/Modified Endpoints:**
  - Must belong to a registered `tag` and have a unique camelCase `operationId`, concise action-oriented `summary`, and structured `description` (`Prerequisites & Dependencies`, `Related Endpoints & Workflow Sequence`, `Side Effects & Edge Cases`).
  - Must explicitly document **Dependencies & Prerequisites** (required roles, impersonation restrictions, headers, tokens, or prior resource state) and **Related Endpoints** (what to call before/after, referenced by method/path and `` (`operationId`) ``).
  - Must use reusable DTOs/schemas in `components.schemas` with separated input (`*InputDto`) and output (`*Dto` / `*ResponseDto`) models derived DRY-ly from `@sakura/shared` Zod schemas.
  - Must include realistic, domain-specific `example` values on all fields (never generic placeholders like `"string"` or placeholder `0`s).
  - Must explicitly document realistic error status codes (`400`, `401`, `403`, `404`, `409`, `422`, and `413`/`429`/`502`/`503` where applicable) alongside success codes using `ApiErrorResponseDto`. Empty lists must always be documented as `200` with `[]` (never `null`).
  - Public routes must explicitly set `security: []` (or their custom scheme such as `[{ wahaWebhookHmac: [] }]`).
- **Cross-Reference Maintenance:** When renaming, deprecating, or changing the path/parameters of an endpoint, search existing Swagger descriptions (`apps/api/src/common/openapi/operations/`) and OpenAPI `links` for references to that endpoint or `operationId` and update them in the same change.
- **Verification Step:** Before finishing any API-related task, verify that OpenAPI spec generation and validation run cleanly with zero warnings, undocumented routes, duplicate `operationId`s, broken `$ref`s, or broken `links`/description targets:
  ```bash
  pnpm --filter @sakura/api openapi:check
  pnpm --filter @sakura/api test:unit
  ```

---

## 5. Production-Ready & Beautiful UI Foundation (`apps/admin-web`, `apps/parents-pwa`, `packages/ui`)

### 5.1 Design System & Visual Craftsmanship

Build UI that feels calm, trustworthy, modern, and effortless for busy teachers, branch admins, and parents:

- **Shared Design Tokens (`packages/ui`)**: Define semantic CSS custom properties (`--background`, `--foreground`, `--surface`, `--primary`, `--muted`, `--border`, `--success`, `--warning`, `--destructive`) and typography/spacing scales in Tailwind + shadcn/ui. Never scatter raw hex codes across app components.
- **Visual Hierarchy & Typography**:
  - Clear typographic scale, generous whitespace, and restrained color usage (use accent colors purposefully for primary CTAs and status badges).
  - Always apply `tabular-nums` (`font-variant-numeric: tabular-nums`) to scores, Rupiah amounts, dates, quotas, and table columns so numbers align cleanly.
- **Domain-Aware UX**:
  - **Teacher Daily Session Log (`admin-web`)**: Must be completable in **`< 1 minute`** at the end of a class—fast keyboard/touch flow, auto-loaded student book & subtopic suggestions from page ranges, instant EHB & reward point entry.
  - **Soft-Cap & Override UX**: When scheduling exceeds 5 students per teacher slot (or `MAX_LEAVE`), surface a clear non-blocking **warning banner/dialog** showing current occupancy (`ACTIVE + ON_LEAVE`) and requiring an explicit override reason.
  - **Parents PWA (`parents-pwa`)**: Warm, reassuring, mobile-first layout with effortless **Sibling Switcher**, bilingual `ID`/`EN` support matching the student's profile, clear book progress (`X Buku Tuntas | Y Buku Berjalan`), and one-tap PDF Rapor preview/download.
  - **Responsive Complex Tables (`admin-web`)**:
    - **Desktop (`>= 1024px`)**: Full **TanStack Table v8** with expandable nested rows (Teacher → Session → Students → Subtopics), pinned columns, and inline editing.
    - **Mobile (`< 768px`)**: Automatically adapt to **Master-Detail Cards + Bottom Drawer** for thumb-friendly actions (approving reschedules, checking daily schedules, verifying payment proofs).

### 5.2 Frontend Architecture & State Discipline

- **Server State**: Use **TanStack Query** backed exclusively by `@sakura/api-client`. Organize query keys in dedicated `queryKeys` factories and invalidate precisely on mutations.
- **Forms**: Use **React Hook Form** with `@hookform/resolvers/zod` reusing `@sakura/shared` schemas so client and server validation never drift.
- **Pure View-Model Helpers**: Extract complex UI derivations (table row grouping, calendar slot layout, Rupiah/date formatting, certificate progress percentages) into pure functions and unit-test them with Vitest.
- **Complete UI State Coverage**: Every data-driven screen and widget must explicitly implement:
  1. **Loading** — layout-matched skeleton loaders (avoid jarring layout shifts or bare spinners).
  2. **Empty** — helpful, actionable empty state explaining what to do next.
  3. **Error** — human-readable message with a retry action (never a silent failure or raw stack trace).
  4. **Success** — crisp feedback (optimistic or toast confirmation) on mutations.
- **Accessibility & Performance**:
  - Semantic HTML (`button`, `nav`, `main`, `table`), full keyboard navigation, proper focus trapping in modals/drawers, WCAG AA color contrast, and `>= 44×44px` touch targets on mobile.
  - Lazy-load heavy routes/charts, avoid unnecessary re-renders in large tables, and keep PWA offline shell lightweight.

### 5.3 Frontend Testing Strategy

- **Unit Tests (Vitest)**: Pure view-model helpers, formatters, custom hooks.
- **Component Tests (Vitest + React Testing Library)**: Test user-observable behavior (roles, labels, form validation errors, warning/override confirmation flows, loading/empty/error states)—never assert on internal component state or Tailwind class names.
- **E2E Tests (Playwright)**: Cover critical end-to-end journeys across Desktop and Mobile viewports (Teacher daily log, Admin reschedule & override, Parent WA OTP / Gmail login & report view).

---

## 6. Critical Business Invariants Quick Reference

All agents implementing or modifying domain logic must preserve these invariants (full details in `business-rules.md` §11.2 & §12):

1. **Multi-Branch Isolation**: `BRANCH_ADMIN` and `TEACHER` are strictly locked to their `branch_id` via PostgreSQL RLS; only `OWNER` has cross-branch access.
2. **Slot Capacity Soft Cap (`5`)**: Occupancy = `ACTIVE` + `ON_LEAVE` (*Reserved Seat*). Exceeding 5 triggers a warning and allows saving only with Admin override + audit trail.
3. **Operating Hours**: Mon–Fri `11:00–12:00` and `13:00–18:00` (`12:00–13:00` blocked for break); Sat `09:00–14:00`. `HAPPY_HOUR` classes are only valid on `17:00–18:00`.
4. **Session Duration Deduplication**: Multiple book progress entries in the same student session deduct only **1** session credit (unless explicitly a 2-hour double session).
5. **EHB KKM (`>= 70`)**: SD/SMP books can only become `COMPLETED` with an EHB score `>= 70`. Attempts `< 70` are stored internally and **never** shown to parents.
6. **Star Book Prerequisite**: Selecting `is_star_book = true` requires `>= 10` `COMPLETED` regular books in the same grade (enforce/warn per spec).
7. **Reschedule Quota (`MAX_RESCHEDULE = 2`)**: Max 2 per student per original session month; sessions on `center_holidays` are exempt (`is_holiday_exempt = true`).
8. **Leave Policy (`MAX_LEAVE = 2`, Non-Consecutive)**: Configurable soft cap (Admin can override with audit); reject consecutive leave months by default.
9. **Invoice Cut-Off**: Unpaid invoices become `OVERDUE` after the **10th of the month at `12:00 WIB`**.
10. **SD Certificate Eligibility**: `coupons_paid >= 8 AND regular_books_completed >= 10 AND star_books_completed >= 1` (disabled for SMP).
11. **Cross-Branch Transfer**: **No refund** and **no package balance transfer**; remaining package sessions must be finished at the origin branch before transfer.
12. **Teacher Backup Mode**: Substitute teachers can read all students in the same branch and log daily session progress, but **only the Primary Teacher** writes final narratives and publishes the Monthly Rapor.

---

## 7. Agent Definition of Done (Pre-Flight Checklist)

Before finishing any task, verify:
- [ ] **Tests written first (TDD)** and all relevant unit, integration, and component tests pass.
- [ ] **Pure domain logic** is isolated from I/O, deterministic, and lives in `@sakura/shared` or `domain/`.
- [ ] **Type-check & build pass**: `pnpm check` and `pnpm build` succeed cleanly with zero TypeScript errors.
- [ ] **Multi-branch RLS & RBAC** are enforced and tested for any new API endpoint or DB query.
- [ ] **UI quality** verified across Desktop and Mobile viewports with Loading, Empty, Error, and Success states handled.
- [ ] **Documentation updated** if workspace scripts, architecture decisions, or domain contracts changed.
