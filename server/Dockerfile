# ============================================================
# 无师APP Server — 多阶段 Docker 构建
# ============================================================

# --------------- Stage 1: 依赖安装 ---------------
FROM node:22-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --only=production && \
    npm ci --only=development && \
    npm cache clean --force

# --------------- Stage 2: 构建 ---------------
FROM node:22-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# 生成 Prisma Client
RUN npx prisma generate

# TypeScript 编译
RUN npm run build

# 修复路径别名（tsc 不会自动转换 @config/* 等别名）
RUN npx tsc-alias -p tsconfig.json

# --------------- Stage 3: 生产运行 ---------------
FROM node:22-alpine AS runner
WORKDIR /app

# 安全: 使用非 root 用户
RUN addgroup -g 1001 -S appgroup && \
    adduser -S appuser -u 1001 -G appgroup

# 生产依赖
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules

# 编译产物 + Prisma schema
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

# 非 root
USER appuser

EXPOSE 3000

# 健康检查
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -qO- http://localhost:3000/health || exit 1

ENTRYPOINT ["node", "dist/server.js"]
