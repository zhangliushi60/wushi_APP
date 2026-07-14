# 无师APP 软考AI私教 — 4周核心MVP开发方案

> **版本**: V1.0（4周精简版）
> **日期**: 2026年7月7日
> **原计划**: 16周5个Sprint → **压缩至4周核心功能上线**
> **状态**: 待执行

---

## 一、产品概述

**无师APP（软考AI私教）** — 面向信息系统项目管理师（高级）备考者的移动端AI辅助学习应用，4周MVP聚焦核心刷题闭环：

```
注册登录 → 综合知识章节刷题 → AI深度解析 → 错题归集回顾 → 会员付费转化
```

### 核心决策：16周 → 4周范围裁剪

| 决策类型 | 说明 |
|---------|------|
| **保留的核心功能** | 用户系统、综合知识刷题闭环、AI深度解析(简化单轮)、错题本(基础版)、会员支付(基础版)、首页 |
| **砍掉延后的功能** | AI论文批改、AI案例分析、AI追问对话、诊断雷达图、每日一练、推送通知、富文本编辑器、查重检测、智能推荐算法、CI/CD流水线、微信OAuth登录 |
| **后续迭代** | 以上砍掉的功能全部移入 MVP 1.1（预计+8周） |

---

## 二、4周迭代总览

```
Week 1 ────── Week 2 ────── Week 3 ────── Week 4
│              │              │              │
基础设施       刷题闭环       AI+错题本      会员+上线
+用户系统                     +首页          +联调发布
│              │              │              │
M1: 就绪       M2: 可用       M3: 可体验     M4: 正式上线
```

| 周 | 核心任务 | 关键交付 | 里程碑 |
|:--:|----------|---------|--------|
| **W1** | RN脚手架 + 后端骨架 + 登录API + 组件库 + 题库导入 + 启动/登录/个人中心页 | 可注册登录，题库可访问 | 基础设施就绪 |
| **W2** | 章节列表/题目/判分API + 刷题页 + 基础解析页 | 完整答题流程跑通 | 刷题闭环可用 |
| **W3** | AI解析Prompt/DeepSeek接入/SSE流式输出 + 错题本 + 首页 | AI解析+错题本可Demo | AI功能可体验 |
| **W4** | 微信/支付宝支付 + 权限中间件 + 会员页 + 全链路联调 + 打包发布 | 支付+权限通过测试 | MVP正式上线 |

### 团队配置（4周冲刺）

| 角色 | 人数 | 投入周期 | 职责 |
|------|:----:|:-------:|------|
| 前端工程师 | 2人 | W1-W4 | 页面开发、组件库、交互实现 |
| 后端工程师 | 2人 | W1-W4 | API服务、数据库、缓存、支付 |
| AI工程师 | 1人 | W1-W3（兼职） | Prompt工程、模型接入、AI服务层 |
| 设计师 | 1人 | W1-W2（兼职） | 组件规范、核心页面设计 |

---

## 三、功能模块详解（4周MVP范围）

### 3.1 用户系统

| 功能 | 描述 | 备注 |
|------|------|------|
| 手机号验证码注册/登录 | 腾讯云短信SDK发送验证码 | 唯一登录方式 |
| JWT Token管理 | Access Token(15min) + Refresh Token(7d) | 无状态鉴权 |
| 新用户3天试用 | 注册后自动标记trial，3天后降级free | 转化策略 |

### 3.2 题库系统

- **数据规模**: 高项近3年综合知识真题约400道
- **分类体系**: 十大知识领域（整合/范围/进度/成本/质量/资源/沟通/风险/采购/干系人）
- **题目字段**: 题干(富文本) + ABCD选项 + 正确答案 + 基础解析 + 知识点标签 + 难度(1-5) + 年份
- **仅包含**: 综合知识单科，不含案例分析题和论文题

### 3.3 刷题闭环（核心学习路径）

```
首页"综合知识"卡片 → 章节列表(10大领域+进度) → 刷题页(答题) → 判分反馈 → 基础解析/AI深度解析 → 错题自动归集
```

