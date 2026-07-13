/**
 * 认证事件总线
 * 用于 apiClient 在 Token 刷新失败时通知导航层跳转登录页
 */
type LogoutHandler = (reason?: string) => void;

class AuthEventBus {
  private listeners: LogoutHandler[] = [];

  /** 注册登出事件监听，返回取消注册函数 */
  onLogout(handler: LogoutHandler): () => void {
    this.listeners.push(handler);
    return () => {
      this.listeners = this.listeners.filter(h => h !== handler);
    };
  }

  /** 触发登出事件（由 apiClient 调用）
   * @param reason 登出原因，可被UI层展示给用户
   */
  emitLogout(reason?: string): void {
    this.listeners.forEach(h => {
      try { h(reason); } catch { /* 忽略单个 handler 异常 */ }
    });
  }
}

export const authEvents = new AuthEventBus();
