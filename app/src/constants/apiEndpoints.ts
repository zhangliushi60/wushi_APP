/**
 * API端点URL常量
 * 所有后端接口地址统一在此管理
 */
const BASE_URL = __DEV__ ? 'http://localhost:3000' : 'https://api.wushi-app.com';

export const ApiEndpoints = {
  base: BASE_URL,

  // 认证相关
  auth: {
    sendCode: '/api/auth/sms/send-code',
    login: '/api/auth/login',
    refresh: '/api/auth/refresh-token',
    logout: '/api/auth/logout',
  },

  // 用户相关
  users: {
    profile: '/api/users/profile',
    updateProfile: '/api/users/profile',
    stats: '/api/users/stats',
  },

  // 题库+刷题相关
  quizzes: {
    chapters: '/api/quizzes/chapters',
    questionList: '/api/quizzes/questions',
    submitAnswer: '/api/quizzes/answers',
    basicExplanation: '/api/quizzes/explanations/:id/basic',
    progress: '/api/quizzes/progress',
    favorites: '/api/quizzes/favorites',
  },

  // AI解析
  ai: {
    explain: '/api/ai/explain',
    checkCache: '/api/ai/cache',  // GET ?questionId=xxx 检查是否有缓存
  },

  // 错题本
  errors: {
    list: '/api/errors',
    groupByArea: '/api/errors/grouped',
    markMastered: '/api/errors/:id/master',
    delete: '/api/errors/:id',
  },

  // 会员
  membership: {
    info: '/api/membership/info',
    plans: '/api/membership/plans',
  },

  // 支付
  payments: {
    createOrder: '/api/payments/orders',
    wechatCallback: '/api/payments/wechat/callback',
    alipayCallback: '/api/payments/alipay/callback',
    orderStatus: '/api/payments/orders/:id',
  },
};
