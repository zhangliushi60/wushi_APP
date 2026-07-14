# Sprint 0 事项清单：PoC验证 + 基础设施搭建

> **阶段**：阶段四 — 研发跟进  
> **Sprint周期**：W1-W2（2周，10个工作日）  
> **团队**：前端2人 + 后端2人 + AI工程师1人 + 全栈1人 + 教研1人  
> **总工时**：约 12 人周  
> **目标**：完成论文批改PoC Go/No-Go判定 + 搭建开发基础设施

---

## 一、事项总览

| 编号 | 事项 | 负责人 | 工时 | 优先级 | 并行 | 交付物 |
|:----:|------|--------|:----:|:------:|:----:|--------|
| POC-01 | 准备30篇高项论文测试集（含教研评分） | 教研 + AI工程师 | 3天 | P0 | — | 标注数据集 |
| POC-02 | 设计论文批改Prompt（三维度） | AI工程师 | 2天 | P0 | POC-01 | Prompt模板库 |
| POC-03 | GPT-4o批改30篇论文 + 评分输出 | AI工程师 | 2天 | P0 | — | 批改结果JSON |
| POC-04 | AI vs 教研评分双盲对比 + 偏差分析 | AI工程师 + 教研 | 2天 | P0 | — | 偏差分析报告 |
| POC-05 | 查重方案验证：模板句式规则匹配 | AI工程师 | 2天 | P0 | POC-01 | 查重验证报告 |
| POC-06 | 论文框架生成：50题目AI生成 + 教研审核 | AI工程师 + 教研 | 2天 | P0 | POC-02 | 框架质量评估 |
| POC-07 | PoC综合报告 + Go/No-Go判定 | AI工程师 | 1天 | P0 | — | PoC报告 |
| INF-01 | React Native项目脚手架 + TS配置 | 前端A | 2天 | P1 | — | 项目骨架 |
| INF-02 | 后端项目初始化：Node.js + MySQL + Redis | 后端A | 2天 | P1 | — | 后端骨架 |
| INF-03 | 数据库建表（11张表DDL） | 后端B | 2天 | P1 | INF-02 | DDL脚本 |
| INF-04 | CI/CD流水线 + 三环境配置 | 全栈 | 2天 | P1 | INF-01,02 | CI/CD配置 |
| INF-05 | 大模型API接入层（GPT-4o / DeepSeek V3 / GPT-4o-mini） | AI工程师 | 3天 | P1 | — | API适配层 |
| INF-06 | 基础组件库搭建（按钮/卡片/标签/状态条） | 前端B + 设计 | 3天 | P1 | INF-01 | 组件库 |

---

## 二、详细事项

### POC-01：准备30篇高项论文测试集

| 属性 | 内容 |
|------|------|
| **负责人** | 教研（主） + AI工程师（协作） |
| **工时** | 3天 |
| **依赖** | 无 |
| **交付物** | 标注数据集（JSON Lines格式） |

**具体工作**：
1. 收集高分范文（≥60分）10篇：公开高分范文 + 教研撰写
2. 收集中等水平（45-59分）10篇：备考社区 + 模拟写作
3. 收集低分/不合格（<45分）10篇：教研构造（含典型错误）
4. 三位教研独立评分取均值作为 Ground Truth
5. 标注三维度分项评分（实践性/20、逻辑语言/15、反模板化判定）
6. 标注关键问题位置（空泛段落、逻辑断裂点、模板化表述位置）
7. 输出为 `essay_test_set.jsonl`，每行一篇论文+标注

**质量标准**：
- 三位教研评分一致性（两两偏差≤±8分）
- 三维度分项评分完整无缺失
- 关键问题标注至少3处/篇

---

### POC-02：设计论文批改Prompt

| 属性 | 内容 |
|------|------|
| **负责人** | AI工程师 |
| **工时** | 2天 |
| **依赖** | 可与POC-01并行 |
| **交付物** | Prompt模板库（Markdown） |

**具体工作**：
1. 设计评分Prompt V1（三维度独立 + JSON强制输出 + 评分锚定 + 逐段引用原文）
2. 5篇试评 → 偏差分析 → 调整Prompt
3. 评分Prompt V2 → 5篇试评 → 偏差分析
4. 确定最优Prompt模板
5. 设计框架生成Prompt（题目 → 大纲结构）
6. 设计查重辅助Prompt（规则匹配候选项语义确认）

**参考技术方案**：`/workspace/论文批改PoC技术方案.md` 第三章

---

### POC-03：GPT-4o批改30篇论文

| 属性 | 内容 |
|------|------|
| **负责人** | AI工程师 |
| **工时** | 2天 |
| **依赖** | POC-01, POC-02 |
| **交付物** | 批改结果JSON Lines + 耗时记录 |

**具体工作**：
1. GPT-4o批改30篇论文（主模型）
2. Claude 3.5 Sonnet批改10篇（对照）
3. DeepSeek V3批改10篇（对照）
4. 每篇记录：总分、三维度分项、逐段批注、处理耗时
5. 输出 `grading_results.jsonl`

