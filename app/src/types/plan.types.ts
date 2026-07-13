/**
 * 备考计划类型定义
 */

/** 考试类型 */
export type ExamType = '信息系统项目管理师' | 'PMP' | '系统集成项目管理工程师';

/** 学习目标 */
export type LearningGoal = 'PASS' | 'HIGH_SCORE';

/** 用户备考偏好 */
export interface UserPreference {
  id: string;
  examType: ExamType;
  targetDate?: string;
  availableMinutesPerDay: number;
  weakAreas: string[];
  learningGoal: LearningGoal;
  onboardingCompleted: boolean;
}

/** 保存偏好请求 */
export interface SavePreferenceRequest {
  examType: string;
  targetDate?: string;
  availableMinutesPerDay: number;
  weakAreas: string[];
  learningGoal: string;
}

/** 任务类型 */
export type TaskType = 'STUDY' | 'PRACTICE' | 'REVIEW';

/** 反馈类型 */
export type FeedbackType = 'TOO_EASY' | 'TOO_HARD' | 'JUST_RIGHT';

/** 学习任务 */
export interface StudyTask {
  id: string;
  planId: string;
  type: TaskType;
  title: string;
  description?: string;
  chapterId?: string;          // 后端知识领域ID（如 INTEGRATION），用于Quiz路由匹配
  knowledgeArea?: string;      // 知识领域中文名（如 整合管理），用于展示
  estimatedMinutes: number;
  questionCount: number;
  completed: boolean;
  completedAt?: string;
  actualMinutes?: number;
  feedback?: FeedbackType;
  order: number;
}

/** 学习计划 */
export interface StudyPlan {
  id: string;
  userId: string;
  date: string;
  status: 'ACTIVE' | 'COMPLETED' | 'PARTIAL';
  overview?: string;
  focusTip?: string;
  totalEstimatedMinutes: number;
  completedTaskCount: number;
  totalTaskCount: number;
  tasks: StudyTask[];
}

/** 任务类型中文映射 */
export const TaskTypeLabel: Record<TaskType, string> = {
  STUDY: '学习',
  PRACTICE: '练习',
  REVIEW: '复习',
};

/** 任务类型图标 */
export const TaskTypeIcon: Record<TaskType, string> = {
  STUDY: '📖',
  PRACTICE: '✏️',
  REVIEW: '🔄',
};

/** 反馈类型中文映射 */
export const FeedbackLabel: Record<FeedbackType, string> = {
  TOO_EASY: '太简单',
  TOO_HARD: '太难',
  JUST_RIGHT: '刚好',
};

/** 知识领域选项（供引导页选择） */
export const KNOWLEDGE_AREAS = [
  '整合管理', '范围管理', '进度管理', '成本管理', '质量管理',
  '资源管理', '沟通管理', '风险管理', '采购管理', '干系人管理',
];

/** 考试类型选项 */
export const EXAM_TYPES: ExamType[] = [
  '信息系统项目管理师',
  'PMP',
  '系统集成项目管理工程师',
];

/** 每日学习时间选项（分钟） */
export const STUDY_TIME_OPTIONS = [
  { label: '30分钟', value: 30 },
  { label: '45分钟', value: 45 },
  { label: '60分钟', value: 60 },
  { label: '90分钟', value: 90 },
  { label: '120分钟', value: 120 },
  { label: '150分钟', value: 150 },
  { label: '180分钟', value: 180 },
];
