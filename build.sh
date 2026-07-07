#!/usr/bin/env bash
# Build static assets, then bake into nginx image (Dockerfile expects ./dist).
#
# Platform: Harbor 的 nginx 多为 linux/amd64。在 Apple Silicon 上若不显式指定目标平台，会拉 amd64
# 基础镜并触发 InvalidBaseImagePlatform 警告；默认对齐 amd64 与多数 Linux 机一致。
# 纯 ARM64 部署时改为:  export DOCKER_DEFAULT_PLATFORM=linux/arm64
set -euo pipefail
cd "$(dirname "$0")"

# npm ci
# npm run build

: "${DOCKER_DEFAULT_PLATFORM:=linux/amd64}"
docker build --platform "${DOCKER_DEFAULT_PLATFORM}" -t harbor.intra.zeron.ai/sophon-dev/zota-ui:0.0.1.1 .

# docker push harbor.intra.zeron.ai/sophon-dev/zota-ui:0.0.1.1
# docker run -d -p 9000:80 -e HAWKBIT_BACKEND=http://10.10.4.131:8090 --name zota-ui harbor.intra.zeron.ai/sophon-dev/zota-ui:0.0.1.1
# docker run -d -p 9000:80 -e HAWKBIT_BACKEND=http://10.8.201.14:8090 --name zota-ui harbor.intra.zeron.ai/sophon-dev/zota-ui:0.0.1.1
