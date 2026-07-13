import app from './app.js';
import { serverConfig, aiConfig, redisConfig } from './config/index.js';

/**
 * HTTP服务启动入口
 */
async function startServer() {
  try {
    const port = serverConfig.port;
    
    app.listen(port, () => {
      console.log('');
      console.log('========================================');
      console.log('  无师APP后端服务已启动');
      console.log(`  端口: http://localhost:${port}`);
      console.log(`  环境: ${serverConfig.nodeEnv}`);
      console.log(`  健康检查: http://localhost:${port}/health`);
      console.log('========================================');
      
      // AI 配置诊断
      if (aiConfig.deepseek.apiKey) {
        console.log(`  AI: DeepSeek (${aiConfig.deepseek.model})`);
      } else {
        console.warn('  AI: 未配置 DEEPSEEK_API_KEY，AI解析不可用');
      }

      
      // Redis 诊断
      console.log(`  Redis: ${redisConfig.url}`);
      
      console.log('========================================');
      console.log('');
    });

    // 优雅关闭
    process.on('SIGTERM', () => {
      console.log('[SERVER] 收到SIGTERM信号，正在关闭...');
      process.exit(0);
    });
    
    process.on('SIGINT', () => {
      console.log('[SERVER] 收到SIGINT信号，正在关闭...');
      process.exit(0);
    });
    
  } catch (error) {
    console.error('[SERVER] 启动失败:', error);
    process.exit(1);
  }
}

startServer();
