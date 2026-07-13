# 无师APP — 交付部署指南

> 版本: v0.1.0 | 最后更新: 2026-07-13

---

## 一、交付物清单

| 组件 | 位置 | 说明 |
|------|------|------|
| **Server Docker 镜像** | `server/Dockerfile` | 多阶段构建，Node.js 22 Alpine |
| **Docker Compose** | `docker-compose.yml` | Server + MySQL 8.0 + Redis 7 + Nginx |
| **Nginx 配置** | `nginx/` | 反向代理 + HTTPS + 限流 + SSE 支持 |
| **生产环境变量** | `.env.production` | 所有配置项模板 |
| **部署脚本** | `scripts/deploy.sh` | 一键部署/更新/备份/SSL |
| **CI/CD** | `.github/workflows/ci.yml` | Lint → TypeCheck → Test → E2E |
| **API 文档** | `docs/API.md` | 全部 9 组 API 端点 |
| **测试** | `server/src/__tests__/` | 15 个测试文件 (Vitest + Jest) |
| **Android APK** | `scripts/build-apk.bat` | 本地构建脚本 |

---

## 二、生产环境拓扑

```
                      Internet
                         │
                    ┌────▼────┐
                    │  Nginx  │  :80/:443 (反向代理 + HTTPS)
                    └────┬────┘
                         │
                    ┌────▼────┐
                    │  Server │  :3000 (Express API)
                    └──┬───┬──┘
                       │   │
              ┌────────▼┐ ┌▼────────┐
              │  MySQL  │ │  Redis  │
              │  :3306  │ │  :6379  │
              └─────────┘ └─────────┘
```

---

## 三、服务器要求

| 资源 | 最低配置 | 推荐配置 |
|------|:--------:|:--------:|
| CPU | 2 核 | 4 核 |
| 内存 | 4 GB | 8 GB |
| 磁盘 | 20 GB SSD | 50 GB SSD |
| 系统 | Ubuntu 22.04 / CentOS 8 | Ubuntu 24.04 LTS |
| 软件 | Docker 24+ + Compose v2 | + git |

---

## 四、首次部署 (15 分钟)

### 步骤 1: 准备服务器

```bash
# Ubuntu 安装 Docker
curl -fsSL https://get.docker.com | bash
sudo usermod -aG docker $USER
newgrp docker
```

### 步骤 2: 上传项目

```bash
# 方式 A: git clone (推荐)
git clone <your-repo-url> /opt/wushi
cd /opt/wushi

# 方式 B: scp 上传
scp -r ./wushi root@<server-ip>:/opt/
```

### 步骤 3: 配置生产环境变量

```bash
# 编辑生产配置，填写所有 ⚠️ 标记项
vim .env.production
```

必填项速查:

| 变量 | 用途 | 获取方式 |
|------|------|---------|
| `MYSQL_ROOT_PASSWORD` | 数据库密码 | 自定强密码 |
| `JWT_ACCESS_SECRET` | JWT 签名 | `openssl rand -base64 64` |
| `JWT_REFRESH_SECRET` | Refresh Token | `openssl rand -base64 64` |
| `DEEPSEEK_API_KEY` | AI 解析 | https://platform.deepseek.com |
| `TENCENT_SMS_*` | 短信验证码 | 腾讯云 SMS 控制台 |
| `WECHAT_PAY_*` | 微信支付 | 微信商户平台 |
| `ALIPAY_*` | 支付宝 | 支付宝开放平台 |

脚本会自动生成空的 JWT 密钥。

### 步骤 4: 一键部署

```bash
chmod +x scripts/deploy.sh
bash scripts/deploy.sh full
```

脚本自动完成:
1. ✅ 构建 Server Docker 镜像
2. ✅ 启动 MySQL + Redis
3. ✅ 执行 Prisma 数据库迁移
4. ✅ 导入题库种子数据
5. ✅ 启动全部服务

### 步骤 5: 验证

```bash
# 健康检查
curl http://localhost:3000/health
# → {"status":"ok","version":"0.1.0"}

# 通过 Nginx 访问
curl http://localhost/health
# → {"status":"ok","version":"0.1.0"}

# 检查服务状态
bash scripts/deploy.sh status
```

---

## 五、配置 HTTPS

### 5.1 域名 DNS 解析

先确保域名 A 记录指向服务器 IP。

### 5.2 获取 SSL 证书

```bash
# 更新 Nginx 配置中的域名（已自动处理）
vim nginx/conf.d/wushi.conf  # 将 your-domain.com 替换为真实域名

# 使用脚本自动获取 Let's Encrypt 证书
bash scripts/deploy.sh ssl your-domain.com
```

### 5.3 更新支付回调 URL

```bash
vim .env.production
# 修改:
# WECHAT_NOTIFY_URL="https://your-domain.com/api/payments/wechat/callback"
# ALIPAY_NOTIFY_URL="https://your-domain.com/api/payments/alipay/callback"

# 重启服务
bash scripts/deploy.sh restart
```

