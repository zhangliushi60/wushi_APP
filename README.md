# 无师APP (Wushi) — 软考AI私教

> **面向信息系统项目管理师（高级）备考者的AI辅助学习应用**

[![CI](https://img.shields.io/badge/CI-passing-brightgreen)]()
[![Server Tests](https://img.shields.io/badge/tests-11%20files-blue)](server/src/__tests__/)
[![App Tests](https://img.shields.io/badge/tests-4%20files-blue)](app/src/)
[![React Native](https://img.shields.io/badge/Frontend-React%20Native-blue)](app/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20Express-green)](server/)
[![DeepSeek V3](https://img.shields.io/badge/AI-DeepSeek%20V3-purple)](server/src/ai/)

## 项目简介

无师APP是一款专注于软考（信息系统项目管理师 - 高项）备考的移动端AI辅助学习产品，提供**诊断→训练→解析→回顾→付费转化**的完整学习闭环。

### 核心差异化能力
- 🤖 AI追问式深度解析（非静态答案）
- 📊 AI案例分析采分点评估
- ✍️ AI论文三维度逐段精批（实践性+逻辑+反模板化）
- 🎯 智能错题本 + 知识点掌握度雷达图
- 💳 Freemium会员模式（免费刷题 + AI功能付费）

---

## 技术栈

| 层 | 技术 | 说明 |
|---|---|---|
| 前端 | React Native 0.76 + TypeScript | 跨平台iOS/Android |
| 后端 | Node.js 22 + Express 5 + TypeScript | RESTful API + SSE流式 |
| 数据库 | MySQL 8.0 + Redis 7.x | 主存 + 缓存 |
| ORM | Prisma 6.x | 类型安全DB操作 |
| AI模型 | DeepSeek V3 (主) / GPT-4o-mini (备选) | 多模型路由 |
| 支付 | 微信支付v3 SDK + 支付宝SDK | ¥49/月会员订阅 |

---

## 项目结构

```
wushi/
├── app/                  # React Native 前端项目
│   └── src/
│       ├── components/   # UI组件库(8个)
│       ├── screens/      # 页面组件(9个)
│       ├── navigation/   # 导航配置
│       ├── services/     # API服务层(6个)
│       ├── hooks/        # 自定义Hooks(4个)
│       ├── stores/       # Zustand全局状态(2个)
│       ├── utils/        # 工具函数(3个)
│       ├── constants/    # 设计常量(3个: theme/apiEndpoints/knowledgeAreas)
│       └── types/        # TS类型定义(4个模块)
│
├── server/               # Node.js 后端项目
│   └── src/
│       ├── config/       # 配置聚合(数据库/Redis/JWT/AI/支付/短信)
│       ├── middleware/   # 中间件(JWT鉴权/会员权限/限流/错误处理)
│       ├── routes/       # 路由层(7组API)
│       ├── controllers/  # 控制器层
│       ├── services/     # 业务逻辑层
│       ├── ai/           # AI能力层(多模型Adapter/Prompt模板/缓存)
│       ├── models/       # 数据模型映射
│       ├── lib/          # 公共工具(JWT/SMS/Logger)
│       ├── app.ts        # Express入口
│       └── server.ts     # HTTP服务器启动
│   └── prisma/schema.prisma  # 数据模型定义(6张核心表)
│
├── data/                 # 种子数据SQL脚本
├── docs/                 # ⚠️ [新增] 项目文档(API文档等)
├── .github/workflows/    # ⚠️ [新增] CI/CD 流水线
├── CHANGELOG.md          # ⚠️ [新增] 变更日志
├── CONTRIBUTING.md       # ⚠️ [新增] 贡献指南
└── 需求规划/             # 原始需求文档(只读参考)
```

---

## 快速开始

### 前置条件
- Node.js >= 22 LTS
- React Native CLI / Android Studio / Xcode
- MySQL 8.0
- Redis 7.x

### 1️⃣ 安装依赖

```bash
# 前端
cd app && npm install

# 后端  
cd server && npm install

# 生成Prisma客户端
cd server && npx prisma generate
```

### 2️⃣ 配置环境变量

```bash
cp server/.env.example server/.env
# 编辑 .env 填入实际配置值
```

### 3️⃣ 初始化数据库

```bash
cd server
npx prisma db push          # 推送表结构到MySQL
npx prisma db seed --      # 导入题库种子数据(需实现seed脚本)
```

### 4️⃣ 启动开发服务

```bash
# 终端1: 启动后端
cd server && npm run dev

# 终端2: 启动前端Metro Bundler
cd app && npm start

# 终端3: 运行Android/iOS
# Android: cd android && ./gradlew assembleDebug
# iOS: cd ios && pod install; xcode build
```

---

## 开发进度

| Sprint | 时间范围 | 状态 | 核心交付 |
|--------|---------|------|----------|
| **Week 1** | W1 | ✅ 完成 | RN脚手架 + Node后端骨架 + 登录API + 8个组件 + 3页面 |
| **Week 2-4** | W2-W4 | ✅ 完成 | 刷题/判分/AI解析/错题本/会员支付/备考计划/首页 + 全链路联调 |
| **质量打磨** | — | ✅ 完成 | 15个测试文件 + CI/CD + API文档 + 贡献指南 |

---

## 数据库设计

9张核心表：

| 表名 | 用途 | 关键字段数 |
|------|------|-----------|
| `users` | 用户表 | 10 |
| `questions` | 题目表(JSON存储富文本) | 12 |
| `user_answers` | 答题记录 | 7 |
| `error_book` | 错题本 | 9 |
| `ai_explanations` | AI解析缓存 | 7 |
| `orders` | 订单表 | 12 |
| `user_preferences` | 用户学习偏好 | 7 |
| `study_plans` | AI备考计划 | 8 |
| `study_tasks` | 每日学习任务 | 8 |

完整DDL定义见 `server/prisma/schema.prisma`

---

## API文档

### 认证接口
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/sms/send-code` | 发送验证码短信 |
| POST | `/api/auth/login` | 手机号+验证码登录 |
| POST | `/api/auth/refresh-token` | 刷新Access Token |
| POST | `/api/auth/logout` | 登出 |

### 题库接口
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/quizzes/chapters` | 十大知识领域+用户进度 |
| GET | `/api/quizzes/questions` | 题目列表(分页/筛选) |
| POST | `/api/quizzes/answers` | 提交答案+判分+归集错题 |
| GET | `/api/quizzes/explanations/:id/basic` | 基础解析详情 |

### AI接口
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/ai/explain` | AI深度解析(SSE流式输出, Content-Type: text/event-stream) |

> 完整API规格见 [docs/API.md](docs/API.md)

---

## 质量工程化

### 测试

| 层级 | 位置 | 文件数 | 框架 |
|------|------|:------:|------|
| Server 单元测试 | `server/src/__tests__/` | 10 | Vitest |
| Server E2E | `server/src/__tests__/e2e/` | 1 | Vitest + Node http |
| App 单元测试 | `app/src/*/__tests__/` | 4 | Jest + ts-jest |

```bash
cd server && npm test          # Server 单元测试
cd server && npm run test:e2e  # Server E2E 测试
cd app    && npm test          # App 单元测试
```

### CI/CD

GitHub Actions 自动执行 Lint → TypeCheck → Unit Test → E2E Test，详见 [.github/workflows/ci.yml](.github/workflows/ci.yml)

---

## 设计系统

基于**腾讯系克制设计语言**打造专业教育类视觉体验：

| 属性 | 规范 |
|------|------|
| 主色-绿 | `#07C160` 正向反馈 |
| 主色-蓝 | `#006EFF` AI标识/选中态 |
| 强调色 | `#FA9D3B` 学习激励 |
| 功能红 | `#FA5151` 错误/危险 |
| 字体 | PingFang SC, 11-24px |
| 圆角 | 4/8/12/16/20px |
| 间距 | 基于4pt网格体系 |

详细Token定义见 `app/src/constants/theme.ts`

---

## 生产部署

完整部署指南 → [DEPLOY.md](DEPLOY.md)

```bash
# 一键部署 (Docker Compose)
cp .env.production .env.production.local   # 编辑填写密钥
bash scripts/deploy.sh full                # 构建+迁移+启动
```

支持: Docker 容器化 / Nginx 反向代理 + HTTPS / 滚动无停机更新 / 自动备份

---

## 团队与贡献

- **前端**: 2人
- **后端**: 2人
- **AI工程师**: 1人(W1-W3兼职)
- **设计师**: 1人(W1-W2兼职)

---

## 许可证

Copyright © 2026 无师APP Team. All rights reserved.
