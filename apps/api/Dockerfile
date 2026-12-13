FROM node:24-bookworm-slim AS build

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable && corepack prepare pnpm@11.26.0 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/contracts/package.json packages/contracts/
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY e2e/package.json e2e/

RUN pnpm install --frozen-lockfile

COPY packages/contracts packages/contracts
COPY apps/api apps/api

RUN pnpm --filter @sokoladas/contracts build \
  && pnpm --filter @sokoladas/api exec prisma generate \
  && pnpm --filter @sokoladas/api build

FROM node:24-bookworm-slim AS runtime

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable && corepack prepare pnpm@11.26.0 --activate

WORKDIR /app

COPY --from=build /app /app

RUN mkdir -p /data/uploads \
  && chown -R node:node /data /app

USER node

EXPOSE 4000

WORKDIR /app/apps/api

CMD ["sh", "-c", "npx prisma migrate deploy && if [ \"$SEED_ON_START\" = \"1\" ]; then ./node_modules/.bin/tsx prisma/seed.ts; fi && node dist/main.js"]
