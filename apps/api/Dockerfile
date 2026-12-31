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
COPY apps/admin-web/package.json ./apps/admin-web/package.json
COPY apps/docs/package.json ./apps/docs/package.json
COPY apps/landing/package.json ./apps/landing/package.json
COPY apps/parents-pwa/package.json ./apps/parents-pwa/package.json
COPY packages/api-client/package.json ./packages/api-client/package.json
COPY packages/db/package.json ./packages/db/package.json
COPY packages/shared/package.json ./packages/shared/package.json
COPY packages/ui/package.json ./packages/ui/package.json

RUN pnpm install --frozen-lockfile --filter @sakura/api...

# Copy source only for API and its internal dependencies
COPY packages/shared ./packages/shared
COPY packages/db ./packages/db
COPY apps/api ./apps/api

RUN pnpm --filter @sakura/shared build \
  && pnpm --filter @sakura/db build \
  && pnpm --filter @sakura/api build

# Deploy isolated production bundle containing only compiled dist/ & prod deps
RUN pnpm --filter @sakura/api --prod deploy --legacy /prod/api

FROM node:22-alpine AS runner
WORKDIR /app

LABEL org.opencontainers.image.source="https://github.com/jeffreycahyono/sakura"
LABEL org.opencontainers.image.description="SAKURA Backend API (@sakura/api)"

ENV NODE_ENV=production \
    API_PORT=4000 \
    TZ=UTC \
    AUTO_MIGRATE=true \
    AUTO_SEED=false

COPY --from=builder --chown=node:node /prod/api /app
COPY --chmod=755 apps/api/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh

USER node
EXPOSE 4000

HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.API_PORT || 4000) + '/health/live').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["node", "/app/dist/main.js"]
