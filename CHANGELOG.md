# Changelog

所有对无师APP项目的重大变更都将记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)，版本号遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)。

---

## [0.1.0] - 2026-07

### 🚀 新增

#### 后端 (Server)

- **认证系统**：手机号+验证码登录注册，JWT Token 双令牌（access+refresh），Refresh Token 轮转
- **刷题核心**：十大知识领域章节列表，题目分页查询（按章节/难度筛选），单题提交判分 + 错题自动归集，批量交卷 + 汇总统计
- **AI 深度解析**：DeepSeek V3 主模型，OpenAI GPT-4o-mini 备选降级，SSE 流式响应，Redis 缓存优化（7天 TTL），Prompt 模板化
- **错题本**：自动记录错题，分组统计（按知识领域），标记已掌握（连续答对2次），支持筛选/批量操作
- **千人千面备考计划**：用户偏好设置，AI 生成个性化学习计划，每日任务打卡/反馈
- **会员系统**：免费试用，付费订阅（月度/季度/年度），微信支付 API V3 + 支付宝
- **中间件体系**：JWT 必选/可选认证，会员权限守卫，限流，全局错误处理（开发/生产差异化），asyncHandler 异常包装
- **配置模块化**：database / redis / ai / payment 独立配置，环境变量驱动，运行时就绪检测

#### 前端 (App)

- **11 个页面**：闪屏/引导/首页/章节列表/答题/解析/错题本/备考计划/会员/个人中心/登录
- **4 个 Hooks**：`useAuth` 认证管理，`useQuiz` 答题全流程，`useErrorBook` 错题本操作，`useAIExplanation` 流式解析
- **3 个 Stores**（Zustand + 持久化）：`authStore` 登录态，`quizStore` 答题进度（支持中断恢复），`planStore` 备考计划
- **10 个 API Services**：认证/题库/AI/错题/首页/会员/支付/备考计划/用户信息，统一 Axios 客户端
- **8 个 UI 组件**：Button/Card/Badge/Tag/OptionItem/ProgressBar/LoadingState/TodayPlanCard

#### 数据

- **400 道软考真题种子数据**（十大知识领域覆盖）
- **知识领域分类种子数据**
- **题库自动生成脚本** (`data/gen400.js`)

#### 工程化

- **后端测试**（11 个文件）：Config 配置 (4) + Lib 工具 (2) + Middleware 中间件 (3) + Service 服务层 (3) + E2E API 集成测试 (1)
- **前端测试**（4 个文件）：Validators 校验 + Formatters 格式化 + Quiz/Auth Store 状态
- **CI/CD**：GitHub Actions 自动 Lint + Test + TypeCheck
- **TypeScript Strict Mode**：前后端均开启 `strict: true`
- **统一 ESLint + Prettier** 代码规范

---

## 格式约定

- `### 🚀 新增` — 新功能
- `### 🔧 修改` — 现有功能的变更
- `### 🗑️ 废弃` — 即将移除的功能
- `### ❌ 删除` — 已移除的功能
- `### 🐛 修复` — Bug 修复
- `### 🔒 安全` — 安全性修复