| 子功能 | 交互细节 |
|--------|----------|
| 章节列表 | 领域色点 + 名称 + 进度环 + 正确率 + 可展开子章节 |
| 刷题页 | 导航条(题号X/Y+计时+收藏+答题卡图标) → 题干区(Tag+难度+题型) → ABCD选项卡 → 对错反馈条 → 底部操作栏(提交/上一题/下一题) |
| 答题交互 | 选项点击高亮不判分 → 点击"提交"锁定显示对错 → 绿✓正确/红✗错误+正确答案绿高亮 |
| 答题卡抽屉 | 6列网格矩阵：未答灰/已答蓝/当前描边/收藏角标/错误红/正确绿 |
| 横滑切题 | 左右滑动手势切换题目（移动端原生手势） |

### 3.4 AI深度解析（简化版）

> 与原16周方案的差异：**砍掉多轮追问对话**，保留单轮深度解析

| 功能 | 描述 |
|------|------|
| 模型选型 | DeepSeek V3（主力）/ GPT-4o-mini（备选降级） |
| 解析内容 | 步骤拆解 → 错误归因 → 关联考点 → 拓展提示（JSON结构化输出） |
| 输出方式 | SSE流式打字机逐字效果（模拟AI实时思考） |
| 缓存策略 | Redis缓存TTL=7天，高频考点预生成入库，目标命中率≥50% |
| 免费预览 | 毛玻璃遮罩透出前2行文字 + "开通AI会员查看完整解析"按钮 |
| 降级兜底 | DeepSeek超10s或报错 → 自动切GPT-4o-mini重试1次 → 仍失败返回基础解析+"重试"按钮 |
| 成本控制 | 每用户每日AI解析请求上限30次 |
| 合规声明 | 解析底部固定标注"AI生成内容仅供参考" |

### 3.5 错题本（基础版）

| 功能 | 描述 | 备注说明 |
|------|------|----------|
| 自动归集 | 答题错误时自动写入error_book表（题目/答案/知识点/时间戳） | 无需手动操作 |
| 领域分组 | 按十大知识领域Accordion折叠展示 | 每组显示错题数量+正确率 |
| 掌握标记 | 连续答对同一错题2次 → 标记为"已掌握"并从活跃队列移除 | 无智能排序算法 |
| 左滑删除 | 错题卡片左滑出现删除按钮 | 简单CRUD |
| ~~复习提醒~~ | ~~3天未复习推送通知~~ | ❌ 已砍掉推送服务 |

### 3.6 会员付费（基础版）

| 项目 | 内容 |
|------|------|
| 模式 | Freemium：免费层 vs AI会员 ¥49/月 |
| 免费权益 | 综合知识刷题（每日50题限额）、基础解析、错题本基础版 |
| 会员权益 | 不限刷题、AI深度解析、错题本增强版、案例/论文优先体验 |
| 支付方式 | 微信支付v3 + 支付宝SDK |
| 权限控制 | API中间件 `requireMembership('ai_explain')` 层面拦截，免费用户返回402+preview内容 |
| ~~套餐~~ | ~~季费/年费~~ | ❌ 仅月付49元，简化选择 |
| 试用策略 | 新用户注册后3天免费试用全功能，到期前24小时提醒（站内消息，非推送） |

### 3.7 首页

| 区块 | 内容 |
|------|------|
| 顶部用户区 | 头像+昵称+学习天数徽章 + 会员标识(免费/试用N天/VIP) |
| 学习统计四宫格 | 今日答题数 / 正确率% / 累计总题数 / 本周连续天数🔥 |
| 三科入口卡片区 | "综合知识"(蓝色底+进度环+可点击) / "案例分析"(灰色+"即将上线"+锁) / "论文写作"(灰色+"即将上线"+锁) |
| 底部TabBar | 首页 / 题库 / 我的（三Tab） |

---

## 四、技术架构

### 4.1 Tech Stack

| 层 | 技术 | 版本要求 |
|---|------|---------|
| 前端 | React Native + TypeScript | RN 0.76+, TS 5.x |
| 状态管理 | Zustand | 轻量级替代Redux |
| 导航 | React Navigation v7 | Stack+Tab混合导航 |
| HTTP客户端 | Axios | 拦截器/token注入/SSE支持 |
| 本地存储 | AsyncStorage | 进度缓存/Token持久化 |
| 后端 | Node.js + Express + TypeScript | Node 22 LTS, Express 5.x, TS 5.x |
| ORM | Prisma | 类型安全DB操作+迁移 |
| 数据库 | MySQL 8.0 + Redis 7.x | 主存+缓存/Session |
| AI模型 | DeepSeek V3（主）/ GPT-4o-mini（备选） | 多模型统一适配层 |
| 支付 | 微信支付v3 SDK + 支付宝SDK | 会员购买 |
| 认证 | JWT (Access + Refresh Token) | 无状态鉴权 |
| 短信 | 腾讯云短信SDK | 手机号验证码 |

