#!/bin/bash
# zota-web deploy script
#
# 使用方式：
#   1. （可选）npm run build  产出 dist/，跳过编译
#   2. ./k8s/scripts/deploy.sh 0.0.1           # 构建 + 推送 + 更新 k8s tag
#   3. ./k8s/scripts/deploy.sh 0.0.1 --sync    # 同上 + apply 到 K8s
#
# 前置条件：
#   - docker login harbor.intra.zeron.ai
#   - kubectl 可用（--sync 时需要）
set -euo pipefail

TAG="${1:-latest}"
SYNC="${2:-}"
REPO="harbor.intra.zeron.ai/smartdrive/zota-web"
KUBECONFIG="${KUBECONFIG:-/Users/minyi/kube.conf}"

cd "$(dirname "$0")/../.."

# ── 1. 选择 Dockerfile ──
if [ -d "dist" ]; then
  echo "=== dist 已存在，使用 fast 模式 ==="
  DOCKERFILE="k8s/Dockerfile.fast"
else
  echo "=== 从源码编译 ==="
  DOCKERFILE="k8s/Dockerfile"
fi

echo "=== Build ${REPO}:${TAG} ==="
docker build --platform linux/amd64 -f "$DOCKERFILE" -t "${REPO}:${TAG}" .

echo "=== Push ==="
docker push "${REPO}:${TAG}"

echo "=== Update k8s image tag ==="
cd k8s/overlays/production
if [[ "$OSTYPE" == "darwin"* ]]; then
  sed -i '' "s/newTag:.*/newTag: ${TAG}/" kustomization.yaml
else
  sed -i "s/newTag:.*/newTag: ${TAG}/" kustomization.yaml
fi
cd ../../..

if [ "$SYNC" = "--sync" ]; then
  echo "=== Apply to K8s ==="
  export KUBECONFIG="${KUBECONFIG}"
  kubectl apply -k k8s/overlays/production
fi

echo "=== Done ==="
echo "Check: kubectl --kubeconfig=${KUBECONFIG} -n zota get pods -l app=zota-web"
