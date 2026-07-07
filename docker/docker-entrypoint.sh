#!/usr/bin/env sh
set -eu

# Resolver list for nginx (Docker/K8s). Multiple IPs are space-separated.
NAMESERVERS=$(grep '^nameserver' /etc/resolv.conf 2>/dev/null | awk '{print $2}' | tr '\n' ' ' | sed 's/[[:space:]]*$//')
if [ -z "${NAMESERVERS}" ]; then
    NAMESERVERS="127.0.0.11"
fi

# hawkBit HTTP root (no trailing slash). Compose default service name: hawkbit:8080
HAWKBIT_BACKEND="${HAWKBIT_BACKEND:-http://hawkbit:8080}"
HAWKBIT_BACKEND="${HAWKBIT_BACKEND%/}"

CONF="/etc/nginx/conf.d/default.conf"
# Use # as delimiter so slashes in URLs do not break sed
sed -i "s#__NAMESERVERS__#${NAMESERVERS}#g" "$CONF"
sed -i "s#__HAWKBIT_BACKEND__#${HAWKBIT_BACKEND}#g" "$CONF"

echo "[docker-entrypoint] HAWKBIT_BACKEND=${HAWKBIT_BACKEND}"
echo "[docker-entrypoint] resolver=${NAMESERVERS}"

nginx -t
exec nginx -g "daemon off;"
