import {
  formatDate,
  formatPercent,
  formatNumber,
  formatDuration,
  truncateText,
  maskPhone,
} from '../formatters';

describe('formatters', () => {
  describe('formatDate', () => {
    it('full 格式应包含年月日时分', () => {
      const result = formatDate('2025-06-15T10:30:00', 'full');
      expect(result).toContain('2025');
      expect(result).toContain('06');
      expect(result).toContain('15');
    });

    it('date 格式应返回 MM/DD', () => {
      const result = formatDate('2025-06-15', 'date');
      expect(result).toContain('06');
      expect(result).toContain('15');
    });

    it('relative 今天', () => {
      const today = new Date();
      today.setHours(today.getHours() - 1); // 1小时前
      const result = formatDate(today.toISOString(), 'relative');
      expect(result).toBe('今天');
    });

    it('relative 昨天', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const result = formatDate(yesterday.toISOString(), 'relative');
      expect(result).toBe('昨天');
    });
  });

  describe('formatPercent', () => {
    it('默认 0 小数位', () => {
      expect(formatPercent(85.67)).toBe('86%');
    });

    it('指定 2 小数位', () => {
      expect(formatPercent(85.67, 2)).toBe('85.67%');
    });

    it('0 应为 0%', () => {
      expect(formatPercent(0)).toBe('0%');
    });
  });

  describe('formatNumber', () => {
    it('小于 10000 直接显示', () => {
      expect(formatNumber(5200)).toBe('5,200');
    });

    it('大于等于 10000 应显示万', () => {
      expect(formatNumber(12345)).toBe('1.2万');
    });

    it('正好 10000 应显示 1.0万', () => {
      expect(formatNumber(10000)).toBe('1.0万');
    });
  });

  describe('formatDuration', () => {
    it('小于 60 秒', () => {
      expect(formatDuration(45)).toBe('45秒');
    });

    it('正好 60 秒', () => {
      expect(formatDuration(60)).toBe('1分钟');
    });

    it('有余数', () => {
      expect(formatDuration(125)).toBe('2分5秒');
    });
  });

  describe('truncateText', () => {
    it('不超出长度原样返回', () => {
      expect(truncateText('hello', 10)).toBe('hello');
    });

    it('超出长度应截断加省略号', () => {
      expect(truncateText('hello world !!', 8)).toBe('hello wo...');
    });

    it('刚好等于长度应不截断', () => {
      expect(truncateText('1234567890', 10)).toBe('1234567890');
    });
  });

  describe('maskPhone', () => {
    it('应隐藏中间 4 位', () => {
      expect(maskPhone('13800138000')).toBe('138****8000');
    });

    it('11 位以下应尽量处理', () => {
      expect(maskPhone('1380013800')).toBe('1380013800'); // 正则不匹配不替换
    });
  });
});