### 4.2 架构图

```mermaid
graph TB
    subgraph Client[React Native App]
        Home[首页/统计] --> Quiz[刷题模块]
        Quiz --> Explain[解析模块]
        Quiz --> ErrBook[错题本]
        Home --> Member[会员购买]
        Profile[个人中心]
    end

    subgraph API[Node.js Express API Server]
        AuthMW[JWT Auth Middleware]
        MemberMW[Membership Guard]
        UserCtrl[User Controller]
        QuizCtrl[Quiz Controller]
        AICtrl[AI Controller]
        OrderCtrl[Order Controller]

        AuthMW --> UserCtrl
        AuthMW --> QuizCtrl
        AuthMW --> MemberMW
        MemberMW --> AICtrl
        MemberMW --> OrderCtrl
    end

    subgraph AIService[AI Service Layer]
        Adapter[AIClient Adapter] --> DS[DeepSeek V3 - 主力解析]
        Adapter --> GPT[GPT-4o-mini - 降级备选]
        Prompts[Prompt Templates]
        Cache[Redis Cache Layer - TTL 7d]
    end

    subgraph Data[Data Layer]
        MySQL[(MySQL - 6张核心表)]
        Redis[(Redis - 缓存/Session)]
    end

    Client <--> API
    API --> AIService
    AICtrl --> Adapter
    Adapter --> Cache
    QuizCtrl --> MySQL
    UserCtrl --> MySQL
    OrderCtrl --> MySQL
```

### 4.3 数据库设计（6张核心表）

从原11张精简为6张：

| 表名 | 用途 | 关键字段 |
|---|---|---|
| **users** | 用户表 | id(PK), phone, nickname, avatar, member_type(free/trial/paid), member_expire_at, trial_started_at, created_at |
| **questions** | 题目表 | id(PK), subject(comprehensive), knowledge_area(enum十大领域), difficulty(1-5), type(single_choice), content(JSON:题干+选项+解析), answer(char), year, chapter_order, created_at |
| **user_answers** | 答题记录 | id(PK), user_id(FK), question_id(FK), user_answer(char), is_correct(boolean), duration_sec(int), source(practice/error_review), created_at |
| **error_book** | 错题本 | id(PK), user_id(FK), question_id(FK), knowledge_area, wrong_count(int), correct_count(int), status(active/mastered), last_reviewed_at, created_at |
| **ai_explanations** | AI解析缓存 | id(PK), question_id(FK), content(text), model(varchar), confidence(float), cache_hit_count(int), created_at |
| **orders** | 订单表 | id(PK), user_id(FK), order_no(unique), plan(monthly), amount(decimal), pay_method(wechat/alipay), status(pending/paid/refunded/fail), pay_transaction_id, created_at, paid_at |

> 注：原question_tags合并入questions表的JSON字段；essay_submissions/essay_reviews/case_submissions/essay_topics四表因砍掉论文和案例而删除。

---

## 五、目录结构

