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

COPY frontend/ frontend/

RUN cd frontend && npx ng build --configuration=production

FROM nginx:alpine
COPY docker/frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/frontend/dist/frontend/browser /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
