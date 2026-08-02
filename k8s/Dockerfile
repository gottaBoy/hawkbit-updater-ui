# ── Build Stage ──
FROM harbor.intra.zeron.ai/library/node:20-alpine AS builder

WORKDIR /build
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY tsconfig.json tsconfig.app.json tsconfig.node.json vite.config.ts index.html ./
COPY src/ ./src/
RUN pnpm build

# ── Runtime Stage ──
FROM harbor.intra.zeron.ai/library/nginx:1.27-alpine

ENV TZ=Asia/Shanghai

COPY k8s/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /build/dist /usr/share/nginx/html

# Limit worker processes to prevent OOM on high-CPU nodes
RUN sed -i 's/worker_processes.*/worker_processes 1;/' /etc/nginx/nginx.conf

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
    CMD wget -qO- http://localhost:80/health || exit 1
