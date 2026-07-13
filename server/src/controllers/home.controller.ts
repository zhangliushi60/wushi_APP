/**
 * 首页数据聚合控制器
 * 
 * 聚合多个维度的统计数据：
 * - 今日答题数 / 正确率
 * - 累计总题数
 * - 本周连续学习天数
 * - 错题本统计
 * - 三科入口状态（综合知识可点击，案例/论文占位）
 */
import { Request, Response } from 'express';
import { homeService } from '../services/home.service.js';

export class HomeController {

  /**
   * GET /api/home/dashboard - 获取首页数据
   */
  getDashboard = async (req: Request, res: Response) => {
    const userId = req.user!.id;

    try {
      const data = await homeService.getDashboard(userId);

      res.json({ code: 200, data });
    } catch (error: any) {
      console.error('获取首页数据失败:', error);
      res.status(500).json({ code: 500, message: error.message || '服务器错误' });
    }
  };
}
