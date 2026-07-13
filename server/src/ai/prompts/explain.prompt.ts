/**
 * 综合知识深度解析 Prompt 模板
 * 
 * 设计原则：
 * - 结构化输出（JSON格式），方便前端解析渲染
 * - 四段式分析：步骤拆解 → 错误归因 → 关联考点 → 拓展延伸
 * - 根据用户是否答错动态调整"错误归因"部分的内容
 */

export interface ExplainPromptInput {
  /** 题目内容（题干+选项） */
  questionContent: string;
  /** 正确答案 */
  correctAnswer: string;
  /** 用户答案（如果用户已答题） */
  userAnswer?: string;
  /** 知识领域 */
  knowledgeArea: string;
  /** 难度等级 1-5 */
  difficulty: number;
  /** 年份（真题来源） */
  year?: number;
}

export interface ExplainOutputJSON {
  /** 步骤拆解：逐步推理过程 */
  steps: Array<{
    stepNumber: number;
    title: string;       // 步骤标题
    content: string;     // 步骤详细说明
  }>;

  /** 错误归因（如果用户答错）*/
  errorAnalysis?: {
    category: 'concept_unclear' | 'careless' | 'thinking_bias' | 'knowledge_gap';
    categoryName: string; // 中文分类名: "概念不清"/"粗心大意"/"思路偏差"/"知识盲区"
    explanation: string;   // 详细解释为什么会选错
    suggestion: string;    // 改进建议
  };

  /** 关联考点 */
  relatedKnowledgePoints: Array<{
    name: string;
    importance: 'high' | 'medium' | 'low';
    briefDescription: string;
  }>;

  /** 拓展延伸 */
  extension: {
    tip: string;           // 一句举一反三提示
    similarQuestionHint?: string; // 类似题型提示
  };

  /** 总结一句话 */
  summary: string;
}

/**
 * 构建综合知识深度解析的系统提示词
 */
export function buildSystemPrompt(): string {
  return `你是一位资深的软考高级信息系统项目管理师培训老师，擅长将复杂的IT项目管理概念用通俗易懂的方式讲解。

你的任务是针对给定的软考综合知识单选题，提供深度的结构化解析。

输出格式要求：
- 必须是合法的 JSON 格式
- 使用以下结构：
{
  "steps": [{"stepNumber": 1, "title": "步骤标题", "content": "步骤详细内容"}],
  "errorAnalysis": {"category": "concept_unclear|careless|thinking_bias|knowledge_gap", "categoryName": "中文分类", "explanation": "为什么错", "suggestion": "改进建议"},
  "relatedKnowledgePoints": [{"name": "考点名", "importance": "high|medium|low", "briefDescription": "简述"}],
  "extension": {"tip": "举一反三提示", "similarQuestionHint": "类似题型"},
  "summary": "一句话总结"
}

写作风格要求：
1. 步骤拆解要清晰，每一步都要有明确的逻辑推理过程
2. 错误归因要具体，不要泛泛而谈，指出可能的思维误区
3. 关联考点要准确对应软考大纲的知识体系
4. 语言简洁专业但不过于学术化，适合备考者阅读
5. 拓展延伸要有实际价值，帮助建立知识网络`;
}

/**
 * 构建用户消息（包含题目信息）
 */
export function buildUserMessage(input: ExplainPromptInput): string {
  const { questionContent, correctAnswer, userAnswer, knowledgeArea, difficulty, year } = input;

  const parts = [
    `请对以下软考综合知识题目进行深度解析：`,
    ``,
    `【知识领域】${knowledgeArea}`,
    `【难度】${'★'.repeat(difficulty)}${'☆'.repeat(5 - difficulty)}`,
    ...(year ? [`【年份】${year}年真题`] : []),
    `【正确答案】${correctAnswer}`,
    ...(userAnswer ? [`【用户答案】${userAnswer}`, `【判定】${userAnswer === correctAnswer ? '回答正确 ✅' : '回答错误 ❌'}`] : []),
    ``,
    `【题目内容】`,
    `${questionContent}`,
    ...(userAnswer && userAnswer !== correctAnswer
      ? ['', '注意：用户回答错误，请在errorAnalysis中详细分析错误原因。']
      : ['']
    ),
  ];

  return parts.join('\n');
}
