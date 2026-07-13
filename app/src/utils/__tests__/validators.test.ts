import {
  isValidPhone,
  isValidSmsCode,
  getPhoneError,
  getSmsCodeError,
} from '../validators';

describe('validators', () => {
  describe('isValidPhone', () => {
    it('正确格式 13800138000 应返回 true', () => {
      expect(isValidPhone('13800138000')).toBe(true);
    });

    it('正确格式 19912345678 应返回 true', () => {
      expect(isValidPhone('19912345678')).toBe(true);
    });

    it('155 开头也应返回 true', () => {
      expect(isValidPhone('15512345678')).toBe(true);
    });

    it('120 开头（非手机号）应返回 false', () => {
      expect(isValidPhone('12012345678')).toBe(false);
    });

    it('11位以下应返回 false', () => {
      expect(isValidPhone('1380013800')).toBe(false);
    });

    it('11位以上应返回 false', () => {
      expect(isValidPhone('138001380001')).toBe(false);
    });

    it('含字母应返回 false', () => {
      expect(isValidPhone('1380013800a')).toBe(false);
    });

    it('空字符串应返回 false', () => {
      expect(isValidPhone('')).toBe(false);
    });
  });

  describe('isValidSmsCode', () => {
    it('6位数字应返回 true', () => {
      expect(isValidSmsCode('123456')).toBe(true);
    });

    it('5位数字应返回 false', () => {
      expect(isValidSmsCode('12345')).toBe(false);
    });

    it('7位数字应返回 false', () => {
      expect(isValidSmsCode('1234567')).toBe(false);
    });

    it('含字母应返回 false', () => {
      expect(isValidSmsCode('12a456')).toBe(false);
    });

    it('空字符串应返回 false', () => {
      expect(isValidSmsCode('')).toBe(false);
    });
  });

  describe('getPhoneError', () => {
    it('空值应返回"请输入手机号"', () => {
      expect(getPhoneError('')).toBe('请输入手机号');
    });

    it('错误格式应返回提示', () => {
      expect(getPhoneError('123')).toBe('请输入正确的11位手机号');
    });

    it('正确格式应返回 null', () => {
      expect(getPhoneError('13800138000')).toBeNull();
    });
  });

  describe('getSmsCodeError', () => {
    it('空值应返回"请输入验证码"', () => {
      expect(getSmsCodeError('')).toBe('请输入验证码');
    });

    it('不足6位应返回提示', () => {
      expect(getSmsCodeError('123')).toBe('请输入6位数字验证码');
    });

    it('正确格式应返回 null', () => {
      expect(getSmsCodeError('654321')).toBeNull();
    });
  });
});
