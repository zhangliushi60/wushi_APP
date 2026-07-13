/**
 * 设计系统Token - 无师APP
 * 基于腾讯系克制设计语言（微信/腾讯文档风格）
 */

// ============================================
// 色彩系统
// ============================================
export const Colors = {
  // 主色调
  primary: {
    green: '#07C160',   // 微信绿 — 正向反馈/正确/通过/支付按钮
    blue: '#006EFF',    // 腾讯蓝 — AI标识/选中态/主操作/链接
    orange: '#FA9D3B',  // 暖橙 — 学习激励/连击火焰/限时优惠/警告
  },

  // 功能色
  functional: {
    success: '#07C160',
    error: '#FA5151',
    warning: '#FA9D3B',
    info: '#006EFF',
  },

  // 背景色
  background: {
    page: '#F7F7F7',   // 页面底灰
    card: '#FFFFFF',   // 卡片白
    input: '#F5F5F5',  // 输入框背景
    overlay: 'rgba(0,0,0,0.45)', // 遮罩层
  },

  // 文字色
  text: {
    primary: '#191919',   // 一级标题
    secondary: '#353535', // 正文
    tertiary: '#888888', // 辅助信息/占位符
    quaternary: '#B2B2B2',// 禁用态/弱化文字
    inverse: '#FFFFFF',  // 反白文字(深色背景上)
  },

  // 分割线
  border: {
    light: 'rgba(0,0,0,0.06)',
    default: 'rgba(0,0,0,0.10)',
    strong: 'rgba(0,0,0,0.18)',
  },
} as const;

// ============================================
// 字体系统
// ============================================
export const Typography = {
  fontFamily: {
    regular: 'PingFang SC',
    medium: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: 'Menlo, Monaco, monospace',
  },

  fontSize: {
    xs: 11,    // 极小文字
    sm: 13,   // 辅助文字
    md: 15,   // 正文
    lg: 16,   // 副标题
    xl: 20,   // 标题
    xxl: 24,  // 大标题
    xxxl: 32, // 特大标题（评分数字等）
  },

  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },

  lineHeight: {
    tight: 1.15,
    normal: 1.4,
    relaxed: 1.6,
  },
} as const;

// ============================================
// 间距系统（基于4pt网格）
// ============================================
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  xxxxl: 40,
  xxxxxl: 48,
  xxxxxxl: 56,
  xxxxxxxl: 64,
} as const;

// ============================================
// 圆角系统
// ============================================
export const BorderRadius = {
  xs: 4,    // 标签/输入框内圆角
  sm: 8,    // 按钮/选项卡
  md: 12,   // 卡片容器
  lg: 16,   // 弹窗/面板
  xl: 20,   // 浮窗底部
  full: 9999, // 全圆角（头像/胶囊按钮）
} as const;

// ============================================
// 阴影系统
// ============================================
export const Shadows = {
  xs: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3, elevation: 1 },
  sm: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  md: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 4 },
  lg: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 24, elevation: 8 },
} as const;

// ============================================
// 十大知识领域配色映射
// ============================================
export const KnowledgeAreaColors = {
  '整合管理': '#07C160',     // 绿
  '范围管理': '#006EFF',     // 蓝
  '进度管理': '#FA9D3B',     // 橙
  '成本管理': '#9B59B6',     // 紫
  '质量管理': '#E74C3C',     // 红
  '资源管理': '#1ABC9C',     // 青
  '沟通管理': '#3498DB',     // 天蓝
  '风险管理': '#E67E22',     // 深橙
  '采购管理': '#2ECC71',     // 浅绿
  '干系人管理': '#9B59B6',   // 紫（与成本区分用深浅）
} as const;

// ============================================
// 统一主题对象（兼容各Screen层级的扁平化访问）
// ============================================
export const theme = {
  colors: {
    // 主色调 — primary 扁平化为蓝色
    primary: Colors.primary.blue,
    primaryBlue: Colors.primary.blue,
    primaryGreen: Colors.primary.green,
    primaryOrange: Colors.primary.orange,
    // 功能色
    success: Colors.functional.success,
    danger: Colors.functional.error,
    warning: Colors.functional.warning,
    info: Colors.functional.info,
    // 背景
    background: Colors.background.page,
    card: Colors.background.card,
    fillLight: '#F5F5F5',
    successLight: 'rgba(7, 193, 96, 0.1)',
    dangerLight: 'rgba(250, 81, 81, 0.1)',
    // 文字
    textPrimary: Colors.text.primary,
    textSecondary: Colors.text.secondary,
    textTertiary: Colors.text.tertiary,
    textQuaternary: Colors.text.quaternary,
    textInverse: Colors.text.inverse,
    // 分割线
    border: Colors.border.default,
    borderLight: Colors.border.light,
    divider: Colors.border.light,
  },
  spacing: Spacing,
  typography: Typography,
  borderRadius: BorderRadius,
  shadows: Shadows,
};
