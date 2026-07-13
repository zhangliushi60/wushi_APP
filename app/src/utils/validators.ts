/**
 * 表单校验工具函数集
 */

/** 校验手机号格式（中国大陆） */
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone);
}

/** 校验验证码格式（6位数字） */
export function isValidSmsCode(code: string): boolean {
  return /^\d{6}$/.test(code);
}

/** 获取手机号校验错误信息 */
export function getPhoneError(phone: string): string | null {
  if (!phone) return '请输入手机号';
  if (!isValidPhone(phone)) return '请输入正确的11位手机号';
  return null;
}

/** 获取验证码校验错误信息 */
export function getSmsCodeError(code: string): string | null {
  if (!code) return '请输入验证码';
  if (!isValidSmsCode(code)) return '请输入6位数字验证码';
  return null;
}