```
d:\work\ai\wushi\
├── app/                              # React Native前端项目
│   ├── src/
│   │   ├── components/               # UI组件库(8个)
│   │   │   ├── Button.tsx            # 按钮(primary/outline/ghost/sm/block)
│   │   │   ├── Card.tsx              # 卡片(default/with-border/shadow)
│   │   │   ├── Badge.tsx             # 徽章(vip/trial/ai/default)
│   │   │   ├── Tag.tsx               # 标签(default/hit/partial/miss)
│   │   │   ├── OptionItem.tsx        # 选项卡(default/selected/correct/wrong)
│   │   │   ├── ProgressBar.tsx       # 进度条(default/green/blue/warn)
│   │   │   └── LoadingState.tsx      # 加载态(骨架屏/空状态/AI等待)
│   │   ├── screens/                 # 页面组件(9个)
│   │   │   ├── SplashScreen.tsx     # 启动页
│   │   │   ├── LoginScreen.tsx      # 登录页
│   │   │   ├── HomeScreen.tsx       # 首页
│   │   │   ├── ChapterListScreen.tsx# 章节列表页
│   │   │   ├── QuizScreen.tsx       # 刷题页
│   │   │   ├── ExplanationScreen.tsx# 解析页
│   │   │   ├── ErrorBookScreen.tsx  # 错题本页
│   │   │   ├── MembershipScreen.tsx # 会员购买页
│   │   │   └── ProfileScreen.tsx    # 个人中心
│   │   ├── navigation/             # 导航配置
│   │   ├── services/               # API服务层(6个)
│   │   ├── hooks/                   # 自定义Hooks(4个)
│   │   ├── stores/                  # Zustand全局状态(2个)
│   │   ├── utils/                   # 工具函数(3个)
│   │   ├── constants/               # 常量定义(3个)
│   │   └── types/                   # TS类型定义(4个)
│   ├── App.tsx
│   └── package.json
│
├── server/                           # Node.js后端项目
│   ├── src/
│   │   ├── config/                  # 配置(5个)
│   │   ├── middleware/              # 中间件(5个)
│   │   ├── routes/                  # 路由层(7个)
│   │   ├── controllers/             # 控制器层(7个)
│   │   ├── services/                # 业务逻辑层(6个)
│   │   ├── ai/                      # AI能力层(独立模块)
│   │   │   ├── client.ts            # AIClient统一接口
│   │   │   ├── deepseek.adapter.ts  # DeepSeek V3封装
│   │   │   ├── openai.adapter.ts    # GPT-4o-mini封装
│   │   │   ├── prompts/             # Prompt模板
│   │   │   └── cache.ts             # Redis缓存读写
│   │   ├── models/                  # 数据模型(6个)
│   │   ├── lib/                     # 公共库(3个)
│   │   ├── app.ts                   # Express入口
│   │   └── server.ts                # HTTP服务器启动
│   ├── prisma/schema.prisma         # Prisma数据模型定义
│   └── package.json
│
├── data/                             # 数据脚本
│   ├── seed_questions.sql            # 400道题种子数据
│   └── seed_knowledge_areas.sql      # 十大知识领域基础数据
│
├── 需求规划/                          # 已有（原始需求文档，只读参考）
├── docs/                             # 技术文档
└── README.md                         # 项目README
```

---

## 六、设计规范

### 6.1 视觉风格定位

**Clean Professional Education（克制专业教育风）**

参考微信/腾讯文档的设计基因：
- 圆角卡片体系、极简阴影、语义化色彩系统
- 4pt网格间距保证视觉一致性
- 像微信一样干净、像腾讯文档一样专业、像Duolingo一样有动力

### 6.2 色彩系统

| 用途 | 色值 | 说明 |
|------|------|------|
| 主色调-绿 | `#07C160` | 微信绿 — 正向反馈（正确/完成/通过/支付按钮） |
| 主色调-蓝 | `#006EFF` | 腾讯蓝 — 专业可信感（AI标识/链接/选中态/主操作） |
| 强调色-橙 | `#FA9D3B` | 暖橙 — 学习激励（连击火焰/警告/限时优惠） |
| 功能-红 | `#FA5151` | 错误/删除/危险操作 |
| 背景-底色 | `#F7F7F7` | 页面背景灰 |
| 背景-卡片 | `#FFFFFF` | 卡片/内容区白 |
| 文字-标题 | `#191919` | 一级标题 |
| 文字-正文 | `#353535` | 正文内容 |
| 文字-辅助 | `#888888` | 次要信息/占位符 |
| 文字-禁用 | `#B2B2B2` | 禁用态/弱化文字 |

### 6.3 字体系统

| 层级 | 字体 | 大小 | 字重 |
|------|------|:----:|:----:|
| 标题 | PingFang SC | 20px | 600 (Semibold) |
| 副标题 | PingFang SC | 16px | 600 (Semibold) |
| 正文 | PingFang SC | 15px | 400 (Regular) |
| 辅助文字 | PingFang SC | 13px | 400 (Regular) |
| 极小文字 | PingFang SC | 11px | 400 (Regular) |

### 6.4 圆角与阴影

| 属性 | 值 |
|------|-----|
| 小圆角 | 4px（标签/输入框内圆角） |
| 中圆角 | 8px（按钮/选项卡） |
| 大圆角 | 12px（卡片容器） |
| 特大圆角 | 16px（弹窗/面板） |
| 全圆角 | 20px+（头像/浮窗底部） |
| 阴影-xs | `0 1px 3px rgba(0,0,0,0.04)` |
| 阴影-sm | `0 2px 8px rgba(0,0,0,0.06)` |
| 阴影-md | `0 4px 16px rgba(0,0,0,0.08)` |

---

## 七、页面设计规格

