import pino from 'pino';

/**
 * 日志工具 - 使用pino高性能日志库
 * 支持JSON输出，便于ELK等日志平台采集
 */

const logger = pino({
  transport: process.env.NODE_ENV === 'development'
    ? { target: 'pino-pretty', options: { colorize: true, translateTime: 'SYS:yyyy-mm-dd HH:MM:ss' } }
    : undefined,
  level: process.env.LOG_LEVEL || 'info',
  base: { app: 'wushi-server' },
});

export { logger };
export default logger;

/**
 * 快捷日志方法
 */
export const log = {
  info: (msg: string, data?: object) => logger.info(data || {}, msg),
  warn: (msg: string, data?: object) => logger.warn(data || {}, msg),
  error: (msg: string, err?: Error | unknown) => logger.error(err instanceof Error ? err : {}, msg),
  debug: (msg: string, data?: object) => logger.debug(data || {}, msg),
};