**成本预算**：约 ¥6-8

---

### POC-04：双盲对比 + 偏差分析

| 属性 | 内容 |
|------|------|
| **负责人** | AI工程师（主） + 教研（校准） |
| **工时** | 2天 |
| **依赖** | POC-03 |
| **交付物** | 偏差分析报告（含统计图表） |

**具体工作**：
1. AI评分 vs 教研评分偏差统计（MAE/RMSE/偏差分布）
2. 三维度分项偏差分析
3. 高分/中/低分段区分度分析
4. 模型对比分析（GPT-4o vs Claude vs DeepSeek）
5. 输出 `deviation_report.md`

**Go/No-Go判定标准**：

| 指标 | Go标准 |
|------|:------:|
| MAE | ≤15分 |
| 偏差±10分内占比 | ≥60% |
| 极端偏差(>20分)占比 | ≤10% |
| Pearson相关性 | ≥0.7 |

---

### POC-05：查重方案验证

| 属性 | 内容 |
|------|------|
| **负责人** | AI工程师 |
| **工时** | 2天 |
| **依赖** | POC-01 |
| **交付物** | 查重验证报告 |

**具体工作**：
1. 构建高项论文常见模板句式库（约100条）
2. 计算论文与句式库的N-gram重叠率
3. 计算论文与公开范文库的TF-IDF余弦相似度
4. 100篇测试（50模板+50原创）→ 召回率/误报率统计
5. LLM辅助确认（规则候选项语义验证）

**Go标准**：召回率≥90%，误报率≤10%，F1≥0.85

---

### POC-06：论文框架生成验证

| 属性 | 内容 |
|------|------|
| **负责人** | AI工程师（生成） + 教研（审核） |
| **工时** | 2天 |
| **依赖** | POC-02（Prompt就绪） |
| **交付物** | 框架质量评估报告 |

**具体工作**：
1. GPT-4o生成50个题目框架（历年真题+模拟题）
2. 教研逐题审核（合理/部分合理/不合理三档）
3. 统计认可率、结构合理性、ITTO准确性
4. 输出 `framework_report.md`

**Go标准**：教研认可率≥85%

---

### POC-07：PoC综合报告 + Go/No-Go

| 属性 | 内容 |
|------|------|
| **负责人** | AI工程师 |
| **工时** | 1天 |
| **依赖** | POC-04, 05, 06 |
| **交付物** | PoC综合报告 |

**判定矩阵**：

| 场景 | 论文批改 | 后续动作 |
|------|:--------:|----------|
| 全部达标 | 🟢 Go | 按计划推进Sprint 3论文模块 |
| 评分达标，查重/框架略低 | 🟢 Go（有条件） | 查重降级规则匹配，框架增加教研审核 |
| 评分略低（MAE 15-18） | 🟡 有条件Go | 偏差放宽至±18分，加人工校准 |
| 评分不达标（MAE>18） | 🔴 No-Go | 降级为"框架生成+素材推荐" |

---

### INF-01：React Native项目脚手架

| 属性 | 内容 |
|------|------|
| **负责人** | 前端A |
| **工时** | 2天 |
| **交付物** | GitHub仓库 + 项目骨架 |

**具体工作**：
1. `npx react-native init WushiApp --template react-native-template-typescript`
2. 配置路径别名（`@/components`, `@/pages`, `@/services`, `@/hooks`）
3. 配置 ESLint + Prettier
4. 安装基础依赖：React Navigation, Axios, AsyncStorage
5. 搭建页面路由结构（Stack + Tab Navigator）
6. 配置主题变量文件（colors, typography, spacing — 对齐原型设计变量）

---

### INF-02：后端项目初始化

| 属性 | 内容 |
|------|------|
| **负责人** | 后端A |
| **工时** | 2天 |
| **交付物** | GitHub仓库 + 后端骨架 |

**具体工作**：
1. Node.js + Express/TypeScript（或 Python FastAPI）初始化
2. MySQL连接池配置 + Redis客户端
3. 目录结构：routes / controllers / services / models / middleware / config
4. 基础中间件：CORS, 日志, 错误处理, JWT鉴权
5. 环境变量管理（.env.dev / .env.test / .env.prod）

---

### INF-03：数据库建表

| 属性 | 内容 |
|------|------|
| **负责人** | 后端B |
| **工时** | 2天 |
| **依赖** | INF-02 |
| **交付物** | DDL脚本 + 初始化数据脚本 |

**11张核心表**：

