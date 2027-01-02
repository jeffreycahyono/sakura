# syntax=docker/dockerfile:1.7

FROM node:22-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN npm install -g pnpm@12.25.1

FROM base AS builder
WORKDIR /workspace

# Copy workspace manifests first for deterministic dependency caching
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json turbo.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/cli/package.json ./apps/cli/package.json
COPY apps/admin-web/package.json ./apps/admin-web/package.json
COPY apps/docs/package.json ./apps/docs/package.json
COPY apps/landing/package.json ./apps/landing/package.json
COPY apps/parents-pwa/package.json ./apps/parents-pwa/package.json
COPY packages/api-client/package.json ./packages/api-client/package.json
COPY packages/db/package.json ./packages/db/package.json
COPY packages/shared/package.json ./packages/shared/package.json
COPY packages/ui/package.json ./packages/ui/package.json

RUN pnpm install --frozen-lockfile --filter @sakura/api... --filter @sakura/cli...

# Copy source only for API, CLI, and their internal dependencies
COPY packages/shared ./packages/shared
COPY packages/db ./packages/db
COPY apps/api ./apps/api
COPY apps/cli ./apps/cli

RUN pnpm --filter @sakura/shared build \
  && pnpm --filter @sakura/db build \
  && pnpm --filter @sakura/api build \
  && pnpm --filter @sakura/cli build

# Deploy isolated production bundles containing only compiled dist/ & prod deps
RUN pnpm --filter @sakura/api --prod deploy --legacy /prod/api \
  && pnpm --filter @sakura/cli --prod deploy --legacy /prod/cli

FROM node:22-alpine AS runner
WORKDIR /app

LABEL org.opencontainers.image.source="https://github.com/jeffreycahyono/sakura"
LABEL org.opencontainers.image.description="SAKURA Backend API (@sakura/api) & Superadmin CLI (@sakura/cli)"

# Install PostgreSQL client tools pinned to match postgres:17-alpine in infra/docker-compose*.yml
ARG PG_MAJOR=17
RUN apk add --no-cache "postgresql${PG_MAJOR}-client" \
  && pg_dump --version | grep -q " ${PG_MAJOR}\\." \
  && pg_restore --version | grep -q " ${PG_MAJOR}\\." \
  && psql --version | grep -q " ${PG_MAJOR}\\."

ENV NODE_ENV=production \
    API_PORT=4000 \
    TZ=UTC \
    AUTO_MIGRATE=true \
    AUTO_SEED=false

COPY --from=builder --chown=node:node /prod/api /app
COPY --from=builder --chown=node:node /prod/cli /opt/sakura-cli
COPY --chmod=755 apps/api/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN printf '#!/bin/sh\nexec node /opt/sakura-cli/dist/cli.js "$@"\n' > /usr/local/bin/sakura-cli \
  && chmod 755 /usr/local/bin/sakura-cli

USER node
EXPOSE 4000

HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.API_PORT || 4000) + '/health/live').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["node", "/app/dist/main.js"]
