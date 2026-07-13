# 贡献指南

感谢你对无师APP（Wushi）项目的关注！

## 项目结构

```
wushi/
├── app/                    # React Native 移动端
│   ├── src/
│   │   ├── components/     # 可复用 UI 组件
│   │   ├── screens/        # 页面级组件
│   │   ├── navigation/     # React Navigation 配置
│   │   ├── hooks/          # 自定义 Hooks
│   │   ├── stores/         # Zustand 状态管理
│   │   ├── services/       # API 服务层
│   │   ├── utils/          # 纯工具函数
│   │   ├── constants/      # 常量/配置
│   │   └── types/          # TypeScript 类型定义
│   └── package.json
├── server/                 # Express + Prisma 后端
│   ├── src/
│   │   ├── config/         # 环境变量配置
│   │   ├── controllers/    # 路由处理函数
│   │   ├── middleware/      # Express 中间件
│   │   ├── models/         # 数据模型
│   │   ├── routes/         # 路由定义
│   │   ├── services/       # 业务逻辑
│   │   ├── ai/             # AI 能力（适配器/编排/缓存/流式）
│   │   ├── lib/            # 工具库
│   │   └── __tests__/      # 测试文件
│   ├── prisma/             # 数据库 Schema + 迁移
│   └── package.json
├── data/                   # 种子数据 SQL
├── scripts/                # 构建/部署辅助脚本
└── 需求规划/               # 产品需求文档
```

## 环境准备

### Server

```bash
cd server
cp .env.example .env    # 配置环境变量
npm install
npx prisma db push      # 初始化数据库
npm run db:seed         # 导入种子数据
npm run dev             # 启动开发服务器
```

### App

```bash
cd app
npm install
npx react-native start
# 另一个终端
npx react-native run-android  # 或 run-ios
```

## 开发流程

### 1. 创建分支

```bash
git checkout -b feature/你的功能名称
```

分支命名规范：
- `feature/xxx` — 新功能
- `fix/xxx` — Bug 修复
- `refactor/xxx` — 重构
- `docs/xxx` — 文档更新

### 2. 编写代码

- **Server**：所有业务逻辑放在 `services/`，控制器只做参数校验和调用
- **App**：复杂状态逻辑放 `hooks/`，简单状态放 `stores/`
- **TypeScript**：保持 `strict: true`，避免 `any`

### 3. 编写测试

```bash
# Server 测试
cd server && npm test

# Server 覆盖率
cd server && npm run test:coverage

# App 测试
cd app && npm test
```

测试规范：
- 纯函数工具 → 单元测试
- 中间件/适配器 → 单元测试 + Mock
- 关键 API 流程 → E2E 集成测试
- 存储状态 → Zustand store 测试

### 4. 代码检查

```bash
# Server
cd server && npm run lint && npm run tsc

# App
cd app && npm run lint && npm run tsc
```

### 5. 提交代码

提交信息格式：`<type>(<scope>): <message>`

| type | 说明 |
|------|------|
| feat | 新功能 |
| fix | Bug 修复 |
| refactor | 重构 |
| test | 测试 |
| docs | 文档 |
| chore | 构建/工具 |

示例：
```
feat(quiz): 添加按难度筛选题目功能
fix(auth): 修复 Token 刷新失败时未清理缓存的问题
test(config): 补全数据库配置单元测试
```

## 测试覆盖率目标

| 模块 | 目标覆盖率 |
|------|:----------:|
| config | ≥ 90% |
| lib (工具函数) | ≥ 90% |
| middleware | ≥ 85% |
| services | ≥ 70% |
| AI 适配器 | ≥ 60% |
| app/utils | ≥ 90% |
| app/stores | ≥ 80% |

## 常见问题

### Q: Prisma migration 冲突？
```bash
npx prisma migrate reset    # 重置（仅开发环境）
npx prisma db push          # 直接推 schema
```

### Q: 如何添加新的知识领域？
1. 在 `constants/knowledgeAreas.ts` 添加领域定义
2. 在 `data/seed_knowledge_areas.sql` 添加种子数据
3. 在 `services/quiz.service.ts` 的 `KNOWLEDGE_AREAS` 数组添加

### Q: 如何接入新的 AI 模型？
1. 在 `config/ai.ts` 添加 Provider 配置
2. 实现 `ai/types.ts` 的 `IAIAdapter` 接口
3. 在 `ai/client.ts` 的降级链中注册
4. 编写对应 `__tests__` 单元测试
