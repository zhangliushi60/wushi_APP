#!/bin/bash
# ============================================================
# 无师APP — 一键部署脚本
# 用法: bash scripts/deploy.sh [full|update|ssl]
# ============================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_DIR"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

log()   { echo -e "${GREEN}[✓]${NC} $1"; }
warn()  { echo -e "${YELLOW}[!]${NC} $1"; }
error() { echo -e "${RED}[✗]${NC} $1"; exit 1; }
info()  { echo -e "${CYAN}[→]${NC} $1"; }

# -------------------- 前置检查 --------------------
check_prereqs() {
    info "检查前置条件..."

    command -v docker  >/dev/null 2>&1 || error "未安装 Docker，请先安装 Docker Engine 24+"
    command -v docker compose >/dev/null 2>&1 || error "未安装 Docker Compose v2"

    if [ ! -f ".env.production" ]; then
        error "缺少 .env.production 文件，请先创建并配置"
    fi

    # 检查生产环境变量是否已填写
    source .env.production
    local missing=""
    [ -z "${MYSQL_ROOT_PASSWORD}" ] || [ "${MYSQL_ROOT_PASSWORD}" = "ChangeMe!2026" ] && missing+="MYSQL_ROOT_PASSWORD "
    [ -z "${JWT_ACCESS_SECRET}" ] && missing+="JWT_ACCESS_SECRET "
    [ -z "${JWT_REFRESH_SECRET}" ] && missing+="JWT_REFRESH_SECRET "
    [ -z "${DEEPSEEK_API_KEY}" ] && missing+="DEEPSEEK_API_KEY "

    if [ -n "$missing" ]; then
        warn "以下必需变量未配置: $missing"
        warn "请编辑 .env.production 后重试"
        warn "生成 JWT 密钥: openssl rand -base64 64"
        read -rp "是否继续部署？(y/N) " confirm
        [ "$confirm" != "y" ] && [ "$confirm" != "Y" ] && exit 0
    fi

    log "前置检查通过"
}

# -------------------- 生成 JWT 密钥（如果为空） --------------------
gen_jwt_secrets() {
    source .env.production
    local updated=false

    if [ -z "${JWT_ACCESS_SECRET:-}" ]; then
        local new_secret=$(openssl rand -base64 64 | tr -d '\n')
        sed -i "s|^JWT_ACCESS_SECRET=.*|JWT_ACCESS_SECRET=\"${new_secret}\"|" .env.production
        log "已生成 JWT_ACCESS_SECRET"
        updated=true
    fi

    if [ -z "${JWT_REFRESH_SECRET:-}" ]; then
        local new_secret=$(openssl rand -base64 64 | tr -d '\n')
        sed -i "s|^JWT_REFRESH_SECRET=.*|JWT_REFRESH_SECRET=\"${new_secret}\"|" .env.production
        log "已生成 JWT_REFRESH_SECRET"
        updated=true
    fi

    if [ "$updated" = true ]; then
        log "JWT 密钥已自动生成并写入 .env.production"
    fi
}

# -------------------- 完整部署 --------------------
deploy_full() {
    info "===== 开始完整部署 ====="

    # 1. 构建镜像
    info "[1/5] 构建 Server 镜像..."
    docker compose build server --no-cache

    # 2. 启动数据库 + Redis
    info "[2/5] 启动 MySQL + Redis..."
    docker compose up -d mysql redis
    info "等待数据库就绪 (30s)..."
    sleep 30

    # 3. 数据库迁移
    info "[3/5] 执行数据库迁移..."
    docker compose run --rm server npx prisma migrate deploy
    log "数据库迁移完成"

    # 4. 导入种子数据
    info "[4/5] 导入种子数据..."
    docker compose run --rm server node dist/scripts/seed.js 2>/dev/null || \
    docker compose run --rm server npx tsx src/scripts/seed.ts || \
    warn "种子数据导入跳过（可能已存在）"

    # 5. 启动全部服务
    info "[5/5] 启动全部服务..."
    docker compose up -d

    info "等待服务启动..."
    sleep 5
    docker compose ps

    log "===== 部署完成! ====="
    echo ""
    info "验证: curl http://localhost/health"
    info "日志: docker compose logs -f server"
    info "状态: docker compose ps"
}