### 7.1 首页 (HomeScreen)

**Block 1 — 顶部用户区**
- 左侧：圆形头像 + 昵称 + 学习天数Badge
- 右侧：消息铃铛(灰态占位) + 会员标识(免费/试用中N天/VIP皇冠)

**Block 2 — 学习统计四宫格**
- 白色圆角卡片，内部2×2网格
- 格子：今日答题数(大字蓝)/正确率%(绿)/累计总题数/本周连续天数(🔥橙)

**Block 3 — 三科入口卡片区**
- 三个等宽卡片水平排列
- 左："综合知识"(深蓝底白字+右侧进度环+正确率+"继续练习"按钮，可点击)
- 中："案例分析"(灰底+"即将上线"角标+锁图标，置灰不可点)
- 右："论文写作"(灰底+"即将上线"角标+锁图标，置灰不可点)

**Block 4 — 底部TabBar固定**
- 三Tab：首页(house图标) / 题库(book图标) / 我的(person图标)

### 7.2 章节列表页 (ChapterListScreen)

- 顶部导航：返回< + "综合知识"标题居中 + 搜索图标(灰态占位)
- 整体进度头部卡片：总做题数/总题数 + 平均正确率%
- 可滚动列表，每行一个领域：
  - 左侧彩色领域圆点 + 领域名称
  - 右侧进度细条 + 正确率%
  - 展开显示子章节数量+题目数量

### 7.3 综合知识刷题页 (QuizScreen) ★ 核心页面

**Block 1 — 顶部导航条(固定)**
- 返回< + 章节名(如"整合管理") + "第3/75题"居中 + 收藏星标(空心) + 答题卡网格图标

**Block 2 — 题干内容区**
- 标签行：知识点Tag + 难度星星(1-5★) + 单选题型Badge
- 富文本题干（支持加粗/代码块/图片渲染）
- 选项区分隔线

