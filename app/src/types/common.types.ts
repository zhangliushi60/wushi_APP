/**
 * TypeScript 类型定义 - 通用类型
 */

/** 统一API响应格式 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  code?: string;
  message?: string;
  data?: T;
}

/** 分页请求 */
export interface PaginationParams {
  page: number;
  pageSize: number;
}

/** 分页响应 */
export interface PaginatedResponse<T> {
  list: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

/** 错题本条目 */
export interface ErrorBookItem {
  id: string;
  questionId: string;
  question: {
    id: string;
    content: { stem: string };
    answer: string;
    knowledgeArea: string;
  };
  knowledgeArea: string;
  wrongCount: number;
  status: 'ACTIVE' | 'MASTERED';
  lastReviewedAt: string | null;
  createdAt: string;
}

/** 错题分组聚合 */
export interface ErrorBookGroup {
  knowledgeArea: string;
  count: number;
  accuracyRate: number;
  items: ErrorBookItem[];
}

/** 订单信息 */
export interface OrderInfo {
  id: string;
  orderNo: string;
  plan: 'MONTHLY';
  amount: number;
  payMethod: 'WECHAT' | 'ALIPAY' | null;
  status: 'PENDING' | 'PAID' | 'FAIL' | 'REFUNDED';
  paidAt: string | null;
  createdAt: string;
}
