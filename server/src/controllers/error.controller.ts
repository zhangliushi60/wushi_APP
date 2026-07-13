import { Request, Response } from 'express';
import ErrorService from '../services/error.service';
import logger from '../lib/logger';

export class ErrorController {
  /**
   * GET /api/errors/overview - 错题本概览
   */
  getOverview = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    try {
      const overview = await ErrorService.getOverview(userId);
      res.json({ code: 200, data: overview });
    } catch (error: any) {
      logger.error('获取错题概览失败', error);
      res.status(500).json({ code: 500, message: error.message || '服务器错误' });
    }
  };

  /**
   * GET /api/errors?status=ACTIVE&areaFilter=INTEGRATION&page=1&pageSize=20
   */
  getGroupedList = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { status = 'ACTIVE', areaFilter, page = '1', pageSize = '20' } = req.query;
    try {
      const result = await ErrorService.getGroupedList(userId, {
        status: status as any,
        areaFilter: areaFilter as string | undefined,
        page: parseInt(page as string),
        pageSize: parseInt(pageSize as string),
      });
      res.json({ code: 200, data: result });
    } catch (error: any) {
      logger.error('获取错题列表失败', error);
      res.status(500).json({ code: 500, message: error.message || '服务器错误' });
    }
  };

  /**
   * PATCH /api/errors/:id/master - 标记已掌握
   */
  markAsMastered = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params;
    try {
      const result = await ErrorService.markAsMastered(userId, id);
      res.json({ code: 200, data: result });
    } catch (error: any) {
      logger.error('标记掌握失败', error);
      if (error.message === '错题记录不存在') {
        res.status(404).json({ code: 404, message: error.message });
      } else {
        res.status(500).json({ code: 500, message: error.message || '服务器错误' });
      }
    }
  };

  /**
   * DELETE /api/errors/:id - 删除单条错题
   */
  deleteError = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { id } = req.params;
    try {
      const result = await ErrorService.deleteError(userId, id);
      res.json({ code: 200, data: result });
    } catch (error: any) {
      logger.error('删除错题失败', error);
      if (error.message === '错题记录不存在') {
        res.status(404).json({ code: 404, message: error.message });
      } else {
        res.status(500).json({ code: 500, message: error.message || '服务器错误' });
      }
    }
  };

  /**
   * DELETE /api/errors/mastered/clear - 清空已掌握
   */
  clearMasteredErrors = async (req: Request, res: Response) => {
    const userId = req.user!.id;
    try {
      const result = await ErrorService.clearMasteredErrors(userId);
      res.json({ code: 200, data: result });
    } catch (error: any) {
      logger.error('清空已掌握失败', error);
      res.status(500).json({ code: 500, message: error.message || '服务器错误' });
    }
  };
}
