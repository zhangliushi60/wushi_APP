# PRD：软考AI私教产品 — MVP（信息系统项目管理师·高级）

> **文档版本**：V2.1（已更新千人千面AI备考架构）  
> **撰写日期**：2026年7月4日  
> **修订日期**：2026年7月9日  
> **阶段**：阶段二 — PRD撰写  
> **产品名称**：无师APP（软考AI私教）  
> **MVP范围**：信息系统项目管理师（高项）+ AI深度解析 + AI案例分析 + AI论文批改 + 智能推荐刷题 + **千人千面AI备考计划**  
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

**高项（信息系统项目管理师）**是软考高级中报考人数最多的科目，杭州2024下半年高级报考19173人，占总报考人数的67.3%。高项每年仅考1次（5月），三科需一次性通过。

| 科目 | 题型 | 题量 | 时长 | 满分/合格线 |
|------|------|------|:----:|:-----------:|
| 综合知识 | 单选题（含5道英文题） | 75题 | 150分钟 | 75/45 |
| 案例分析 | 主观题（2道简答+1道计算） | 3题 | 90分钟 | 75/45 |
| 论文 | 写作题（2500-3500字） | 1题 | 120分钟 | 75/45 |

**核心痛点**：
- **通过率极低**：高级通过率仅10%-15%，部分科目更低（系规1.75%、网规3.87%、架构4.69%），高项通过率相对最高但仍不乐观
- **论文是最大淘汰环节**：论文淘汰率约60%，查重严格，需真实项目案例，禁止套用通用模板
- **案例分析计算题失分严重**：挣值管理（EVM）、关键路径法等计算题需熟练公式与步骤
- **AI渗透率极低**：希赛、51CTO等老牌工具仍依赖人工静态解析，论文素材不足3万、月更新仅百余篇
- **备考时间碎片化**：86.7%为在职技术人员，无法系统化学习
- **教材大幅改版**：2025年高项教材从300多页增到800多页，新增生成式AI等考点

### 1.2 产品目标

| 目标层次 | 描述 | 衡量指标 |
|----------|------|----------|
| **用户价值** | 让高项备考者获得"AI私教"级别的三科全覆盖深度辅导（综合知识+案例+论文） | AI解析满意度≥85%，论文批改满意度≥80% |
| **商业目标** | 验证"AI论文批改+AI深度解析"的付费意愿，建立Freemium转化漏斗 | 付费转化率≥3% |
| **数据目标** | 积累用户答题数据和论文写作数据，为自适应算法和论文评分模型迭代奠定基础 | 日均答题行为≥5000次 |

### 1.3 MVP范围定义

| 功能模块 | 优先级 | MVP 0.5（0-8周） | MVP 1.0（8-16周） |
|----------|:------:|:----------------:|:-----------------:|
| 千人千面AI备考计划 | P0 | ✅ 备考偏好采集+AI生成每日计划+任务打卡 | ✅ +反馈自适应调整 |
| AI深度解析（综合知识） | P0 | ✅ 追问式解析+错误归因 | ✅ +多解法对比 |
| AI案例分析辅导 | P0 | ✅ 案例答题思路+采分点拆解 | ✅ +计算题步骤推导 |
| AI论文批改 | P0 | ✅ 论文框架生成+逐段精批 | ✅ +素材推荐+查重预警 |
| 基础题库 | P0 | ✅ 高项近3年真题（三科） | ✅ +章节练习扩充 |
| 错题本 | P0 | ✅ 自动归集+考点标注 | ✅ +定期回顾提醒 |
| 用户诊断 | P0 | ✅ 初始水平测试（三科） | ✅ +知识点掌握度评估 |
| 智能推荐刷题 | P0 | — | ✅ 基于错题关联推荐+难度梯度 |
| 每日一练 | P1 | ✅ 每日推送10题 | ✅ +个性化推送 |

> **关键调整说明**：相比V1.0（软件设计师中级），V2.0新增了**AI案例分析辅导**和**AI论文批改**两个核心模块。这是高项与中级的本质差异——高项考三科，论文和案例是最大拉分项和淘汰环节，也是AI能创造最大差异化价值的领域。

---

## 二、用户故事

### 2.1 核心用户画像

| 用户群 | 占比 | 特征 | 核心诉求 |
|--------|:----:|------|----------|
| 在职IT项目经理 | 40% | 28-40岁，有项目管理经验，考高项评高级职称 | 省时间、高效率、一次通过 |
| 在职IT开发者/运维 | 30% | 25-35岁，技术岗转管理岗，考高项为晋升 | 案例计算题辅导、论文素材（缺项目经验） |
| 转行/跨专业人员 | 15% | 非IT转IT管理，考高项为落户加分 | 零基础友好、系统化路径、论文手把手教 |
| 在校研究生 | 10% | 计算机相关专业，考高项为求职加分 | 系统备考、价格敏感 |
| 重复备考者 | 5% | 曾考未过，论文或案例卡壳 | 针对性突破弱项、论文查重 |

### 2.2 用户故事

**US-01：在职项目经理碎片化刷题**
> 作为一名在职IT项目经理，我希望在通勤时间用手机刷高项综合知识真题，并获得AI深度解析告诉我为什么错，这样我才能在有限时间里高效备考。

**US-02：AI追问式解析**
> 作为一名备考者，当我做错一道综合知识题时，我不只想看到正确答案，还希望AI能通过追问引导我自己发现错误原因，就像一个真实的老师在旁边指导我。

**US-03：AI案例分析辅导**
> 作为一名备考者，我在案例分析上总是失分严重。我希望AI能给我一个标准答题思路——先指出问题、再分析原因、最后给解决方案，并告诉我每个采分点在哪里，这样我才知道怎么答才能拿分。

