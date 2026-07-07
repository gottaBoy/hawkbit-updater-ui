# Runtime image: pre-built static assets (same pattern as jetlinks-ui-vue).
# Build artifacts first: npm ci && npm run build  →  ./dist
#
# Optional registry mirror (internal):
ARG NGINX_IMAGE=harbor.intra.zeron.ai/library/nginx:1.20.2
FROM ${NGINX_IMAGE}

# Default timezone (`docker build --build-arg TZ=UTC` / `docker run -e TZ=Asia/Shanghai` also work).
ARG TZ=Asia/Shanghai
ENV TZ=${TZ}

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

COPY dist /usr/share/nginx/html

EXPOSE 80

# Same-origin API: leave VITE_API_BASE_URL empty at build time; nginx proxies /rest, /ws to hawkBit.
# Example: docker run -p 9000:80 -e HAWKBIT_BACKEND=http://10.10.4.131:8080 …
CMD ["sh", "/docker-entrypoint.sh"]
