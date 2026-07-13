/**
 * TypeScript 类型定义 - AI解析模块
 */

/** AI解析请求 */
export interface AIExplainRequest {
  questionId: string;
  userAnswer?: string;       // 可选，传入用户答案可生成错误归因
}

/** AI解析响应（SSE流式） */
export interface AIExplainStreamEvent {
  type: 'start' | 'chunk' | 'done' | 'error';
  data?: string;             // 流式文本片段
  error?: string;
  model?: string;
  confidence?: number;       // 0-1可信度
  cacheHit?: boolean;         // 是否命中缓存
}

/** 完整AI解析结果 */
export interface AIExplanation {
  questionId: string;
  content: {
    stepByStep: string[];      // 步骤拆解
    errorAnalysis?: string;     // 错误归因（用户答错时）
    relatedKnowledge: string[]; // 关联考点
    extensionTip: string;       // 拓展提示
  };
  model: string;
  confidence: number;
  cacheHit: boolean;
}

/** 免费预览响应（402时返回） */
export interface MembershipRequiredResponse {
  code: 'MEMBERSHIP_REQUIRED';
  feature: string;
  memberType: string;
  previewLines: string;        // 预览前N行内容
  upgradeUrl: string;
}