**US-04：AI计算题步骤推导**（MVP 1.0）
> 作为一名备考者，挣值管理的计算题我总是算错。我希望AI能一步步带我推导CV、SV、CPI、SPI的计算过程，告诉我每一步用了什么公式、数据从哪里来。

**US-05：AI论文批改**
> 作为一名备考者，论文是我最头疼的环节。我希望AI能帮我搭论文框架，然后逐段批改我的论文——指出哪里太空泛、哪里缺真实案例、哪里逻辑不连贯，最后给一个预估分数和改进建议。

**US-06：论文素材推荐**
> 作为一名缺乏项目经验的备考者，我写论文时不知道用什么项目案例。我希望AI能根据论文主题推荐合适的项目素材和背景，帮我构建可信的项目经历。

**US-07：错题智能归集与回顾**
> 作为一名备考者，我希望做错的题能自动按知识点归集，并在适当时间提醒我复习，这样我不会反复在同一个知识点上犯错。

**US-08：初始水平诊断**
> 作为一名新注册用户，我希望系统能快速评估我三科当前的水平，告诉我哪些章节是薄弱点，这样我可以有针对性地分配备考时间。

**US-09：智能推荐刷题**（MVP 1.0）
> 作为一名有了一定刷题数据的用户，我希望系统能根据我的薄弱知识点推荐相关题目，而不是让我盲目刷题。

**US-10：免费用户价值感知**
> 作为一名免费用户，我希望能免费刷综合知识真题和看基础答案。当我看到AI深度解析和论文批改的预览效果后，我会愿意付费解锁完整功能。

**US-11：千人千面AI备考计划**
> 作为一名高项在职备考者，我同时需要准备综合知识、案例分析和论文三科，时间极为碎片化。我希望系统在首次使用时采集我的考试类型、每日可用时间和十大知识领域的薄弱项，然后AI为我生成一份高度个性化的每日备考计划——包含今日要学的综合知识点、要练的案例分析题、要推进的论文章节，以及每一项的时间分配。这样我每天打开APP就知道该做什么。

**US-12：计划自适应调整**
> 作为跟随AI计划学习的高项考生，完成每日任务后我会标记难度反馈。我希望AI能根据我的反馈动态优化后续计划——如果论文部分太难就多安排论文框架练习，如果综合知识太简单就增加案例分析任务。

---

## 三、功能清单

### 3.1 功能架构

