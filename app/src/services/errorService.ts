/**
 * 错题本API服务
 * 
 * 封装错题本的HTTP请求：
 * - 获取概览统计
 * - 按领域分组列表
 * - 标记已掌握
 * - 删除单条
 * - 清空已掌握
 */
import apiClient from './apiClient';

export const errorService = {
  /**
   * GET /api/errors/overview
   */
  getOverview: () => apiClient.get('/api/errors/overview'),

  /**
   * GET /api/errors?status=ACTIVE&areaFilter=INTEGRATION&page=1&pageSize=20
   */
  getErrorList: (params: {
    status?: 'ACTIVE' | 'MASTERED' | 'ALL';
    areaFilter?: string;
    page?: number;
    pageSize?: number;
  } = {}) => apiClient.get('/api/errors', { params }),

  /**
   * PATCH /api/errors/:id/master
   */
  markAsMastered: (errorId: string) => apiClient.patch(`/api/errors/${errorId}/master`),

  /**
   * DELETE /api/errors/:id
   */
  deleteError: (errorId: string) => apiClient.delete(`/api/errors/${errorId}`),

  /**
   * DELETE /api/errors/mastered/clear
   */
  clearMasteredErrors: () => apiClient.delete('/api/errors/mastered/clear'),
};

export default errorService;