# -------------------- 滚动更新 --------------------
deploy_update() {
    info "===== 开始滚动更新 ====="

    # 重新构建
    docker compose build server --no-cache

    # 滚动更新（不中断数据库）
    docker compose up -d --no-deps server

    # 数据库迁移
    docker compose run --rm server npx prisma migrate deploy

    # 清理旧镜像
    docker image prune -f

    log "===== 更新完成! ====="
}

# -------------------- SSL 证书配置 --------------------
setup_ssl() {
    local domain="${1:-}"
    [ -z "$domain" ] && error "用法: bash scripts/deploy.sh ssl <your-domain.com>"

    info "配置 SSL 证书: $domain"

    # 更新 Nginx 配置中的域名
    sed -i "s|server_name your-domain.com|server_name $domain|g" nginx/conf.d/wushi.conf

    # Certbot 获取证书（需要公网可达的 80 端口）
    info "运行 Certbot 获取 Let's Encrypt 证书..."
    docker compose run --rm certbot certonly --webroot \
        --webroot-path=/var/www/certbot \
        -d "$domain" \
        --email "admin@${domain}" \
        --agree-tos \
        --non-interactive

    # 复制证书到 nginx ssl 目录
    local cert_src="/etc/letsencrypt/live/$domain"
    mkdir -p nginx/ssl
    docker compose run --rm -v "$(pwd)/nginx/ssl:/ssl" certbot \
        cp "${cert_src}/fullchain.pem" /ssl/ && \
    docker compose run --rm -v "$(pwd)/nginx/ssl:/ssl" certbot \
        cp "${cert_src}/privkey.pem" /ssl/

    log "SSL 证书已配置到 nginx/ssl/"

    # 重载 Nginx
    docker compose exec nginx nginx -s reload
    log "Nginx 已重载，HTTPS 生效"
}

# -------------------- 数据库备份 --------------------
db_backup() {
    local backup_file="backups/wushi_$(date +%Y%m%d_%H%M%S).sql.gz"
    mkdir -p backups
    info "备份数据库到 $backup_file..."
    source .env.production
    docker compose exec -T mysql mysqldump \
        -u root -p"${MYSQL_ROOT_PASSWORD}" \
        --single-transaction --routines --triggers \
        "${MYSQL_DATABASE}" | gzip > "$backup_file"
    log "备份完成: $backup_file"
}

# -------------------- 日志查看 --------------------
show_logs() {
    docker compose logs -f --tail=100 "${1:-server}"
}

# -------------------- 入口 --------------------
case "${1:-full}" in
    full)
        check_prereqs
        gen_jwt_secrets
        deploy_full
        ;;
    update)
        check_prereqs
        deploy_update
        ;;
    ssl)
        setup_ssl "${2:-}"
        ;;
    backup)
        db_backup
        ;;
    logs)
        show_logs "${2:-}"
        ;;
    status)
        docker compose ps
        ;;
    stop)
        docker compose stop
        log "所有服务已停止"
        ;;
    restart)
        docker compose restart
        log "所有服务已重启"
        ;;
    *)
        echo "用法: bash scripts/deploy.sh {full|update|ssl <domain>|backup|logs|status|stop|restart}"
        echo ""
        echo "  full          首次完整部署 (构建+数据库初始化+启动)"
        echo "  update        滚动更新 (无停机重新部署 Server)"
        echo "  ssl <domain>  配置 Let's Encrypt HTTPS 证书"
        echo "  backup        备份数据库"
        echo "  logs [svc]    查看日志 (默认 server)"
        echo "  status        查看服务状态"
        echo "  stop          停止所有服务"
        echo "  restart       重启所有服务"
        ;;
esac