```
无师APP（软考AI私教 — 高项方向）
├── 千人千面AI备考计划模块（新增）
│   ├── 备考偏好采集（首次启动3步引导）
│   ├── AI每日计划生成（三科任务分配+时间分配）
│   ├── 任务打卡（完成标记+实际耗时记录）
│   └── 难度反馈与自适应调整（太难/刚好/太简单→动态优化）
├── 题库模块
│   ├── 综合知识真题库（高项近3年）
│   ├── 案例分析真题库
│   ├── 论文真题库（历年论文题目+范文）
│   ├── 章节练习（按十大知识领域分类）
│   ├── 每日一练（每日10题推送）
│   └── 模拟考试（三科限时套卷）
├── AI深度解析模块（综合知识）
│   ├── 基础解析（免费：答案+要点提示）
│   ├── AI深度解析（付费：追问式+错误归因+多解法）
│   └── 解析反馈（用户纠错+点赞/踩）
├── AI案例分析模块
│   ├── 案例答题思路生成（问题→原因→方案框架）
│   ├── 采分点拆解（标注每个得分点）
│   ├── 计算题步骤推导（MVP 1.0：EVM/关键路径）
│   └── 案例真题范文对比
├── AI论文批改模块
│   ├── 论文框架生成（根据题目生成大纲）
│   ├── 逐段精批（实践性+逻辑+语言三维度）
│   ├── 素材推荐（项目背景+管理工具+真实案例）
│   ├── 查重预警（检测模板化/雷同表述）
│   └── 预估评分（45分制评分+改进建议）
├── 刷题模块
│   ├── 顺序练习
│   ├── 随机练习
│   ├── 智能推荐（MVP 1.0）
│   └── 收藏标记
├── 错题本模块
│   ├── 自动归集（按知识领域分类）
│   ├── 考点标注
│   └── 定期回顾提醒
├── 诊断模块
│   ├── 初始水平测试（三科诊断）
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
| SP-01 | When a new user logs in for the first time, the system shall guide them through a 3-step onboarding flow: (1) select exam type (2) set daily available study time (3) mark weak areas across ten knowledge domains. | Event-driven | P0 |
| SP-02 | After the user completes onboarding, the system shall invoke the AI to generate a personalized daily study plan covering all three subjects (comprehensive knowledge, case analysis, essay), with tasks proportionally allocated based on weak areas and available time. | Event-driven | P0 |
| SP-03 | The AI plan shall adapt based on: user preferences, three-subject accuracy data, error book distribution, essay submission history, and recent task feedback. | Ubiquitous | P0 |
| SP-04 | Each study task shall include: title, description, knowledge area (among ten domains), task type (STUDY/PRACTICE/REVIEW), subject (comprehensive/case/essay), estimated minutes, and question count. | Ubiquitous | P0 |
| SP-05 | When the user completes a task, the system shall provide difficulty feedback (TOO_EASY/TOO_HARD/JUST_RIGHT). The AI shall use this to dynamically adjust task difficulty and subject allocation in subsequent plans. | Event-driven | P0 |
| SP-06 | If AI plan generation fails, the system shall fall back to a template-based plan. During generation (5-10s), display educational tips. | State-driven | P0 |
| SP-07 | The home page shall display today's plan as primary content: AI overview, three-subject task breakdown, progress tracking, and focus tips. | Ubiquitous | P0 |

#### 3.2.1 题库模块

| 编号 | 需求描述 | 类型 | 优先级 |
|------|----------|:----:|:------:|
| Q-01 | The system shall provide a question bank containing 信息系统项目管理师 exam questions from the past 3 years, covering all three subjects: comprehensive knowledge, case analysis, and essay. | Ubiquitous | P0 |
| Q-02 | When the user selects a chapter for practice, the system shall display questions filtered by that chapter's knowledge points (mapped to the ten knowledge areas) in sequential order. | Event-driven | P0 |
| Q-03 | When the user selects "daily practice", the system shall generate 10 comprehensive knowledge questions across mixed chapters and push them to the user daily. | Event-driven | P1 |
| Q-04 | If the question bank does not contain enough questions for a specific knowledge point, the system shall display a "content being updated" notice and recommend related chapters. | Unwanted | P0 |
| Q-05 | While the user is in "mock exam" mode, the system shall enforce time limits matching the real exam: 150 minutes for comprehensive knowledge, 90 minutes for case analysis, and 120 minutes for essay. | State-driven | P1 |
| Q-06 | The system shall tag each question with: knowledge area (e.g., scope/time/cost/quality/risk), process group, difficulty level (1-5), question type (single choice / case analysis / essay), and exam year. | Ubiquitous | P0 |
| Q-07 | The system shall provide historical essay topics from past exams, each tagged with: year, knowledge area, required word count, and topic analysis. | Ubiquitous | P0 |

#### 3.2.2 AI深度解析模块（综合知识）

| 编号 | 需求描述 | 类型 | 优先级 |
|------|----------|:----:|:------:|
| A-01 | The system shall provide two tiers of answer explanations for comprehensive knowledge questions: basic explanation (free) and AI deep explanation (paid). | Ubiquitous | P0 |
| A-02 | When the user submits an answer, the system shall display the correct answer and a basic explanation (answer + key point hints) within 1 second. | Event-driven | P0 |
| A-03 | When a paid user requests "AI deep explanation", the system shall generate a detailed explanation including: step-by-step reasoning, error attribution analysis, related knowledge area links, and ITTO mapping within 5 seconds. | Event-driven | P0 |
| A-04 | When the user clicks "ask follow-up" in the AI explanation, the system shall enter an interactive Q&A mode where the AI guides the user to discover the error through leading questions. | Event-driven | P0 |
| A-05 | If the AI explanation generation fails or times out (exceeding 15 seconds), the system shall display a fallback basic explanation and offer a "retry" button. | Unwanted | P0 |
| A-06 | If the AI-generated explanation is flagged as low-confidence (below threshold), the system shall mark it with "AI generated, pending review" and submit it to the editorial team for verification. | Unwanted | P0 |
| A-07 | Where the user identifies an error in the AI explanation, the system shall provide a "report error" button that submits the question ID, explanation content, and user's description to the editorial team. | Optional | P0 |
| A-08 | While the AI explanation is being generated, the system shall display a loading animation with educational tips (e.g., "This knowledge point appears in 80% of past exams"). | State-driven | P1 |

#### 3.2.3 AI案例分析模块

| 编号 | 需求描述 | 类型 | 优先级 |
|------|----------|:----:|:------:|
| C-01 | When a paid user views a case analysis question, the system shall provide an AI-generated answer framework structured as: problem identification → cause analysis → solution proposal, aligned with the ITTO methodology. | Event-driven | P0 |
| C-02 | The system shall decompose each case analysis answer into scoring points (采分点), displaying each point with: point description, allocation weight, and whether the user's answer addresses it. | Ubiquitous | P0 |
| C-03 | When the user submits their own case analysis answer, the system shall evaluate it against the scoring points and provide: matched points, missed points, and improvement suggestions. | Event-driven | P0 |
| C-04 | When a paid user views a calculation question (e.g., EVM, critical path), the system shall provide a step-by-step derivation showing: formula used, data source for each variable, calculation process, and final result. | Event-driven | P1 |
| C-05 | The system shall provide a "case essay comparison" feature showing the user's answer vs. a model answer side by side, with differences highlighted. | Ubiquitous | P1 |
| C-06 | If the AI-generated case analysis framework deviates from the official scoring criteria, the system shall mark it as "AI reference only, please verify with official materials" and submit to the editorial team. | Unwanted | P0 |

#### 3.2.4 AI论文批改模块

| 编号 | 需求描述 | 类型 | 优先级 |
|------|----------|:----:|:------:|
| P-01 | When a paid user selects an essay topic, the system shall generate a personalized essay framework (outline) including: project background template, management process structure (问题→措施→效果), and key points for each section. | Event-driven | P0 |
| P-02 | When the user submits their essay for review, the system shall evaluate it across three dimensions: practicality (实践性, 20pts), logic & language (逻辑与语言, 15pts), and anti-templating (反模板化). | Event-driven | P0 |
| P-03 | The system shall provide paragraph-level feedback for each section of the essay, identifying: vague statements, lack of real case details, logical gaps, and template-like expressions. | Ubiquitous | P0 |
| P-04 | The system shall provide an estimated score on the 75-point scale with a breakdown: practice score, language score, and overall assessment. | Ubiquitous | P0 |
| P-05 | When the user requests essay material recommendations, the system shall suggest: suitable project backgrounds, management tools/techniques, and real-world case references based on the essay topic. | Event-driven | P0 |
| P-06 | The system shall perform a plagiarism/templating check on the user's essay, flagging sentences that match common templates or public essays, with a "similarity risk score". | Ubiquitous | P0 |
| P-07 | If the user's essay is shorter than 2500 characters, the system shall display a warning: "The essay is below the minimum word count (2500 characters). Please expand your content." | Unwanted | P0 |
| P-08 | While the AI essay review is being processed (may take 10-30 seconds), the system shall display a progress indicator with writing tips (e.g., "Tip: Use specific project data to strengthen your arguments"). | State-driven | P1 |
| P-09 | If the AI essay review fails to generate feedback within 60 seconds, the system shall display a "review in progress, we'll notify you when ready" message and process the review asynchronously. | Unwanted | P0 |

#### 3.2.5 智能推荐刷题模块（MVP 1.0）

| 编号 | 需求描述 | 类型 | 优先级 |
|------|----------|:----:|:------:|
| R-01 | When the user has completed at least 50 questions, the system shall generate personalized recommendations based on: error patterns, weak knowledge areas, and difficulty progression. | Event-driven | P0 |
| R-02 | The system shall adjust question difficulty dynamically: if the user's last 5 questions were all correct, increase difficulty by 1 level; if 3+ were wrong, decrease by 1 level. | Ubiquitous | P0 |
| R-03 | When recommending questions, the system shall prioritize knowledge areas where the user's accuracy rate is below 60%, while mixing in review questions from previously mastered areas at a 7:3 ratio. | Event-driven | P0 |
| R-04 | If the recommendation algorithm has insufficient data (fewer than 50 answered questions), the system shall fall back to chapter-based sequential recommendations and display "AI is learning your patterns". | Unwanted | P0 |

#### 3.2.6 错题本模块

| 编号 | 需求描述 | 类型 | 优先级 |
|------|----------|:----:|:------:|
| E-01 | When the user answers a question incorrectly, the system shall automatically add it to the error book with: question content, user's answer, correct answer, knowledge area tag, and timestamp. | Event-driven | P0 |
| E-02 | The system shall group error book entries by knowledge area (ten areas) and display a summary view showing: total errors per area, error rate, and last review date. | Ubiquitous | P0 |
| E-03 | When an error book entry has not been reviewed for 3 days, the system shall include it in the next "review reminder" push notification. | Event-driven | P1 |
| E-04 | When the user answers an error book question correctly during review, the system shall mark it as "mastered" and remove it from the active review queue after 2 consecutive correct answers. | Event-driven | P0 |
| E-05 | If the user answers a reviewed error book question incorrectly again, the system shall reset its review interval and increase its priority in the next recommendation cycle. | Unwanted | P0 |

#### 3.2.7 用户诊断模块

| 编号 | 需求描述 | 类型 | 优先级 |
|------|----------|:----:|:------:|
| D-01 | When a new user completes registration, the system shall prompt them to take an initial assessment test consisting of 20 comprehensive knowledge questions across the ten knowledge areas. | Event-driven | P0 |
| D-02 | After the user completes the initial assessment, the system shall generate a knowledge mastery radar chart showing: per-area accuracy rate, estimated mastery level (weak/average/strong), and recommended study focus. | Event-driven | P0 |
| D-03 | While the user has answered fewer than 20 questions total, the system shall display "collecting data" on the knowledge mastery chart instead of incomplete results. | State-driven | P0 |
| D-04 | The system shall update the knowledge mastery radar chart every time the user answers 10 additional questions, reflecting the latest accuracy data. | Ubiquitous | P1 |
| D-05 | The system shall provide a three-subject readiness assessment showing: comprehensive knowledge readiness, case analysis readiness, and essay readiness, each scored as a percentage. | Ubiquitous | P1 |

#### 3.2.8 会员与付费模块

| 编号 | 需求描述 | 类型 | 优先级 |
|------|----------|:----:|:------:|
| M-01 | The system shall provide a free tier with: basic question bank access (comprehensive knowledge only), basic explanations, error book (basic), and daily practice. | Ubiquitous | P0 |
| M-02 | The system shall provide an AI Member tier at ¥49/month with: AI deep explanation, AI case analysis, AI essay review, smart recommendations, diagnostic reports, and smart error review. | Ubiquitous | P0 |
| M-03 | When a free user attempts to access AI deep explanation, case analysis, or essay review, the system shall display a preview snippet and a membership upgrade prompt with pricing. | Event-driven | P0 |
| M-04 | When a new user registers, the system shall grant a 3-day AI Member trial with full access, and notify the user 24 hours before expiration. | Event-driven | P1 |
| M-05 | If a payment transaction fails, the system shall display the error reason, retry option, and alternative payment methods (WeChat Pay / Alipay). | Unwanted | P0 |

> **定价调整说明**：会员定价从¥39/月调整为¥49/月。高项AI论文批改和案例分析是高价值功能，希赛等竞品年费会员约300-500元，¥49/月（年费约588元）具有竞争力，且高项用户付费意愿更强（证书关联高级职称/落户）。

---

## 四、流程说明

### 4.1 新用户核心路径（含千人千面引导）

```
注册/登录
    │
    ├─ 首次启动：3步备考引导（新增）
    │     ├─ Step 1：选择考试类型（信息系统项目管理师等）
    │     ├─ Step 2：设置每日可用备考时间（15/30/60/90/120分钟）
    │     └─ Step 3：标记十大知识领域薄弱项（多选）
    │           │
    │           └─ AI生成首个三科个性化备考计划
    │                 ├─ 今日学习主线概述（含三科时间分配建议）
    │                 ├─ 学习任务列表（综合知识/案例分析/论文各若干项）
    │                 └─ 今日重点提示
    │
    ├─ 初始水平测试（20题综合知识诊断）
    │     └─ 生成十大知识领域掌握度雷达图
    │
    ├─ 首页（千人千面动态展示）
    │     ├─ 今日AI备考计划卡片（核心区）
    │     │     ├─ AI概述：今日学习主线
    │     │     ├─ 任务进度：已完成X/总共Y项
    │     │     └─ 任务列表：📖学习/📝练习/🔄复习 + 打卡 + 难度反馈
    │     ├─ 每日一练（10题）
    │     ├─ 综合知识刷题入口
    │     ├─ 案例分析练习入口
    │     ├─ 论文练习入口
    │     ├─ 错题本入口
    │     └─ 模拟考试入口
    │
    ├─ 综合知识刷题流程
    │     ├─ 选题（章节/随机/推荐）
    │     ├─ 答题 → 提交 → 显示正误
    │     ├─ 查看解析
    │     │     ├─ 免费用户：基础解析
    │     │     └─ 付费用户：AI深度解析（追问+归因+ITTO映射）
    │     └─ 错题自动归入错题本
    │
    ├─ 案例分析练习流程
    │     ├─ 选择案例真题
    │     ├─ 阅读案例背景
    │     ├─ 用户作答（文字输入）
    │     ├─ 提交答案
    │     ├─ AI评估
    │     │     ├─ 匹配采分点
    │     │     ├─ 标注遗漏点
    │     │     └─ 生成改进建议
    │     └─ 查看标准答案对比
    │
    ├─ 论文练习流程
    │     ├─ 选择论文题目
    │     ├─ AI生成论文框架（大纲）
    │     ├─ 用户撰写论文（或分段提交）
    │     ├─ 提交论文
    │     ├─ AI批改
    │     │     ├─ 逐段精批（实践性+逻辑+语言）
    │     │     ├─ 查重预警
    │     │     ├─ 预估评分（75分制）
    │     │     └─ 改进建议
    │     └─ 素材推荐（项目背景+管理工具）
    │
    └─ 3天AI会员试用到期
          ├─ 转化付费（¥49/月）
          └─ 降级为免费用户
