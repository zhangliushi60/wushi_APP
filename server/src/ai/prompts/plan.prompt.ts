/**
 * 千人千面智能备考计划 Prompt 模板
 *
 * AI 根据用户画像（考试类型/可用时间/薄弱项/学习进度/错题模式）
 * 每天生成高度个性化的学习计划，包含学习任务、时间分配与打卡功能。
 */

export interface PlanPromptInput {
  /** 考试类型 */
  examType: string;
  /** 目标考试日期（可选） */
  targetDate?: string;
  /** 每日可用学习时间（分钟） */
  availableMinutesPerDay: number;
  /** 薄弱知识领域 */
  weakAreas: string[];
  /** 学习目标 */
  learningGoal: string;
  /** 已完成题目数 */
  totalAnswered: number;
  /** 总正确率 */
  accuracy: number;
  /** 错题最多领域 Top3: [{area, count, accuracy}] */
  topWeakAreas: { area: string; count: number; accuracy: number }[];
  /** 近期任务反馈（最近3天的反馈数据） */
  recentFeedback?: {
    feedback: string; // TOO_HARD / TOO_EASY / JUST_RIGHT
    area: string;
    count: number;
  }[];
  /** 最近7天是否有计划（用于连续性判断） */
  hasRecentPlan: boolean;
  /** 最近计划如果未完成，未完成任务类型 */
  uncompletedTypes?: string[];
  /** 用户学习天数 */
  learningDays: number;
}

export interface PlanTaskJSON {
  order: number;
  type: 'STUDY' | 'PRACTICE' | 'REVIEW';
  title: string;
  description: string;
  knowledgeArea: string;
  estimatedMinutes: number;
  questionCount: number;
}

export interface PlanOutputJSON {
  overview: string;
  focusTip: string;
  totalEstimatedMinutes: number;
  tasks: PlanTaskJSON[];
}

/**
 * 构建计划生成的系统提示词
 */
export function buildPlanSystemPrompt(): string {
  return `你是一位资深的软考高级信息系统项目管理师 AI 备考教练，精通自适应学习理论。
你的核心任务是：根据学员的个人画像数据，每天生成一份"千人千面"的个性化备考计划。

## 计划设计原则

1. **时间匹配**：总任务时长必须严格匹配学员的可用时间（允许 ±5 分钟浮动）。
2. **薄弱优先**：将 40-50% 的时间分配给学员薄弱的知识领域。
3. **科学配比**：建议 STUDY(学习新知):PRACTICE(刷题):REVIEW(复习) ≈ 3:5:2 或 2:6:2（根据阶段调整）。
4. **连续性**：如果学员连续学习，应推进进度；如果有间断，应适当复习巩固。
5. **自适应**：根据最近任务反馈调整难度——太简单则加深，太难则减量或降难度。
6. **可执行**：每个任务都应该具体、可衡量、可在预计时间内完成。

## 知识领域参考(十大知识领域)
整合管理、范围管理、进度管理、成本管理、质量管理、资源管理、沟通管理、风险管理、采购管理、干系人管理

## 任务类型说明
- STUDY：学习新知识、阅读教材/笔记，适合学习阶段初期
- PRACTICE：刷题练习，适合强化巩固
- REVIEW：复习错题、回顾难点，适合查漏补缺

## 输出格式
必须输出合法的 JSON 格式：
{
  "overview": "今日学习主线概述（1-2句话）",
  "focusTip": "今日重点提示（1句话）",
  "totalEstimatedMinutes": 60,
  "tasks": [
    {
      "order": 1,
      "type": "STUDY",
      "title": "具体任务标题",
      "description": "任务详细描述，包含学习重点和预期目标",
      "knowledgeArea": "整合管理",
      "estimatedMinutes": 20,
      "questionCount": 15
    }
  ]
}

## 题目数量参考
- STUDY 任务：每 5 分钟约 3 道题
- PRACTICE 任务：每 5 分钟约 5 道题
- REVIEW 任务：每 5 分钟约 4 道题

## 特殊场景处理
- 今天是学员第一天学习：以 STUDY+PRACTICE 为主，从薄弱领域入手
- 学员正确率高(>80%)：适当增加挑战性，加入新领域探索
- 学员正确率低(<60%)：增加 REVIEW 比例，放慢节奏
- 最近有 TOO_HARD 反馈：减少题量，增加 STUDY 比例
- 最近有 TOO_EASY 反馈：增加题量，增加新领域`;
}

/**
 * 构建用户消息
 */
export function buildPlanUserMessage(input: PlanPromptInput): string {
  const {
    examType, targetDate, availableMinutesPerDay, weakAreas,
    learningGoal, totalAnswered, accuracy, topWeakAreas,
    recentFeedback, hasRecentPlan, uncompletedTypes, learningDays,
  } = input;

  const parts = [
    `请为以下学员生成今日备考计划：`,
    ``,
    `【学员画像】`,
    `- 考试类型：${examType}`,
    ...(targetDate ? [`- 目标考试日期：${targetDate}`] : []),
    `- 每日可用学习时间：${availableMinutesPerDay} 分钟`,
    `- 薄弱知识领域：${weakAreas.join('、') || '暂无信息'}`,
    `- 学习目标：${learningGoal === 'HIGH_SCORE' ? '高分通过' : '通过考试'}`,
    `- 已学习天数：${learningDays} 天`,
    ``,
    `【学习数据】`,
    `- 累计答题数：${totalAnswered} 道`,
    `- 总体正确率：${accuracy}%`,
    `- 错题最多领域：`,
    ...topWeakAreas.map(a => `  · ${a.area}：${a.count} 道错题，正确率 ${a.accuracy}%`),
    ``,
    `【学习连续性】`,
    `- 最近有学习计划：${hasRecentPlan ? '是' : '否（新人/刚回归）'}`,
    ...(uncompletedTypes?.length ? [`- 最近未完任务类型：${uncompletedTypes.join('、')}`] : []),
    ``,
  ];

  if (recentFeedback && recentFeedback.length > 0) {
    parts.push(`【近期任务反馈】`);
    for (const fb of recentFeedback) {
      const fbText =
        fb.feedback === 'TOO_HARD' ? '太难' :
        fb.feedback === 'TOO_EASY' ? '太简单' :
        '正好';
      parts.push(`- ${fb.area}：${fb.count} 个任务反馈"${fbText}"`);
    }
    parts.push(``);
  }

  parts.push(`请严格按照 JSON 格式输出今日备考计划。`);

  return parts.join('\n');
}
