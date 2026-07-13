import express from 'express';
import cors from 'cors';
import { serverConfig } from './config/index.js';
import { errorHandler } from './middleware/errorHandler.js';

// 导入路由模块
import quizRoutes from './routes/quiz.routes.js';
import errorRoutes from './routes/error.routes.js';
import aiRoutes from './routes/ai.routes.js';
import homeRoutes from './routes/home.routes.js';

// Week 4: 已实现的模块
import membershipRoutes from './routes/membership.routes.js';
import paymentRoutes from './routes/payment.routes.js';

// 认证与用户模块
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';

/**
 * Express应用入口
 * 配置中间件、注册路由、启动HTTP服务
 */
const app = express();

// ============================================
// 基础中间件
// ============================================
// CORS 白名单 — 开发 + 生产域名
const corsOrigins: string[] = [
  'http://localhost:8081',
  'exp://localhost:8081',
];
// 生产环境从环境变量注入（逗号分隔），如 CORS_ORIGINS=https://your-domain.com,https://admin.your-domain.com
if (process.env.CORS_ORIGINS) {
  corsOrigins.push(...process.env.CORS_ORIGINS.split(',').map(s => s.trim()));
}
app.use(cors({
  origin: corsOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// 请求日志（开发环境）
if (serverConfig.nodeEnv === 'development') {
  app.use((req, _res, next) => {
    console.log(`[API] ${new Date().toISOString()} ${req.method} ${req.path}`);
    next();
  });
}

// ============================================
// 健康检查端点
// ============================================
app.get('/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: '0.1.0',
      env: serverConfig.nodeEnv,
    },
  });
});

// ============================================
// API路由
// ============================================
// Week 1-3: 已实现的模块
app.use('/api/quizzes', quizRoutes);           // ✅ 刷题核心（章节+题目+提交判分）
app.use('/api/errors', errorRoutes);            // ✅ 错题本CRUD
app.use('/api/ai', aiRoutes);                  // ✅ AI深度解析(SSE流式)
app.use('/api/home', homeRoutes);              // ✅ 首页数据聚合

// Week 4: 已实现的模块
app.use('/api/membership', membershipRoutes);   // ✅ 会员(套餐/订单/试用)
app.use('/api/payments', paymentRoutes);          // ✅ 支付回调(微信/支付宝)

// 认证与用户
app.use('/api/auth', authRoutes);          // 验证码发送、登录/注册、Token刷新、登出
app.use('/api/users', userRoutes);         // 用户信息、学习统计

// 千人千面AI备考计划
import planRoutes from './routes/plan.routes.js';
app.use('/api/plans', planRoutes);         // 偏好设置、计划生成、打卡、反馈

// ============================================
// 404处理
// ============================================
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    code: 'NOT_FOUND',
    message: '请求的接口不存在',
  });
});

// ============================================
// 全局错误处理
// ============================================
app.use(errorHandler);

export default app;