```

### 4.2 AI论文批改流程

```
用户选择论文题目
    │
    ├─ AI生成论文框架
    │     ├─ 输入：论文题目 + 知识领域 + 历年范文参考
    │     ├─ Prompt模板：论文大纲（背景段→管理过程→效果总结）
    │     └─ 输出：结构化大纲 + 每段要点提示
    │
    ├─ 用户撰写论文
    │     ├─ 可参考AI框架
    │     ├─ 可请求素材推荐（项目背景/管理工具/案例数据）
    │     └─ 提交完整论文（≥2500字）
    │
    ├─ AI批改引擎
    │     ├─ 维度1：实践性评估（20分）
    │     │     ├─ 是否有真实项目背景
    │     │     ├─ 是否有具体数据/规模/角色
    │     │     └─ 管理方法是否落地
    │     ├─ 维度2：逻辑与语言（15分）
    │     │     ├─ 结构是否"总-分-总"
    │     │     ├─ 专业术语是否准确
    │     │     └─ 行文是否流畅
    │     ├─ 维度3：反模板化
    │     │     ├─ 查重检测（与公开范文/模板比对）
    │     │     ├─ 模板化表述识别
    │     │     └─ 相似度风险评分
    │     └─ 输出：逐段批注 + 总评分 + 改进建议
    │
    └─ 展示批改结果
          ├─ 总评分（75分制，合格线45分）
          ├─ 逐段批注（红/黄/绿三级标记）
          ├─ 查重风险报告
          ├─ 素材补充建议
          └─ "重新批改"按钮（修改后再次提交）
