FROM node:20-alpine AS builder
RUN corepack enable && corepack prepare pnpm@9 --activate

WORKDIR /app
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml* ./
COPY shared/package.json shared/
COPY ingestion/package.json ingestion/
COPY processor/package.json processor/
COPY backend/package.json backend/
COPY frontend/package.json frontend/

RUN pnpm install --shamefully-hoist

COPY tsconfig.base.json ./
COPY shared/ shared/
COPY processor/ processor/

RUN pnpm --filter @wai/shared build && pnpm --filter @wai/processor build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/node_modules/ node_modules/
COPY --from=builder /app/shared/dist/ shared/dist/
COPY --from=builder /app/shared/package.json shared/
COPY --from=builder /app/processor/dist/ processor/dist/
COPY --from=builder /app/processor/package.json processor/

WORKDIR /app/processor
CMD ["node", "dist/main.js"]
