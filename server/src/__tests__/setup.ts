// 全局 Mock: 阻止 dotenv.config() 加载 .env 文件污染测试环境
import { vi } from 'vitest';

vi.mock('dotenv', () => ({
  default: {
    config: vi.fn(() => ({ parsed: {} })),
  },
}));

// 设置测试必需的环境变量
process.env.NODE_ENV = 'development';
process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'test-access-secret-32chars-long-!!';
process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'test-refresh-secret-32chars-long-!!';
