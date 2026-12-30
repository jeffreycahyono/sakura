# `@sakura/docs` — SAKURA Documentation

Internal developer documentation built with **Astro Starlight**, **astro-mermaid**, and **Pagefind**, deployed to Cloudflare Pages (`sakura-docs`) at `https://docs.sakuracenter.id` behind HTTP Basic Auth.

## Local Development

```bash
# From repo root
pnpm docs:dev
pnpm --filter @sakura/docs check
pnpm docs:build
pnpm docs:preview
```

Local dev runs at `http://localhost:4321` without requiring Basic Auth.

## Basic Auth Credentials (`BASIC_AUTH_USER` / `BASIC_AUTH_PASS`)

Production access is gated by the Cloudflare Pages Functions middleware in `functions/_middleware.ts`. Credentials are stored as **encrypted Cloudflare Pages secrets**—never commit them to git or `.env` files.

### Set or Rotate Username & Password

Run from inside `apps/docs/` (or via `pnpm --filter @sakura/docs exec`):

```bash
cd apps/docs

# Set or change the username
npx wrangler pages secret put BASIC_AUTH_USER --project-name=sakura-docs

# Set or change the password
npx wrangler pages secret put BASIC_AUTH_PASS --project-name=sakura-docs
```

Or from the repo root:

```bash
pnpm --filter @sakura/docs exec wrangler pages secret put BASIC_AUTH_USER --project-name=sakura-docs
pnpm --filter @sakura/docs exec wrangler pages secret put BASIC_AUTH_PASS --project-name=sakura-docs
```

> **Note:** On Cloudflare Pages, secret changes take effect on the **next deployment** (and persist across future deployments). Run `pnpm docs:deploy` after updating `BASIC_AUTH_USER` or `BASIC_AUTH_PASS`.

### Security Behavior

- Fails closed with `503 Service Unavailable` if either `BASIC_AUTH_USER` or `BASIC_AUTH_PASS` is unset.
- Compares username and password using constant-time SHA-256 comparison (`crypto.subtle.digest`).
- Safely handles passwords containing `:` and invalid Base64 headers (`401 Unauthorized`).
- Returns `WWW-Authenticate: Basic realm="SAKURA Developer Docs", charset="UTF-8"` and `Cache-Control: no-store` on `401`.
- Adds `X-Robots-Tag: noindex, nofollow` and `Cache-Control: private, no-cache` on authenticated responses (paired with `public/_headers`).

## Deployment (Cloudflare Pages)

```bash
# Production deployment (branch: main -> https://docs.sakuracenter.id)
pnpm docs:deploy

# Preview deployment (unique *.pages.dev URL)
pnpm docs:deploy:preview
```

Or directly inside `apps/docs/`:

```bash
cd apps/docs
pnpm run deploy:prod
pnpm run deploy:preview
```

### Verify Live Auth

```bash
# Should return 401 with WWW-Authenticate header
curl -i https://docs.sakuracenter.id/

# Should return 200
curl -i -u "<username>:<password>" https://docs.sakuracenter.id/
```

## CI/CD

GitHub Actions (`.github/workflows/release.yml`) automatically invokes `.github/workflows/deploy-docs.yml` whenever `@sakura/docs` is released (`docs_released == 'true'`). You can also trigger `.github/workflows/deploy-docs.yml` manually via `workflow_dispatch` or publish a `docs-v*` release.

> Existing `BASIC_AUTH_USER` / `BASIC_AUTH_PASS` secrets on the `sakura-docs` Pages project persist across automated deployments.