```

### 4.3 AI案例分析辅导流程

```
用户选择案例真题
    │
    ├─ 阅读案例背景材料
    │
    ├─ 用户作答
    │     ├─ 文字输入答题内容
    │     └─ 提交答案
    │
    ├─ AI评估
    │     ├─ 生成标准答题框架（问题→原因→方案）
    │     ├─ 拆解采分点
    │     ├─ 逐条匹配用户答案与采分点
    │     │     ├─ 命中 → 标绿
    │     │     ├─ 部分命中 → 标黄
    │     │     └─ 遗漏 → 标红
    │     └─ 生成改进建议
    │
    ├─ 计算题特殊处理（MVP 1.0）
    │     ├─ AI展示公式推导步骤
    │     ├─ 标注每个变量的数据来源
    │     ├─ 计算过程逐步展示
    │     └─ 与用户答案对比
    │
    └─ 展示结果
          ├─ 采分点匹配表
          ├─ 标准答案 vs 用户答案对比
          ├─ 得分预估
          └─ 改进建议
```

---

## 五、交互说明

### 5.1 页面清单

| 页面 | 说明 | MVP版本 |
|------|------|:-------:|
| 启动页/Logo | 品牌展示 + 引导状态检测 | 0.5 |
| 注册/登录页 | 手机号+验证码 / 微信登录 | 0.5 |
| 备考引导页（新增） | 3步采集：考试类型→可用时间→十大领域薄弱项 | 0.5 |
| 首页（重构） | AI备考计划卡片 + 三科入口卡片 + 学习统计 | 0.5 |
| 章节列表页 | 十大知识领域 + 进度 | 0.5 |
| 综合知识刷题页 | 选择题答题界面 | 0.5 |
| 解析页 | 基础解析 / AI深度解析 | 0.5 |
| AI追问对话页 | 交互式Q&A | 0.5 |
| 案例分析列表页 | 案例真题列表 | 0.5 |
| 案例分析答题页 | 案例阅读+文字作答 | 0.5 |
| 案例AI评估页 | 采分点匹配+对比 | 0.5 |
| 论文题目列表页 | 历年论文题目 | 0.5 |
| 论文框架页 | AI生成大纲+要点 | 0.5 |
| 论文撰写页 | 编辑器+字数统计 | 0.5 |
| 论文批改结果页 | 评分+逐段批注+查重 | 0.5 |
| 论文素材推荐页 | 项目背景+管理工具 | 0.5 |
| 错题本页 | 按知识领域分组 | 0.5 |
| 知识点雷达图页 | 十大领域掌握度 | 0.5 |
| 每日一练页 | 每日10题+打卡 | 0.5 |
| 模拟考试页 | 三科限时套卷 | 1.0 |
| 智能推荐页 | AI推荐题组 | 1.0 |
| 会员购买页 | 定价+权益对比+支付 | 0.5 |
| 个人中心 | 资料+学习统计+设置 | 0.5 |

### 5.2 核心交互 — 论文批改结果页

**布局**：
- 顶部：总评分卡片（如"预估52/75分 ✅ 合格"或"38/75分 ❌ 未达标"）
- 三维评分条：实践性（xx/20）、逻辑与语言（xx/15）、反模板化（通过/风险）
- 中部：论文全文展示，每段带批注标记
  - 🟢 绿色：该段表现良好
  - 🟡 黄色：该段需改进（点击查看具体建议）
  - 🔴 红色：该段存在严重问题（点击查看修改方向）
- 底部：查重风险报告 + 素材补充建议 + "修改后重新批改"按钮

### 5.3 核心交互 — 案例分析评估页

**布局**：
- 顶部：得分预估（如"预估18/25分"）
- 中部：采分点匹配表
  | 采分点 | 分值 | 匹配状态 | 用户答案摘要 |
  |--------|:----:|:--------:|-------------|
  | 识别需求变更问题 | 5分 | ✅ 命中 | "变更未走CCB审批..." |
  | 分析变更影响 | 5分 | ⚠️ 部分命中 | "影响了进度..." |
  | 提出变更管理方案 | 5分 | ❌ 遗漏 | — |
- 底部：标准答案对比 + 改进建议

### 5.4 核心交互 — 会员转化

**触发时机**：
1. 免费用户点击"AI深度解析" → 显示预览 + 升级提示
2. 免费用户点击"案例分析练习" → 显示"AI案例辅导为会员专享"
3. 免费用户点击"论文练习" → 显示"AI论文批改为会员专享"
4. 新用户注册后 → 自动赠送3天AI会员试用
5. 试用到期前24小时 → 推送通知

**会员购买页**：
- 顶部：权益对比表（免费 vs AI会员）
  | 功能 | 免费 | AI会员(¥49/月) |
  |------|:----:|:--------------:|
  | 综合知识刷题 | ✅ | ✅ |
  | AI深度解析 | 预览 | ✅ |
  | 案例分析练习 | ❌ | ✅ |
  | AI论文批改 | ❌ | ✅ |
  | 智能推荐 | ❌ | ✅ |
- 中部：¥49/月 定价 + "首月立减15元"促销
- 底部：微信支付 / 支付宝 按钮

---

## 六、数据指标与埋点

### 6.1 北极星指标

**周活跃学习天数（WAU Learning Days）**：每周至少有1次"有效学习行为"（完成至少1道题或提交1篇论文）的用户天数总和。

### 6.2 MVP阶段核心指标

| 指标 | 定义 | MVP 0.5目标 | MVP 1.0目标 |
|------|------|:-----------:|:-----------:|
| 注册用户 | 累计注册数 | 5,000+ | 20,000+ |
| DAU/MAU | 日活/月活比率 | ≥20% | ≥25% |
| 次日留存 | 新用户次日回访率 | ≥30% | ≥35% |
| AI解析满意度 | 综合知识AI解析点赞率 | ≥85% | ≥85% |
| AI论文批改满意度 | 论文批改用户满意度 | ≥80% | ≥80% |
| AI案例辅导满意度 | 案例辅导用户满意度 | ≥80% | ≥85% |
| 付费转化率 | 免费→AI会员 | — | ≥3% |
| 周活跃学习天数 | 每周有效学习天数 | ≥3天/周 | ≥3天/周 |
| 日均答题量 | 全平台日均答题次数 | ≥2,000 | ≥5,000 |
| 论文提交量 | 日均论文提交数 | ≥50 | ≥200 |

### 6.3 埋点清单

| 事件名 | 触发时机 | 关键参数 |
|--------|----------|----------|
| `app_launch` | APP启动 | user_id, timestamp, source |
| `register_success` | 注册完成 | user_id, method(phone/wechat) |
| `onboarding_start` | 开始备考引导 | user_id |
| `onboarding_complete` | 完成备考引导 | user_id, exam_type, available_minutes, weak_areas |
| `plan_generate` | AI生成备考计划 | user_id, plan_id, generation_time, source(onboarding/daily/regenerate) |
| `plan_view` | 查看今日计划 | user_id, plan_id |
| `task_complete` | 完成学习任务 | user_id, task_id, type(STUDY/PRACTICE/REVIEW), subject, actual_minutes |
| `task_feedback` | 任务难度反馈 | user_id, task_id, feedback(TOO_EASY/TOO_HARD/JUST_RIGHT) |
| `diagnosis_start` | 开始初始诊断 | user_id |
| `diagnosis_complete` | 完成初始诊断 | user_id, score, duration |
| `question_start` | 开始答题 | user_id, question_id, chapter, subject(comprehensive/case/essay), source |
| `question_submit` | 提交答案 | user_id, question_id, is_correct, duration |
| `explanation_view` | 查看解析 | user_id, question_id, type(basic/ai_deep) |
| `ai_explanation_request` | 请求AI深度解析 | user_id, question_id, cache_hit |
| `ai_followup_click` | 点击AI追问 | user_id, question_id |
| `explanation_feedback` | 解析反馈 | user_id, question_id, action(like/dislike/report) |
| `case_view` | 查看案例题 | user_id, case_id, knowledge_area |
| `case_answer_submit` | 提交案例答案 | user_id, case_id, word_count, duration |
| `case_ai_evaluate` | AI评估案例 | user_id, case_id, estimated_score, matched_points, missed_points |
| `essay_topic_select` | 选择论文题目 | user_id, topic_id, year, knowledge_area |
| `essay_framework_generate` | 生成论文框架 | user_id, topic_id |
| `essay_submit` | 提交论文 | user_id, topic_id, word_count, duration |
| `essay_review_complete` | 论文批改完成 | user_id, topic_id, estimated_score, plagiarism_risk, dimension_scores |
| `essay_material_request` | 请求素材推荐 | user_id, topic_id, material_type(project/tools/cases) |
| `essay_feedback` | 论文批改反馈 | user_id, topic_id, action(like/dislike/resubmit) |
| `error_book_view` | 查看错题本 | user_id, area_filter |
| `error_review_complete` | 错题复习完成 | user_id, question_id, is_correct |
| `membership_view` | 查看会员页 | user_id, trigger |
| `membership_purchase` | 购买会员 | user_id, plan, amount, method |
| `membership_trial_start` | 试用开始 | user_id |
| `membership_trial_expire` | 试用到期 | user_id, converted |

---

## 七、验收标准

### 7.1 功能验收标准

| 功能模块 | 验收标准 | 验证方法 |
|----------|----------|----------|
| 千人千面AI备考计划 | 引导完成率≥90%，AI计划生成成功率≥98%（含降级），三科任务分配合理，反馈数据正确入库 | 端到端流程测试 + 20人体验测试 |
| 题库 | 高项近3年真题覆盖率≥90%（含三科），每题标注完整 | 题库数据抽检 |
| AI深度解析（综合知识） | 解析准确率≥95%，生成时间≤5秒，用户满意度≥85% | 100道真题教研审核 + 20人体验测试 |
| AI案例分析辅导 | 采分点识别准确率≥85%，答题框架相关性≥90%，用户满意度≥80% | 30道案例真题教研审核 + 15人体验测试 |
| AI论文批改 | 评分与人工评分偏差≤±10分，查重召回率≥90%，用户满意度≥80% | 30篇论文双盲对比（AI vs 教研） + 15人体验测试 |
| 论文框架生成 | 框架结构合理性≥85%，知识领域匹配率≥95% | 教研审核50个题目框架 |
| 错题本 | 错题自动归集率100%，知识领域标注准确率≥95% | 功能测试 |
| 用户诊断 | 20题诊断完成后生成雷达图，诊断准确率≥80% | 体验测试 |
| 智能推荐（1.0） | 推荐题目与薄弱知识领域匹配率≥80% | 算法测试 |
| 会员系统 | 支付流程正常，权益即时生效，试用到期自动降级 | 支付全链路测试 |

### 7.2 性能验收标准

| 指标 | 标准 |
|------|------|
| APP启动时间 | ≤2秒（冷启动） |
| 页面加载时间 | ≤1秒（常规页面） |
| AI综合知识解析 | ≤5秒（缓存命中≤0.5秒） |
| AI案例评估 | ≤10秒 |
| AI论文批改 | ≤30秒（异步处理≤60秒） |
| API可用性 | ≥99.5% |
| 并发支持 | MVP 0.5支持500并发，MVP 1.0支持2000并发 |

### 7.3 内容质量验收标准

| 指标 | 标准 |
|------|------|
| 题目准确性 | 所有真题答案100%准确（教研审核） |
| AI解析准确率 | ≥95%（高频考点预审核入库） |
| AI论文评分偏差 | ≤±10分（与教研评分对比） |
| 查重误报率 | ≤10%（非模板内容被误判为模板化） |
| 知识领域标注覆盖率 | 100% |

---

## 八、边界场景与异常处理

### 8.1 边界场景

| 场景 | 处理方式 |
|------|----------|
| 用户在答题过程中退出APP | 自动保存答题进度，下次进入时提示"继续上次答题" |
| 用户在AI论文批改过程中退出 | 后台继续处理，完成后推送通知，下次进入直接展示结果 |
| 用户在模拟考试中网络断开 | 本地缓存答案，网络恢复后自动同步 |
| 用户提交论文不足2500字 | 提示"字数不足2500，请扩充内容后提交" |
| 用户提交论文超过3500字 | 提示"字数超过3500，建议精简后提交"（允许提交但标记） |
| AI论文批改排队中 | 显示预计等待时间（如"前方还有3篇，预计等待2分钟"） |
| 用户多次提交同一论文 | 保留最新批改结果，历史记录可查看对比 |
| 案例分析答题内容过短（<50字） | 提示"答案内容过少，AI可能无法准确评估采分点" |
| AI追问超过5轮 | 提示"本次追问已达上限" |

### 8.2 异常处理

| 异常 | EARS描述 | 处理方式 |
|------|----------|----------|
| AI综合知识解析超时 | If the AI explanation API does not respond within 15 seconds, the system shall display the basic explanation and a "retry AI" button. | 降级为基础解析 + 重试 |
| AI论文批改超时 | If the AI essay review does not complete within 60 seconds, the system shall process it asynchronously and notify the user when ready. | 异步处理 + 推送通知 |
| AI案例分析评估失败 | If the AI case evaluation fails, the system shall display the official answer framework and a "retry AI" button. | 降级为标准答案 + 重试 |
| 支付失败 | If a payment transaction fails, the system shall display the error reason, retry option, and alternative payment methods. | 错误提示 + 重试 |
| 用户未登录访问付费功能 | While the user is not logged in, the system shall redirect to the login page and return after successful login. | 跳转登录 + 回跳 |
| AI生成论文框架失败 | If the AI fails to generate an essay framework, the system shall provide a generic template as fallback and a "regenerate" button. | 降级为通用模板 + 重试 |
| 查重服务不可用 | If the plagiarism check service is unavailable, the system shall skip the check, mark it as "pending review," and process it later. | 跳过查重 + 标记待补 |
| AI生成内容低可信度 | If the AI-generated content confidence score is below threshold, the system shall mark it as "pending review" and submit to the editorial team. | 标记待审核 + 转人工 |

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
| 综合知识真题刷题 | ❌ | ✅（每日限50题） | ✅ 不限 |
| 基础解析 | ❌ | ✅ | ✅ |
| AI深度解析 | ❌ | ❌（预览2行） | ✅ |
| AI追问对话 | ❌ | ❌ | ✅ |
| 案例分析真题查看 | ❌ | ✅（仅查看） | ✅ |
| AI案例分析辅导 | ❌ | ❌（预览） | ✅ |
| 论文题目查看 | ❌ | ✅（仅查看） | ✅ |
| AI论文批改 | ❌ | ❌（预览） | ✅ |
| 论文素材推荐 | ❌ | ❌ | ✅ |
| 错题本 | ❌ | ✅（基础） | ✅ +智能回顾 |
| 知识点雷达图 | ❌ | ✅（基础） | ✅ 详细版 |
| 智能推荐 | ❌ | ❌ | ✅ |
| 模拟考试 | ❌ | 每月1次 | ✅ 不限 |
| 每日一练 | ❌ | ✅ | ✅ |

### 9.2 数据口径

| 数据项 | 口径定义 |
|--------|----------|
| 注册用户 | 完成手机号或微信注册的唯一用户 |
| DAU | 当日至少完成1次有效学习行为的用户 |
| MAU | 当月至少有1天为DAU的用户 |
| 有效学习行为 | 完成至少1道题答题提交，或提交1篇论文/案例答案 |
| AI解析满意度 | 点赞数 / (点赞数 + 踩数) |
| AI论文批改满意度 | 满意（含"重新批改"后满意）的论文数 / 总提交论文数 |
| 付费转化率 | AI会员付费用户数 / 注册用户数 |
| 次日留存 | 注册后第2天有有效学习行为的用户 / 当日新注册用户 |
| 周活跃学习天数 | 当周有有效学习行为的天数 |
| 论文评分偏差 | |AI评分 - 教研评分| / 教研评分 × 75 |

### 9.3 AI内容合规

- 所有AI生成内容须标注"AI生成"标识，符合《生成式人工智能服务管理暂行办法》
- AI论文批改结果标注"AI参考评分，最终成绩以官方为准"
- 论文查重服务仅检测模板化和公开范文相似度，不替代官方查重
- 用户数据收集符合《个人信息保护法》，最小化采集学习行为数据
- 上线前完成ICP备案和教育类APP资质审查

---

## 十、待确认问题

以下问题需在PRD评审时与相关角色确认：

| 序号 | 问题 | 负责人 | 备注 |
|:----:|------|--------|------|
| 1 | AI API选型：GPT-4 / Claude / DeepSeek？论文批改可能需要更强的长文本能力 | 技术负责人 | 论文批改对模型要求更高 |
| 2 | 题库真题版权：软考真题转载和结构化的法律边界需确认 | 法务 | 影响题库策略 |
| 3 | 考纲同步：2025年高项教材改版（800+页），新增考点追踪机制？ | 教研/技术 | 高项教材变化最大 |
| 4 | 支付通道：微信支付/支付宝商户号是否已申请？ | 财务/技术 | 影响会员上线 |
| 5 | 推送通知：是否使用第三方推送服务？ | 技术 | 影响论文批改完成通知 |
| 6 | 试用策略：3天试用是否需要绑定支付方式？ | 产品 | 影响转化路径设计 |
| 7 | 技术PoC：AI论文批改的准确率是否已验证？ | 技术负责人 | 论文批改Go/No-Go |
| 8 | 教研团队：是否有高项论文批改经验的教研人员？ | 内容负责人 | 论文批改质量保障 |
| 9 | 论文字数编辑器：是否需要富文本编辑器？支持公式/图表？ | 技术/设计 | 影响论文撰写体验 |
| 10 | 查重服务：自建还是接入第三方？ | 技术负责人 | 影响查重准确率 |

---

## 十一、评审提醒

- ✅ **PRD评审**：建议将本PRD创建为评审事项，分配给技术负责人、设计师和测试同学
- ✅ **关注人**：邀请技术负责人、教研负责人、设计师关注本PRD
- ✅ **资料库**：PRD确认后上传到项目资料库，形成统一上下文
- ✅ **后续流转**：PRD评审通过后 → 设计启动（交互设计+视觉设计）→ 技术方案评审 → 进入开发
- ⚠️ **重点评审项**：AI论文批改模块是本次最大新增，需重点评审技术可行性和教研资源投入

---

*文档状态：待评审。评审通过后进入阶段三：设计与研发评审。*