| 表名 | 说明 | 关键字段 |
|------|------|----------|
| `users` | 用户表 | id, phone, wechat_id, member_type, member_expire_at |
| `questions` | 题目表 | id, subject, knowledge_area, difficulty, type, content, answer, year |
| `question_tags` | 题目标签 | question_id, tag_type, tag_value |
| `ai_explanations` | AI解析 | id, question_id, content, model, confidence, status |
| `user_answers` | 答题记录 | id, user_id, question_id, user_answer, is_correct, duration |
| `error_book` | 错题本 | id, user_id, question_id, knowledge_area, review_count, status |
| `essay_submissions` | 论文提交 | id, user_id, topic_id, content, word_count, status |
| `essay_reviews` | 论文批改 | id, submission_id, estimated_score, practice_score, language_score, plagiarism_risk |
| `case_submissions` | 案例提交 | id, user_id, case_id, user_answer, estimated_score |
| `essay_topics` | 论文题目 | id, year, knowledge_area, title, analysis |
| `orders` | 订单表 | id, user_id, plan, amount, method, status |

---

### INF-04：CI/CD流水线

| 属性 | 内容 |
|------|------|
| **负责人** | 全栈 |
| **工时** | 2天 |
| **依赖** | INF-01, INF-02 |
| **交付物** | CI/CD配置 |

**具体工作**：
1. GitHub Actions：代码检查 → 单元测试 → 构建
2. 三环境：dev（开发）/ staging（测试）/ production（生产）
3. 数据库迁移脚本管理
4. 环境变量注入机制

---

### INF-05：大模型API接入层

| 属性 | 内容 |
|------|------|
| **负责人** | AI工程师 |
| **工时** | 3天 |
| **交付物** | API适配层 + 模型调用统一接口 |

**具体工作**：
1. 封装 OpenAI SDK（GPT-4o / GPT-4o-mini）
2. 封装 DeepSeek SDK（DeepSeek V3）
3. 统一接口：`chat(model, prompt, options) → response`
4. 模型路由：解析 → DeepSeek V3 / 案例 → GPT-4o-mini / 论文 → GPT-4o
5. 成本追踪：每次调用记录 model + tokens + cost
6. 超时 + 重试 + 降级策略

---

### INF-06：基础组件库

| 属性 | 内容 |
|------|------|
| **负责人** | 前端B（主） + 设计师（协作） |
| **工时** | 3天 |
| **依赖** | INF-01 |
| **交付物** | 组件库 + Storybook文档 |

**首批组件清单**：

| 组件 | 变体 | 说明 |
|------|------|------|
| `Button` | primary / outline / ghost / sm / block | 对齐原型 `.btn` 系统 |
| `Card` | default / with-border / shadow | 对齐原型 `.card` |
| `Badge` | vip / trial / ai / default | 徽章系统 |
| `Tag` | default / hit / partial / miss | 标签系统 |
| `ProgressBar` | default / green / blue / warn | 进度条 |
| `StatusBar` | success / warning / error | 状态反馈条 |
| `OptionItem` | default / selected / correct / wrong | 选项组件 |
| `TabBar` | 3-tab / with-badge | 底部导航 |

---

## 三、W1-W2 排期甘特图

```
          D1  D2  D3  D4  D5  │  D6  D7  D8  D9  D10
POC-01    ████████████          │
POC-02         ████████         │
POC-03              ████████    │
POC-04                   ████████│
POC-05         ████████         │
POC-06              ████████    │
POC-07                         │              ████
INF-01    ████████              │
INF-02    ████████              │
INF-03              ████████    │
INF-04                   ████████│
INF-05    ████████████          │
INF-06    ████████████          │
          ───────────────────────┼────────────────────────
          W1                     │  W2
```

**关键节点**：
- D5（W1末）：PoC数据准备完成 + 基础设施骨架就绪
- D10（W2末）：PoC综合报告 + Go/No-Go判定 + CI/CD就绪

---

## 四、Sprint 0 验收标准

| 验收项 | 标准 | 负责人确认 |
|--------|------|:----------:|
| PoC报告产出 | Go/No-Go判定明确，有数据支撑 | 产品负责人 |
| 前端项目骨架 | `npm start` 可运行，路由可跳转 | 技术负责人 |
| 后端项目骨架 | API健康检查返回200，数据库可连接 | 技术负责人 |
| 数据库表结构 | 11张表DDL可执行，字段对齐PRD | 后端负责人 |
| CI/CD流水线 | 代码push自动触发检查+构建 | 技术负责人 |
| 大模型接入层 | 三个模型均可调通，成本可追踪 | AI工程师 |
| 基础组件库 | 8个组件可渲染，Storybook可预览 | 设计师 |

---

## 五、风险与阻塞

| 风险 | 概率 | 影响 | 缓解 |
|------|:----:|------|------|
| 教研未到位 | 中 | POC-01/04/06无法启动 | AI工程师先准备技术侧，产品负责人临时审核 |
| GPT-4o API限流 | 低 | POC-03延迟 | 预备Claude 3.5作为替代 |
| 30篇论文收集困难 | 中 | POC-01延期 | 先用公开范文+AI生成模拟低分论文 |

---

*事项清单基于研发任务拆解表 V1.0 生成。每个事项需在对应工具（TAPD/CNB/GitHub Issues）中创建并分配。*
