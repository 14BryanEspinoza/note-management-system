# syntax=docker/dockerfile:1

FROM node:22-trixie-slim AS base

ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH

RUN npm install -g pnpm@12.30.1 --no-fund --no-audit

WORKDIR /app

FROM base AS build

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json ./backend/package.json
COPY frontend/package.json ./frontend/package.json

RUN pnpm install --frozen-lockfile --filter backend...

COPY backend ./backend

RUN pnpm --filter backend build \
  && pnpm --filter backend deploy --prod /prod/backend \
  && rm -rf /prod/backend/src /prod/backend/coverage /prod/backend/database.sqlite \
    /prod/backend/.env /prod/backend/.env.example /prod/backend/vitest.config.mts \
    /prod/backend/eslint.config.mjs

FROM node:22-trixie-slim AS runtime

ENV NODE_ENV=production
ENV PORT=5000
ENV DATABASE_PATH=/data/database.sqlite

WORKDIR /app

RUN mkdir -p /data && chown -R node:node /data /app

COPY --from=build --chown=node:node /prod/backend /app
COPY --chown=node:node backend/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh

RUN chmod +x /usr/local/bin/docker-entrypoint.sh

# El entrypoint inicia como root para ajustar el dueño del volumen montado por
# el proveedor y luego ejecuta la app como `node` (ver docker-entrypoint.sh).
EXPOSE 5000

# El volumen persistente se declara en docker-compose o en el proveedor
# (Railway Volume). No usar VOLUME aquí: Railway rechaza esa instrucción.

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:5000/api/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["node", "dist/server.js"]