---

## 六、日常运维

### 滚动更新（无停机）

```bash
git pull                    # 拉取最新代码
bash scripts/deploy.sh update   # 重新构建 + 数据库迁移 + 滚动替换
```

### 数据库备份

```bash
bash scripts/deploy.sh backup
# 备份文件在 backups/ 目录，格式: wushi_YYYYMMDD_HHMMSS.sql.gz
```

**建议配置 crontab 自动备份:**
```bash
# 每天凌晨 3 点备份
0 3 * * * cd /opt/wushi && bash scripts/deploy.sh backup
```

### 查看日志

```bash
bash scripts/deploy.sh logs          # Server 日志
bash scripts/deploy.sh logs mysql    # MySQL 日志
bash scripts/deploy.sh logs nginx    # Nginx 日志
docker compose logs -f --tail=200    # 所有服务
```

### 服务控制

```bash
bash scripts/deploy.sh status    # 查看运行状态
bash scripts/deploy.sh stop      # 停止所有服务
bash scripts/deploy.sh restart   # 重启所有服务
```

---

## 七、Android APK 打包

### 本地构建

```bat
# Windows: 直接运行脚本
scripts\build-apk.bat
```

前置条件:
- Android SDK (ANDROID_HOME 指向 SDK 目录)
- JDK 17 (JAVA_HOME 已配置)
- Gradle 8.10.2+
- 设备连接或模拟器运行中

### 产物位置

```
app/android/app/build/outputs/apk/debug/app-debug.apk
```

### 生产发布包

```bat
cd app/android
gradlew assembleRelease
# 需要配置签名密钥 (android/app/release.keystore)
```

---

## 八、iOS IPA 打包

```bash
cd app/ios
# 需要 macOS + Xcode + Apple Developer Account
xcodebuild -workspace wushi.xcworkspace -scheme wushi archive
```

---

## 九、监控与告警

### 健康检查端点

| 端点 | 用途 |
|------|------|
| `GET /health` | 服务存活检查 |

可在 Nginx 层面接入外部监控（如 UptimeRobot、Prometheus Blackbox Exporter）。

### Docker 自带健康检查

```yaml
# docker-compose.yml 已配置
healthcheck:
  test: ["CMD", "wget", "-qO-", "http://localhost:3000/health"]
  interval: 30s
  timeout: 5s
  retries: 3
```

---

## 十、安全清单

| 检查项 | 状态 | 说明 |
|--------|:----:|------|
| JWT 密钥随机化 | ⚠️ | 部署前必须生成强随机密钥 |
| MySQL root 密码 | ⚠️ | 部署前必须修改 |
| HTTPS 启用 | ⚠️ | 部署后必须配置 SSL 证书 |
| CORS 白名单 | ⚠️ | 生产需更新为真实域名 |
| `.env` 不入库 | ✅ | `.gitignore` 已忽略 |
| 非 root 运行 | ✅ | Docker 容器使用 appuser |
| 数据库端口 | ✅ | 仅监听 127.0.0.1 |
| 登录限流 | ✅ | Nginx 5次/分钟 |
| API 限流 | ✅ | Nginx 30次/秒 |
| 请求体限制 | ✅ | 10MB |

---

## 十一、故障排查

| 问题 | 排查命令 |
|------|---------|
| 服务未启动 | `docker compose ps` |
| Server 崩溃 | `docker compose logs server --tail=100` |
| 数据库连接失败 | `docker compose exec mysql mysql -u root -p -e "SELECT 1"` |
| Redis 连接失败 | `docker compose exec redis redis-cli PING` |
| 端口冲突 | `lsof -i :3000` / `lsof -i :80` |
| 磁盘满 | `df -h` / `docker system prune -a` |

---

## 十二、CI/CD 流水线

GitHub Actions 自动执行（push/PR 到 main/develop）:

```
┌──────────┐    ┌──────────┐
│ Server   │    │ App      │
│ Job      │    │ Job      │
├──────────┤    ├──────────┤
│ npm ci   │    │ npm ci   │
│ Lint     │    │ Lint     │
│ TypeCheck│    │ TypeCheck│
│ Unit Test│    │ Unit Test│
│ E2E Test │    └──────────┘
└──────────┘
```

**注意**: CI 只覆盖测试，不包含自动部署 (CD)。如需自动部署，在 `ci.yml` 中添加 deploy job。

---

## 附: 快速命令参考

```bash
# 完整部署
bash scripts/deploy.sh full

# 滚动更新
bash scripts/deploy.sh update

# 查看日志
bash scripts/deploy.sh logs

# 备份数据库
bash scripts/deploy.sh backup

# 配置 SSL
bash scripts/deploy.sh ssl your-domain.com

# 服务状态
bash scripts/deploy.sh status
```
