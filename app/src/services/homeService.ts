/**
 * 首页API服务
 */
import apiClient from './apiClient';

export const homeService = {
  /** GET /api/home/dashboard - 首页数据聚合(问候语+四宫格统计+三科入口状态) */
  getDashboard: () => apiClient.get('/api/home/dashboard'),
};

export default homeService;
