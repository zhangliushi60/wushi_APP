# PRD：软考AI私教产品 — MVP（软件设计师方向）

> **文档版本**：V1.1（已更新千人千面AI备考架构）  
> **撰写日期**：2026年7月4日  
> **修订日期**：2026年7月9日  
> **阶段**：阶段二 — PRD撰写  
> **产品名称**：无师APP（软考AI私教）  
> **MVP范围**：软件设计师（中级）单科 + AI深度解析 + 智能推荐刷题 + **千人千面AI备考计划**  
> **预期上线**：MVP 0.5（8周）→ MVP 1.0（16周）  
> **状态**：待评审

---

## 目录

1. [背景与目标](#一背景与目标)
2. [用户故事](#二用户故事)
3. [功能清单](#三功能清单)
4. [流程说明](#四流程说明)
5. [交互说明](#五交互说明)
6. [数据指标与埋点](#六数据指标与埋点)
7. [验收标准](#七验收标准)
8. [边界场景与异常处理](#八边界场景与异常处理)
9. [权限规则与数据口径](#九权限规则与数据口径)

---

## 一、背景与目标

### 1.1 背景

软考（计算机技术与软件专业技术资格考试）是IT从业者职称评定、积分落户、职业晋升的核心凭证。2024年全年报考107.22万人次，2026年报考总量突破342万人次，86.7%为在职技术人员。

**核心痛点**：
- **通过率极低**：中级通过率仅15%-25%，高级10%-15%（论文淘汰率60%）
- **AI渗透率极低**：希赛、51CTO等老牌工具仍依赖人工静态解析（3-5层拆解），无AI深度解析能力
- **备考时间碎片化**：在职人员无法系统化学习，"刷了无数题分数上不去"
- **解析质量差**：客观题仅标注答案无解析，案例题答题套路固化、更新慢
- **考纲更新频繁**：2026年启用新大纲，新增云原生、信创等考点，旧题库大面积失效

### 1.2 产品目标

| 目标层次 | 描述 | 衡量指标 |
|----------|------|----------|
| **用户价值** | 让软考备考者获得"AI私教"级别的深度解析和精准训练 | AI解析满意度≥85% |
| **商业目标** | 验证"AI深度解析"的付费意愿，建立Freemium转化漏斗 | 付费转化率≥3% |
| **数据目标** | 积累用户答题数据，为自适应算法迭代奠定基础 | 日均答题行为≥5000次 |

### 1.3 MVP范围定义

| 功能模块 | 优先级 | MVP 0.5（0-8周） | MVP 1.0（8-16周） |
|----------|:------:|:----------------:|:-----------------:|
| 千人千面AI备考计划 | P0 | ✅ 备考偏好采集+AI生成每日计划+任务打卡 | ✅ +反馈自适应调整 |
| AI深度解析 | P0 | ✅ 追问式解析+错误归因 | ✅ +多解法对比 |
| 基础题库 | P0 | ✅ 软件设计师近3年真题 | ✅ +章节练习扩充 |
| 错题本 | P0 | ✅ 自动归集+考点标注 | ✅ +定期回顾提醒 |
| 用户诊断 | P0 | ✅ 初始水平测试 | ✅ +知识点掌握度评估 |
| 智能推荐刷题 | P0 | — | ✅ 基于错题关联推荐+难度梯度 |
| 每日一练 | P1 | ✅ 每日推送10题 | ✅ +个性化推送 |

---

## 二、用户故事

### 2.1 核心用户画像

| 用户群 | 占比 | 特征 | 核心诉求 |
|--------|:----:|------|----------|
| 在职IT从业者 | 60% | 25-35岁，前端/后端/运维/测试，考软件设计师评中级职称 | 省时间、高效率、一次通过 |
| 转行/跨专业人员 | 20% | 非科班转IT，考系统集成项目管理工程师 | 零基础友好、系统化路径 |
| 在校计算机学生 | 15% | 大三/大四，考软件设计师为求职加分 | 系统备考、价格敏感 |
| 高级备考者 | 5% | 5年以上经验，考高项为晋升/落户 | 论文辅导、案例分析 |

### 2.2 用户故事

**US-01：在职开发者碎片化刷题**
> 作为一名在职后端开发者，我希望在通勤和午休时间用手机刷软件设计师真题，并获得AI深度解析告诉我为什么错、错在哪里，这样我才能在有限时间里高效备考。

**US-02：AI追问式解析**
> 作为一名备考者，当我做错一道题时，我不只想看到正确答案，还希望AI能通过追问引导我自己发现错误原因，就像一个真实的老师在旁边指导我。

**US-03：错题智能归集与回顾**
> 作为一名备考者，我希望做错的题能自动按知识点归集，并在适当时间提醒我复习，这样我不会反复在同一个知识点上犯错。

**US-04：初始水平诊断**
> 作为一名新注册用户，我希望系统能快速评估我当前的知识水平，告诉我哪些章节是薄弱点，这样我可以有针对性地分配备考时间。

**US-05：智能推荐刷题**（MVP 1.0）
> 作为一名有了一定刷题数据的用户，我希望系统能根据我的薄弱知识点推荐相关题目，而不是让我盲目刷题，这样我的备考效率能大幅提升。

**US-06：免费用户价值感知**
> 作为一名免费用户，我希望能免费刷真题和看基础答案，当我看到AI深度解析的预览效果后，我会愿意付费解锁完整的AI解析功能。

**US-07：千人千面AI备考计划**
> 作为一名在职备考者，我的可用时间极为碎片化。我希望系统在我首次使用时采集我的考试类型、每日可用时间和薄弱知识领域，然后AI为我生成一份高度个性化的每日备考计划——包含今日要学的知识点、要做的练习题、要复习的错题，以及每一项的时间分配建议。这样我每天打开APP就知道该做什么，而不是在题海里漫无目的地刷题。

**US-08：计划自适应调整**
> 作为一名跟随AI计划学习的备考者，完成每日任务后我会标记难度反馈（太简单/刚好/太难）。我希望AI能在下次生成计划时据此动态调整——如果我觉得某章节太简单就少安排、太难就多安排基础巩固，让计划越来越贴合我的真实水平。

---

## 三、功能清单

### 3.1 功能架构

```
无师APP（软考AI私教）
├── 千人千面AI备考计划模块（新增）
│   ├── 备考偏好采集（首次启动3步引导）
│   ├── AI每日计划生成（学习/练习/复习任务+时间分配）
│   ├── 任务打卡（完成标记+实际耗时记录）
│   └── 难度反馈与自适应调整（太难/刚好/太简单→动态优化）
├── 题库模块
│   ├── 真题库（软件设计师近3年）
│   ├── 章节练习（按考纲知识点分类）
│   ├── 每日一练（每日10题推送）
│   └── 模拟考试（限时套卷）
├── AI解析模块
│   ├── 基础解析（免费：答案+要点提示）
│   ├── AI深度解析（付费：追问式+错误归因+多解法）
│   └── 解析反馈（用户纠错+点赞/踩）
├── 刷题模块
│   ├── 顺序练习
│   ├── 随机练习
│   ├── 智能推荐（MVP 1.0：基于错题关联+难度梯度）
│   └── 收藏标记
├── 错题本模块
│   ├── 自动归集（按知识点分类）
│   ├── 考点标注
│   └── 定期回顾提醒
├── 诊断模块
│   ├── 初始水平测试（新用户引导）
│   └── 知识点掌握度雷达图
└── 用户中心
    ├── 注册/登录
    ├── 会员购买
    ├── 学习统计
    └── 设置
```

### 3.2 功能需求清单（EARS原则）

#### 3.2.0 千人千面AI备考计划（新增核心模块）

| 编号 | 需求描述 | 类型 | 优先级 |
|------|----------|:----:|:------:|
| SP-01 | When a new user logs in for the first time, the system shall guide them through a 3-step onboarding flow: (1) select exam type (2) set daily available study time (3) mark weak knowledge areas. | Event-driven | P0 |
| SP-02 | After the user completes onboarding, the system shall invoke the AI to generate a personalized daily study plan including: today's learning focus, study tasks (with type: STUDY/PRACTICE/REVIEW), estimated time per task, and overall overview. The plan shall be displayed on the home page. | Event-driven | P0 |
| SP-03 | When the user's daily available time or weak areas change, the system shall adapt the study plan accordingly. The AI shall consider: user preferences, historical answer accuracy, error book distribution, and recent task feedback. | Ubiquitous | P0 |
| SP-04 | Each study task shall include: title, description, knowledge area, estimated minutes, and question count (for practice tasks). Users can mark tasks as completed and record actual time spent. | Ubiquitous | P0 |
| SP-05 | When the user completes a task, the system shall provide a feedback mechanism where the user can mark difficulty as TOO_EASY / TOO_HARD / JUST_RIGHT. The AI shall use this feedback to dynamically adjust subsequent plans. | Event-driven | P0 |
| SP-06 | While the AI plan is being generated (may take 5-10 seconds), the system shall display a generating animation with educational tips. If AI generation fails, the system shall fall back to a template-based plan. | State-driven | P0 |
| SP-07 | The home page shall dynamically display today's study plan as the primary content area, including: AI-generated overview, task progress bar, task list with completion toggles, and focus tips. | Ubiquitous | P0 |
| SP-08 | If the user has not completed onboarding, the system shall show an empty state on the home page with a "Start Your AI Journey" call-to-action. | Unwanted | P0 |
| SP-09 | The system shall cache the latest study plan locally and sync with the server when online, ensuring the plan is always accessible even without network. | Ubiquitous | P1 |

#### 3.2.1 题库模块

| 编号 | 需求描述 | 类型 | 优先级 |
|------|----------|:----:|:------:|
| Q-01 | The system shall provide a question bank containing software designer exam questions from the past 3 years, covering all exam syllabus chapters. | Ubiquitous | P0 |
| Q-02 | When the user selects a chapter for practice, the system shall display questions filtered by that chapter's knowledge points in sequential order. | Event-driven | P0 |
| Q-03 | When the user selects "daily practice", the system shall generate 10 questions across mixed chapters and push them to the user daily. | Event-driven | P1 |
| Q-04 | If the question bank does not contain enough questions for a specific knowledge point, the system shall display a "content being updated" notice and recommend related chapters. | Unwanted | P0 |
| Q-05 | While the user is in "mock exam" mode, the system shall enforce a time limit matching the real exam (150 minutes for AM, 90 minutes for PM) and disable hint functions. | State-driven | P1 |
| Q-06 | The system shall tag each question with: knowledge point, difficulty level (1-5), question type (single choice / multiple choice / fill-in / case analysis), and exam year. | Ubiquitous | P0 |

#### 3.2.2 AI深度解析模块

| 编号 | 需求描述 | 类型 | 优先级 |
|------|----------|:----:|:------:|
| A-01 | The system shall provide two tiers of answer explanations: basic explanation (free) and AI deep explanation (paid). | Ubiquitous | P0 |
| A-02 | When the user submits an answer, the system shall display the correct answer and a basic explanation (answer + key point hints) within 1 second. | Event-driven | P0 |
| A-03 | When a paid user requests "AI deep explanation", the system shall generate a detailed explanation including: step-by-step reasoning, error attribution analysis, and related knowledge point links within 5 seconds. | Event-driven | P0 |
| A-04 | When the user clicks "ask follow-up" in the AI explanation, the system shall enter an interactive Q&A mode where the AI guides the user to discover the error through leading questions. | Event-driven | P0 |
| A-05 | If the AI explanation generation fails or times out ( exceeding 15 seconds), the system shall display a fallback basic explanation and offer a "retry" button. | Unwanted | P0 |
| A-06 | If the AI-generated explanation is flagged as low-confidence (below threshold), the system shall mark it with "AI generated, pending review" and submit it to the editorial team for verification. | Unwanted | P0 |
| A-07 | Where the user identifies an error in the AI explanation, the system shall provide a "report error" button that submits the question ID, explanation content, and user's description to the editorial team. | Optional | P0 |
| A-08 | While the AI explanation is being generated, the system shall display a loading animation with educational tips (e.g., "Did you know: this knowledge point appears in 80% of past exams"). | State-driven | P1 |

#### 3.2.3 智能推荐刷题模块（MVP 1.0）

| 编号 | 需求描述 | 类型 | 优先级 |
|------|----------|:----:|:------:|
| R-01 | When the user has completed at least 50 questions, the system shall generate personalized recommendations based on: error patterns, weak knowledge points, and difficulty progression. | Event-driven | P0 |
| R-02 | The system shall adjust question difficulty dynamically: if the user's last 5 questions were all correct, increase difficulty by 1 level; if 3+ were wrong, decrease by 1 level. | Ubiquitous | P0 |
| R-03 | When recommending questions, the system shall prioritize knowledge points where the user's accuracy rate is below 60%, while mixing in review questions from previously mastered areas at a 7:3 ratio. | Event-driven | P0 |
| R-04 | If the recommendation algorithm has insufficient data (fewer than 50 answered questions), the system shall fall back to chapter-based sequential recommendations and display "AI is learning your patterns". | Unwanted | P0 |

#### 3.2.4 错题本模块

| 编号 | 需求描述 | 类型 | 优先级 |
|------|----------|:----:|:------:|
| E-01 | When the user answers a question incorrectly, the system shall automatically add it to the error book with: question content, user's answer, correct answer, knowledge point tag, and timestamp. | Event-driven | P0 |
| E-02 | The system shall group error book entries by knowledge point and display a summary view showing: total errors per chapter, error rate, and last review date. | Ubiquitous | P0 |
| E-03 | When an error book entry has not been reviewed for 3 days, the system shall include it in the next "review reminder" push notification. | Event-driven | P1 |
| E-04 | When the user answers an error book question correctly during review, the system shall mark it as "mastered" and remove it from the active review queue after 2 consecutive correct answers. | Event-driven | P0 |
| E-05 | If the user answers a reviewed error book question incorrectly again, the system shall reset its review interval and increase its priority in the next recommendation cycle. | Unwanted | P0 |

#### 3.2.5 用户诊断模块

| 编号 | 需求描述 | 类型 | 优先级 |
|------|----------|:----:|:------:|
| D-01 | When a new user completes registration, the system shall prompt them to take an initial assessment test consisting of 20 questions across key knowledge points. | Event-driven | P0 |
| D-02 | After the user completes the initial assessment, the system shall generate a knowledge mastery radar chart showing: per-chapter accuracy rate, estimated mastery level (weak/average/strong), and recommended study focus. | Event-driven | P0 |
| D-03 | While the user has answered fewer than 20 questions total, the system shall display "collecting data" on the knowledge mastery chart instead of incomplete results. | State-driven | P0 |
| D-04 | The system shall update the knowledge mastery radar chart every time the user answers 10 additional questions, reflecting the latest accuracy data. | Ubiquitous | P1 |

#### 3.2.6 会员与付费模块

| 编号 | 需求描述 | 类型 | 优先级 |
|------|----------|:----:|:------:|
| M-01 | The system shall provide a free tier with: basic question bank access, basic explanations (answer + hints), error book (basic), and daily practice. | Ubiquitous | P0 |
| M-02 | The system shall provide an AI Member tier at ¥39/month with: AI deep explanation, smart recommendations, diagnostic reports, and smart error review. | Ubiquitous | P0 |
| M-03 | When a free user attempts to access AI deep explanation, the system shall display a preview snippet (first 2 lines) and a membership upgrade prompt with pricing. | Event-driven | P0 |
| M-04 | When a new user registers, the system shall grant a 3-day AI Member trial with full access, and notify the user 24 hours before expiration. | Event-driven | P1 |
| M-05 | If a payment transaction fails, the system shall display the error reason, retry option, and alternative payment methods (WeChat Pay / Alipay). | Unwanted | P0 |

---

## 四、流程说明

### 4.1 新用户核心路径（含千人千面引导）

```
注册/登录
    │
    ├─ 首次启动：3步备考引导（新增）
    │     ├─ Step 1：选择考试类型（软件设计师/系统集成项目管理工程师等）
    │     ├─ Step 2：设置每日可用备考时间（15/30/60/90/120分钟）
    │     └─ Step 3：标记薄弱知识领域（多选，如数据结构/操作系统/网络等）
    │           │
    │           └─ AI生成首个个性化备考计划
    │                 ├─ 今日学习主线概述
    │                 ├─ 学习任务列表（含时间分配）
    │                 └─ 今日重点提示
    │
    ├─ 初始水平测试（20题诊断）
    │     └─ 生成知识点掌握度雷达图
    │
    ├─ 首页（千人千面动态展示）
    │     ├─ 今日AI备考计划卡片（核心区）
    │     │     ├─ AI概述：今日学习主线
    │     │     ├─ 任务进度：已完成X/总共Y项
    │     │     └─ 任务列表：学习📖/练习📝/复习🔄 + 打卡按钮 + 难度反馈
    │     ├─ 每日一练（10题）
    │     ├─ 学习统计概览
    │     └─ 科目入口卡片
    │
    ├─ 刷题流程
    │     ├─ 选题（章节/随机/推荐）
    │     ├─ 答题
    │     ├─ 提交答案 → 显示正确/错误
    │     ├─ 查看解析
    │     │     ├─ 免费用户：基础解析（答案+要点提示）
    │     │     └─ 付费用户：AI深度解析（追问+归因+多解法）
    │     ├─ 错题自动归入错题本
    │     └─ 下一题 / 返回
    │
    └─ 3天AI会员试用到期
          ├─ 转化付费（¥39/月）
          └─ 降级为免费用户
```

### 4.2 AI备考计划生成与自适应流程（新增）

```
用户完成首次3步引导（或每日触发）
    │
    ├─ AI收集学员画像
    │     ├─ 基本信息：考试类型、目标日期、每日可用时间
    │     ├─ 答题数据：总答题数、正确率、各领域正确率
    │     ├─ 错题分布：错题集中的Top3薄弱领域
    │     ├─ 近期反馈：最近3天任务难度反馈（太简单/太难/刚好）
    │     └─ 历史计划：最近7天计划的完成情况
    │
    ├─ AI Prompt 策略（自适应调整核心）
    │     ├─ 新人策略（答题<50）：以学习新知识为主（60%），练习为辅（30%），少量复习（10%）
    │     ├─ 巩固策略（正确率<60%）：增加基础巩固学习任务，降低难度
    │     ├─ 进阶策略（正确率60%-80%）：均衡学习与刷题，侧重薄弱领域
    │     ├─ 冲刺策略（正确率>80%）：以刷题和复习为主，增加难度
    │     └─ 反馈自适应：
    │           ├─ 用户反馈"太简单" → 下次减少该领域学习任务，增加挑战题
    │           ├─ 用户反馈"太难" → 下次增加基础巩固，降低该领域难度
    │           └─ 用户反馈"刚好" → 保持当前难度和分配比例
    │
    ├─ AI生成计划（调用大模型API）
    │     ├─ 输入：学员画像JSON + 自适应策略
    │     ├─ Prompt模板：plan.prompt.ts
    │     ├─ 输出：结构化JSON
    │     │     ├─ overview（今日学习主线概述）
    │     │     ├─ focusTip（今日重点提示）
    │     │     └─ tasks[]（学习任务列表，每项含类型/标题/描述/知识领域/预计时间/题量）
    │     │
    │     └─ AI不可用时降级为模板计划
    │
    └─ 任务打卡 → 收集反馈 → 下次计划自动优化（闭环）
```

### 4.3 AI深度解析生成流程

```
用户提交答案
    │
    ├─ 判断正误 → 显示结果
    │
    ├─ 用户点击"AI深度解析"
    │     │
    │     ├─ 检查缓存
    │     │     ├─ 命中 → 直接返回预生成解析（0成本）
    │     │     └─ 未命中 → 调用大模型API实时生成
    │     │
    │     ├─ API调用
    │     │     ├─ 输入：题目内容 + 正确答案 + 用户答案 + 知识点标签
    │     │     ├─ Prompt模板：解析框架（步骤拆解→错误归因→关联考点→拓展提示）
    │     │     └─ 输出：结构化解析文本
    │     │
    │     ├─ 质量检查
    │     │     ├─ 可信度评分 ≥ 阈值 → 直接展示
    │     │     └─ 可信度评分 < 阈值 → 标记"AI生成，待审核" + 展示 + 转人工
    │     │
    │     └─ 展示解析
    │           ├─ 步骤拆解
    │           ├─ 错误归因（概念不清/粗心/思路偏差）
    │           ├─ 关联考点链接
    │           └─ "追问"按钮 → 进入交互式Q&A
    │
    └─ 用户反馈
          ├─ 点赞 → 标记为高质量解析
          ├─ 踩 → 弹出纠错反馈框
          └─ 纠错提交 → 转教研团队审核
```

### 4.4 智能推荐流程（MVP 1.0）

```
用户进入"智能推荐"入口
    │
    ├─ 检查答题数据量
    │     ├─ < 50题 → 提示"AI正在学习"，降级为章节推荐
    │     └─ ≥ 50题 → 启动推荐算法
    │
    ├─ 推荐算法（规则+AI混合）
    │     ├─ Step 1: 识别薄弱知识点（正确率<60%的章节）
    │     ├─ Step 2: 从薄弱知识点题库中选取题目（70%）
    │     ├─ Step 3: 从已掌握知识点中选取复习题（30%）
    │     ├─ Step 4: 难度调节（连续5题正确→升1级，3题错误→降1级）
    │     └─ Step 5: 去重（排除近7天已做过的题目）
    │
    └─ 生成推荐题组（10题/组）
          └─ 用户答题 → 更新推荐策略 → 循环
```

---

## 五、交互说明

### 5.1 页面清单

| 页面 | 说明 | MVP版本 |
|------|------|:-------:|
| 启动页/Logo | 品牌展示 + 引导状态检测 | 0.5 |
| 注册/登录页 | 手机号+验证码 / 微信登录 | 0.5 |
| 备考引导页（新增） | 3步采集：考试类型→可用时间→薄弱领域 | 0.5 |
| 首页（重构） | AI备考计划卡片 + 学习统计概览 + 科目入口 | 0.5 |
| 章节列表页 | 软件设计师各章节列表 + 进度 | 0.5 |
| 刷题页 | 核心答题界面 | 0.5 |
| 解析页 | 基础解析 / AI深度解析 | 0.5 |
| AI追问对话页 | 交互式Q&A | 0.5 |
| 错题本页 | 按知识点分组 + 复习入口 | 0.5 |
| 知识点雷达图页 | 掌握度可视化 | 0.5 |
| 每日一练页 | 每日10题 + 打卡 | 0.5 |
| 模拟考试页 | 限时套卷 + 评分 | 1.0 |
| 智能推荐页 | AI推荐题组 | 1.0 |
| 会员购买页 | 定价 + 权益对比 + 支付 | 0.5 |
| 个人中心 | 资料 + 学习统计 + 设置 | 0.5 |

### 5.2 核心交互 — 备考引导页（新增）

**页面目的**：首次登录用户完成3步备考信息采集，为AI生成个性化计划提供数据基础。

**3步流程**：
- **Step 1 — 选择考试类型**：
  - 卡片列表形式展示可选考试（软件设计师/系统集成项目管理工程师/信息系统项目管理师等）
  - 每张卡片含考试名称 + 图标 + 简要说明
  - 选中后自动进入下一步
- **Step 2 — 设置每日可用时间**：
  - 分段选项：15分钟 / 30分钟 / 60分钟 / 90分钟 / 120分钟
  - 配合时间分配示意图："你每天大约有 X 分钟用于备考"
  - 提供"自定义"输入
- **Step 3 — 标记薄弱领域**：
  - 多选标签列表（如数据结构、操作系统、计算机网络、软件工程等）
  - 支持搜索/筛选
  - 提供"暂不清楚，让AI帮我诊断"跳过选项

**底部导航**：进度点（3个） + 上一步/下一步按钮

### 5.3 核心交互 — 首页AI备考计划卡片（新增）

**布局**（首页顶部核心区）：
- AI概述条："根据你的备考进度，今日重点攻克XX领域" + 重新生成按钮
- 进度环：已完成 X/Y 项任务
- 任务列表（纵向排列）：
  - 每条任务卡片含：类型图标（📖学习/📝练习/🔄复习）+ 标题 + 知识领域 + 预计耗时
  - 未完成状态：打卡按钮 + 预计题数
  - 已完成状态：绿色✓ + 完成时间
  - 打卡后弹出难度反馈浮层：👍太简单 / 😊刚好 / 😰太难

**空状态**（未完成引导）：
- 插图 + "开始你的AI备考之旅" + "设置备考偏好"按钮

### 5.4 核心交互 — 刷题页

**布局**：
- 顶部：题号（如"第3/10题"）+ 收藏按钮 + 计时器
- 中部：题干内容（支持代码块、表格、图片展示）
- 选项区：A/B/C/D 选项卡片（支持单选/多选）
- 底部：提交按钮 + 上一题/下一题

**答题交互**：
- 选择选项后，选项高亮，但不立即判分
- 点击"提交"后：正确→绿色高亮+✓；错误→红色高亮+正确选项绿色高亮
- 提交后底部出现"查看解析"按钮

**解析展示**：
- 免费用户：显示答案 + 2行要点提示 + "解锁AI深度解析"横幅（点击跳转会员页）
- 付费用户：显示完整AI深度解析（步骤拆解→错误归因→关联考点）+ "追问AI"按钮

### 5.3 核心交互 — AI追问对话页

**交互形式**：类ChatGPT对话界面
- 用户点击"追问AI"后进入对话页
- AI首条消息："我看到你在XX知识点上出错了。让我来引导你思考——你认为这道题的关键考察点是什么？"
- 用户输入回答
- AI根据回答继续引导/纠正/确认
- 对话最多5轮，结束后显示"知识点总结卡片"

### 5.4 核心交互 — 会员转化

**触发时机**：
1. 免费用户点击"AI深度解析" → 显示预览（前2行）+ 升级提示
2. 新用户注册后 → 自动赠送3天AI会员试用
3. 试用到期前24小时 → 推送通知"您的AI会员试用将在24小时后到期"
4. 错题本中错题积累>20道 → 推送"解锁AI智能推荐，精准攻克薄弱点"

**会员购买页**：
- 顶部：权益对比表（免费 vs AI会员）
- 中部：¥39/月 定价 + "首月立减10元"促销
- 底部：微信支付 / 支付宝 按钮

---

## 六、数据指标与埋点

### 6.1 北极星指标

**周活跃学习天数（WAU Learning Days）**：每周至少有1次"有效学习行为"（完成至少1道题）的用户天数总和。

### 6.2 MVP阶段核心指标

| 指标 | 定义 | MVP 0.5目标 | MVP 1.0目标 |
|------|------|:-----------:|:-----------:|
| 注册用户 | 累计注册数 | 5,000+ | 20,000+ |
| DAU/MAU | 日活/月活比率 | ≥20% | ≥25% |
| 次日留存 | 新用户次日回访率 | ≥30% | ≥35% |
| AI解析满意度 | 用户对AI解析点赞率 | ≥85% | ≥85% |
| 付费转化率 | 免费→AI会员 | — | ≥3% |
| 周活跃学习天数 | 每周有效学习天数 | ≥3天/周 | ≥3天/周 |
| 日均答题量 | 全平台日均答题次数 | ≥2,000 | ≥5,000 |

### 6.3 埋点清单

| 事件名 | 触发时机 | 关键参数 |
|--------|----------|----------|
| `app_launch` | APP启动 | user_id, timestamp, source |
| `register_success` | 注册完成 | user_id, method(phone/wechat) |
| `onboarding_start` | 开始备考引导 | user_id |
| `onboarding_complete` | 完成备考引导 | user_id, exam_type, available_minutes, weak_areas |
| `plan_generate` | AI生成备考计划 | user_id, plan_id, generation_time, source(onboarding/daily/regenerate) |
| `plan_view` | 查看今日计划 | user_id, plan_id |
| `task_complete` | 完成学习任务 | user_id, task_id, type(STUDY/PRACTICE/REVIEW), actual_minutes |
| `task_feedback` | 任务难度反馈 | user_id, task_id, feedback(TOO_EASY/TOO_HARD/JUST_RIGHT) |
| `diagnosis_start` | 开始初始诊断 | user_id |
| `diagnosis_complete` | 完成初始诊断 | user_id, score, duration |
| `question_start` | 开始答题 | user_id, question_id, chapter, source(daily/practice/recommend) |
| `question_submit` | 提交答案 | user_id, question_id, is_correct, duration |
| `explanation_view` | 查看解析 | user_id, question_id, type(basic/ai_deep) |
| `ai_explanation_request` | 请求AI深度解析 | user_id, question_id, cache_hit(true/false) |
| `ai_followup_click` | 点击AI追问 | user_id, question_id |
| `ai_followup_message` | 追问对话消息 | user_id, question_id, turn_count |
| `explanation_feedback` | 解析反馈 | user_id, question_id, action(like/dislike/report) |
| `error_book_view` | 查看错题本 | user_id, chapter_filter |
| `error_review_complete` | 错题复习完成 | user_id, question_id, is_correct |
| `membership_view` | 查看会员页 | user_id, trigger(free_limit/trial_expiring/recommend) |
| `membership_purchase` | 购买会员 | user_id, plan(monthly), amount, method |
| `membership_trial_start` | 试用开始 | user_id |
| `membership_trial_expire` | 试用到期 | user_id, converted(true/false) |

---

## 七、验收标准

### 7.1 功能验收标准

| 功能模块 | 验收标准 | 验证方法 |
|----------|----------|----------|
| 千人千面AI备考计划 | 引导完成率≥90%，AI计划生成成功率≥98%（含降级），任务打卡流畅，反馈数据正确入库 | 端到端流程测试 + 20人体验测试 |
| 题库 | 软件设计师近3年真题覆盖率≥90%，每题标注完整（知识点+难度+题型+年份） | 题库数据抽检 |
| AI深度解析 | 解析准确率≥95%，生成时间≤5秒，用户满意度≥85% | 100道真题教研审核 + 20人体验测试 |
| 基础解析 | 答案+要点提示在1秒内展示 | 性能测试 |
| AI追问 | 支持5轮以内多轮对话，回答相关性≥90% | 体验测试 |
| 错题本 | 错题自动归集率100%，知识点标注准确率≥95% | 功能测试 |
| 用户诊断 | 20题诊断测试完成后生成雷达图，诊断准确率≥80%（用户自评） | 体验测试 |
| 智能推荐（1.0） | 推荐题目与薄弱知识点匹配率≥80%，去重率100% | 算法测试 |
| 会员系统 | 支付流程正常，会员权益即时生效，试用到期自动降级 | 支付全链路测试 |

### 7.2 性能验收标准

| 指标 | 标准 |
|------|------|
| APP启动时间 | ≤2秒（冷启动） |
| 页面加载时间 | ≤1秒（常规页面） |
| AI解析生成时间 | ≤5秒（缓存命中≤0.5秒） |
| API可用性 | ≥99.5% |
| 并发支持 | MVP 0.5支持500并发，MVP 1.0支持2000并发 |

### 7.3 内容质量验收标准

| 指标 | 标准 |
|------|------|
| 题目准确性 | 所有真题答案100%准确（教研审核） |
| AI解析准确率 | ≥95%（高频考点预审核入库） |
| AI解析用户纠错率 | ≤5%（上线后监控） |
| 知识点标注覆盖率 | 100% |

---

## 八、边界场景与异常处理

### 8.1 边界场景

| 场景 | 处理方式 |
|------|----------|
| 用户在答题过程中退出APP | 自动保存答题进度，下次进入时提示"继续上次答题" |
| 用户在AI解析生成过程中退出 | 后台继续生成，结果缓存，下次进入直接展示 |
| 用户在模拟考试中网络断开 | 本地缓存答案，网络恢复后自动同步 |
| 题库中某章节题目不足 | 显示"内容更新中"，推荐相近章节 |
| 用户完成所有真题 | 显示"您已完成所有真题"，推荐错题复习和模拟考试 |
| AI追问超过5轮 | 提示"本次追问已达上限，如需更多帮助请查看完整解析或加入学习群" |

### 8.2 异常处理

| 异常 | EARS描述 | 处理方式 |
|------|----------|----------|
| AI解析API超时 | If the AI explanation API does not respond within 15 seconds, the system shall display the basic explanation and a "retry AI" button. | 降级为基础解析 + 重试按钮 |
| AI解析API错误 | If the AI explanation API returns an error, the system shall log the error, display a friendly message, and fall back to the basic explanation. | 降级 + 错误日志 |
| 支付失败 | If a payment transaction fails, the system shall display the error reason, retry option, and alternative payment methods. | 错误提示 + 重试 + 换支付方式 |
| 用户未登录访问付费功能 | While the user is not logged in, the system shall redirect to the login page and return to the requested page after successful login. | 跳转登录 + 回跳 |
| 题库数据加载失败 | If the question bank data fails to load, the system shall display a retry button and cache the last successfully loaded data. | 缓存降级 + 重试 |
| AI生成内容低可信度 | If the AI-generated explanation confidence score is below threshold, the system shall mark it as "pending review" and submit to the editorial team. | 标记待审核 + 转人工 |

---

## 九、权限规则与数据口径

### 9.1 用户权限矩阵

| 功能 | 未注册 | 免费用户 | AI会员（试用/付费） |
|------|:------:|:--------:|:-------------------:|
| 注册/登录 | ✅ | ✅ | ✅ |
| 备考偏好引导 | ❌ | ✅ | ✅ |
| AI备考计划生成 | ❌ | ✅ | ✅ |
| 任务打卡与反馈 | ❌ | ✅ | ✅ |
| 初始水平测试 | ❌ | ✅ | ✅ |
| 真题刷题 | ❌ | ✅（每日限50题） | ✅ 不限 |
| 基础解析 | ❌ | ✅ | ✅ |
| AI深度解析 | ❌ | ❌（预览2行） | ✅ |
| AI追问对话 | ❌ | ❌ | ✅ |
| 错题本 | ❌ | ✅（基础） | ✅ +智能回顾 |
| 知识点雷达图 | ❌ | ✅（基础） | ✅ 详细版 |
| 智能推荐 | ❌ | ❌ | ✅ |
| 模拟考试 | ❌ | 每月1次 | ✅ 不限 |
| 每日一练 | ❌ | ✅ | ✅ |

### 9.2 数据口径

| 数据项 | 口径定义 |
|--------|----------|
| 注册用户 | 完成手机号或微信注册的唯一用户 |
| DAU | 当日至少完成1次有效学习行为（答题或查看解析）的用户 |
| MAU | 当月至少有1天为DAU的用户 |
| 有效学习行为 | 完成至少1道题的答题提交 |
| AI解析满意度 | 点赞数 / (点赞数 + 踩数) |
| 付费转化率 | AI会员付费用户数 / 注册用户数 |
| 次日留存 | 注册后第2天有有效学习行为的用户 / 当日新注册用户 |
| 周活跃学习天数 | 当周有有效学习行为的天数 |

### 9.3 AI内容合规

- 所有AI生成内容须标注"AI生成"标识，符合《生成式人工智能服务管理暂行办法》
- AI解析不涉及政治敏感内容
- 用户数据收集符合《个人信息保护法》，最小化采集学习行为数据
- 上线前完成ICP备案和教育类APP资质审查

---

## 十、待确认问题

以下问题需在PRD评审时与相关角色确认：

| 序号 | 问题 | 负责人 | 备注 |
|:----:|------|--------|------|
| 1 | AI API选型：GPT-4 / Claude / DeepSeek？是否考虑多模型分流？ | 技术负责人 | 影响成本和效果 |
| 2 | 题库真题版权：软考真题转载和结构化的法律边界需确认 | 法务 | 影响题库策略 |
| 3 | 考纲同步：2026年新大纲变动的监控和题库更新机制？ | 教研/技术 | 影响42-48小时同步目标 |
| 4 | 支付通道：微信支付/支付宝商户号是否已申请？ | 财务/技术 | 影响会员上线 |
| 5 | 推送通知：是否使用第三方推送服务（极光/个推）？ | 技术 | 影响每日一练和试用到期通知 |
| 6 | 试用策略：3天试用是否需要绑定支付方式？ | 产品 | 影响转化路径设计 |
| 7 | 技术PoC是否已启动？结果如何？ | 技术负责人 | 影响AI解析功能Go/No-Go |

---

## 十一、评审提醒

- ✅ **PRD评审**：建议将本PRD创建为评审事项，分配给技术负责人、设计师和测试同学
- ✅ **关注人**：邀请技术负责人、教研负责人、设计师关注本PRD
- ✅ **资料库**：PRD确认后上传到项目资料库，形成统一上下文
- ✅ **后续流转**：PRD评审通过后 → 设计启动（交互设计+视觉设计）→ 技术方案评审 → 进入开发

---

*文档状态：待评审。评审通过后进入阶段三：设计与研发评审。*