**Block 3 — ABCD选项区**
- 四个等宽选项卡垂直排列
- 每个选项：左侧圆形字母(A/B/C/D) + 右侧选项文本
- 默认灰边框 → 点击后主色(#006EFF)描边高亮+字母填色
- 提交后：正确=绿底+绿字母+✓，错误=红底+红字母+✗

**Block 4 — 对错反馈条(提交后滑出)**
- 高度48px横条带轻微上浮阴影
- "回答正确!"(绿) 或 "回答错误!(红) 正确答案是B"

**Block 5 — 底部操作栏(固定)**
- 提交前：居中大号"提交答案"主按钮（未选禁用灰）
- 提交后：左右两按钮 "上一题"(outline) + "下一题+查看解析"(primary蓝)

**Block 6 — 答题卡半屏抽屉(覆盖层55%屏幕)**
- 6列×N行网格矩阵
- 颜色编码：未答浅灰 / 已答蓝框 / 当前粗蓝框 / 收藏角标☆ / 错误红底 / 正确绿底

### 7.4 解析页 (ExplanationScreen)

**Block 1 — 顶部导航**
- 返回< + "答案解析"标题 + 右侧反馈按钮(点赞👍/踩👎切换)

**Block 2 — 双Tab切换**
- Tab1 "基础解析"(始终可看) / Tab2 "AI深度解析"(会员专享)
- 选中Tab底部2px蓝色下划线指示

**Block 3 — 基础解析(Tab1)** ✅ 所有用户可见
- 正确答案大字："正确答案：B"
- 要点提示列表（2-3条bullet points）
- 知识点Tag组
- 底部渐变紫横幅："🤖 AI老师为你深度剖析本题 →"（点击跳转会员页）

**Block 4 — AI深度解析(Tab2)** 🔒 会员可见
- SSE流式打字机逐字输出效果
- 4个子区块依次展开：
  1. 步骤拆解（编号列表逐步推理）
  2. 错误归因（概念不清/粗心大意/思路偏差三类分析）
  3. 关联考点（涉及的其他知识点链接）
  4. 拓展延伸（举一反三提示）
- 底部固定声明："⚠️ AI生成内容仅供参考"
- 免费用户体验：毛玻璃遮罩透出前2行 + 中央"开通AI会员查看完整解析"大按钮

### 7.5 会员购买页 (MembershipScreen)

**Block 1 — 顶部导航**
- 返回< + "开通AI会员"标题

**Block 2 — 权益对比表格**
- 两列："免费版" vs "AI会员 ¥49/月"
- 行项：刷题 ✓/✓ | 日限额 ✓/∞ | 基础解析 ✓/✓ | AI深度解析 🔓/🔓 | 错题本 基本/增强 | 案例 coming soon/VIP优先 | 论文 coming soon/VIP优先
- ✓绿色勾 / 🔓灰色锁 / coming soon灰色文字

**Block 3 — 套餐选择**
- 仅月费 ¥49/月 一个选项（砍掉季/年费）
- 大号价格"49" + "/月"小字
- 选中态：2px主色边框 + 浅蓝背景
- 右侧"首月优惠"红色小角标（如有活动）

**Block 4 — 试用入口**
- "新用户可享受3天免费试用 >"（已试用则隐藏）

**Block 5 — 底部支付区(固定)**
- "应付: ¥49/月"
- 大号主按钮"立即开通"（微信绿#07C160底白字）
- 下方"其他支付方式: 支付宝"切换

### 7.6 个人中心 (ProfileScreen)

**Block 1 — 用户信息卡**
- 圆形头像 + 昵称 + 会员徽章(VIP金皇冠/free灰/trial蓝"体验中") + 学习天数

**Block 2 — 学习统计**
- 四项等分：总答题数 / 总正确率 / 错题数 / 学习时长

**Block 3 — 功能入口列表(分组)**
- 组1"学习工具": 错题本 > / 我的收藏 >
- 组2"会员服务": 开通会员 > / 我的订单 >
- 组3"设置": 关于无师 > / 退出登录(红色文字) >

**Block 4 — 退出确认弹窗**
- Modal: "确定退出登录?" + 取消/确定

### 7.7 错题本页 (ErrorBookScreen)

- 顶部导航：返回< + "错题本" + "已掌握"筛选开关
- 统计概览卡：总错题数(大字) + 今日新增 + 连续正确率
- Accordion领域分组折叠列表：
  - 分组标题行 = 领域名(如"进度管理") + 错题数量Badge(红底白字) + 正确率% + 展开/收起箭头
  - 展开后错题卡片列表：每张 = 题目摘要(截断2行) + 错误次数 + 上次做错日期 + "去复习"按钮
  - 左滑卡片出现删除按钮(红底白垃圾桶)

---

## 八、关键业务指标（验收标准）

| 指标 | 目标值 | 验证方法 |
|------|:------:|---------|
| 注册→刷题闭环转化率 | 100%（注册即可刷题） | 功能测试 |
| 刷题页面加载时间 | ≤1秒 | 性能测试 |
| AI解析响应时间 | ≤5秒（缓存命中≤0.5s） | 接口压测 |
| AI解析准确率 | ≥95%（高频考点人工审核） | 教研审核100题 |
| 支付流程成功率 | ≥95% | 支付全链路测试 |
| API可用性 | ≥99% | 监控告警 |
| APP冷启动时间 | ≤2秒 | 真机测试 |

---

## 九、风险与缓解

| 风险 | 概率 | 影响 | 缓解措施 |
|------|:----:|:----:|----------|
| 题库400道真题录入延迟 | 中 | W2阻塞 | 使用脚本批量导入 + AI辅助生成基础解析 |
| DeepSeek V3 API不稳定 | 低 | AI解析不可用 | GPT-4o-mini作为热备自动切换 |
| 微信支付商户号未申请 | 高 | W4无法上线支付 | W2前完成申请，否则先用支付宝单通道 |
| 4周期人力不足 | 高 | 范围完不成 | 严格按优先级P0执行，P1功能随时准备砍 |
| UI还原度不足 | 中 | 产品体验差 | 严格遵循设计规格文档 + 每日Design Review |

---

## 十、待确认事项

| 序号 | 问题 | 负责人 | 截止确认 |
|:----:|------|--------|:-------:|
| 1 | 微信支付/支付宝商户号是否已申请或正在申请？ | 财务/技术 | W1末 |
| 2 | 400道真题来源？是否有现成题库数据还是需要从零整理？ | 教研 | W1末 |
| 3 | DeepSeek V3 API Key是否已获取？ | AI工程师 | W1 D1 |
| 4 | 腾讯云短信服务是否已开通？ | 技术 | W1 D2 |
| 5 | 服务器环境是否有现成的MySQL+Redis实例？ | 运维/技术 | W1 D1 |

---

*文档基于PRD V2（高项方向）研发任务拆解文档裁剪生成，适用于4周冲刺MVP场景。*
