/**
 * 会员支付API服务
 */
import apiClient from './apiClient';

export const membershipService = {
  /** GET /api/membership/status - 会员状态(类型/到期/试用) */
  getStatus: () => apiClient.get('/api/membership/status'),

  /** GET /api/membership/plans - 套餐列表+权益对比表 */
  getPlans: () => apiClient.get('/api/membership/plans'),

  /** POST /api/membership/orders - 创建订单 {planId, payMethod} */
  createOrder: (body: { planId: string; payMethod: 'wechat'|'alipay' }) =>
    apiClient.post('/api/membership/orders', body),

  /** GET /api/membership/orders/:orderNo - 订单状态查询 */
  getOrderStatus: (orderNo: string) => apiClient.get(`/api/membership/orders/${orderNo}`),

  /** POST /api/membership/trial/activate - 激活3天试用 */
  activateTrial: () => apiClient.post('/api/membership/trial/activate'),
};

export default membershipService;
