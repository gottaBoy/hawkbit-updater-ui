# DDI Device Simulator

Eclipse hawkBit DDI (Direct Device Integration) API 设备模拟器 CLI

## 安装

```bash
cd tools/ddi-simulator
npm install
```

## 命令

| 命令 | 说明 |
|--------|------|
| `simulate` | 使用 TargetToken 启动模拟 |
| `register` | 注册设备后自动启动模拟 |
| `multi` | 多个设备同时模拟 |
| `poll` | 单次轮询 |
| `send-config` | 发送设备属性 |

## 使用示例

### 1. 使用已有设备模拟（需要 TargetToken）
```bash
npx tsx src/cli/index.ts simulate \
  --url http://localhost:8081 \
  --controller-id Device \
  --target-token 96e701a2aac12af8117172294741a05f \
  --verbose
```

### 2. 设备注册 + 自动模拟（推荐）
```bash
npx tsx src/cli/index.ts register \
  --url http://localhost:8081 \
  --mgmt-url http://localhost:5173 \
  --controller-id my-device-001 \
  --username admin --password admin \
  --verbose
```

### 3. 多客户端（压力测试）
```bash
# 100 个设备同时模拟
npx tsx src/cli/index.ts multi \
  --url http://localhost:8081 \
  --mgmt-url http://localhost:5173 \
  --prefix sim-device \
  --count 100 \
  --username admin --password admin
```

> **注意**: `--mgmt-url` 需要使用 Vite 代理 (`localhost:5173`) 以避免 CORS 问题。
> 设备已存在时会自动复用。

## 前置要求

hawkBit 服务器需启用 **Target Token 认证**:
```properties
hawkbit.server.ddi.security.authentication.targettoken.enabled=true
```

## 构建

```bash
npm run build
```
