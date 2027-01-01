FROM node:24-bookworm-slim AS base
ENV PNPM_HOME="/pnpm"
ENV COREPACK_HOME="/pnpm/corepack"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@10.12.1 --activate \
  && chmod -R a+rX "$PNPM_HOME"
WORKDIR /app

FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/
COPY apps/web/package.json ./apps/web/
RUN pnpm install --frozen-lockfile --filter api...

COPY apps/api ./apps/api
RUN pnpm --filter api build \
  && find /app/node_modules /app/apps/api/node_modules -type f \( -name '*.map' -o -name '*.ts' ! -name '*.d.ts' \) -delete 2>/dev/null || true

FROM base AS runner
ENV NODE_ENV=production
ENV UV_THREADPOOL_SIZE=16
WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends gosu \
  && rm -rf /var/lib/apt/lists/*

# Note: keep devDependencies (prisma, tsx) required by CMD migrations and optional DEMO_SEED
COPY --chown=node:node --from=build /app/package.json /app/pnpm-lock.yaml /app/pnpm-workspace.yaml ./
COPY --chown=node:node --from=build /app/node_modules ./node_modules
COPY --chown=node:node --from=build /app/apps/api/package.json ./apps/api/
COPY --chown=node:node --from=build /app/apps/api/node_modules ./apps/api/node_modules
COPY --chown=node:node --from=build /app/apps/api/prisma ./apps/api/prisma
COPY --chown=node:node --from=build /app/apps/api/prisma.config.ts ./apps/api/prisma.config.ts
COPY --chown=node:node --from=build /app/apps/api/src ./apps/api/src
COPY --chown=node:node --from=build /app/apps/api/dist ./apps/api/dist
COPY docker/api-entrypoint.sh /usr/local/bin/api-entrypoint.sh

RUN sed -i 's/\r$//' /usr/local/bin/api-entrypoint.sh \
  && chmod +x /usr/local/bin/api-entrypoint.sh \
  && mkdir -p /app/apps/api/storage /home/node/.cache /home/node/.local/share/pnpm \
  && chown node:node /app /app/apps /app/apps/api \
  && chown -R node:node /app/apps/api/storage /home/node

WORKDIR /app/apps/api
EXPOSE 4000

ENTRYPOINT ["/usr/local/bin/api-entrypoint.sh"]
CMD ["sh", "-c", "pnpm exec prisma migrate deploy && node dist/cli/sync-catalog.js && if [ \"$DEMO_SEED\" = \"true\" ]; then NODE_ENV=development pnpm exec tsx prisma/seed.ts && NODE_ENV=development pnpm exec tsx prisma/seed-demo.ts; fi && exec node dist/main.js"]
