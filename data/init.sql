-- ============================================================
-- 无师APP — 数据库初始化脚本
-- MySQL 8.0 Docker 首次启动时自动执行
-- ============================================================

-- 确保字符集和排序规则
ALTER DATABASE IF NOT EXISTS `wushi_prod`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- 创建应用专用用户（如果不存在）
-- 注意: 实际密码由 .env.production 中的 MYSQL_ROOT_PASSWORD 控制,
--        此处仅设置 schema 级默认
