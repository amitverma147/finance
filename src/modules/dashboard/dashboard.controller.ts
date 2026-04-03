import { Response, NextFunction } from 'express';
import { DashboardService } from './dashboard.service.js';
import { ResponseUtil } from '../../common/utils/response.util.js';
import { AuthRequest } from '../../common/types/common.types.js';
import {
  GetSummaryQuery,
  GetCategoryBreakdownQuery,
  GetTrendsQuery,
  GetRecentActivityQuery,
} from './dashboard.schema.js';

export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  getSummary = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query: GetSummaryQuery = req.query as any;
      const summary = await this.dashboardService.getFinancialSummary(req.user!.id, query);
      ResponseUtil.success(res, summary);
    } catch (error) {
      next(error);
    }
  };

  getCategoryBreakdown = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const query: GetCategoryBreakdownQuery = req.query as any;
      const breakdown = await this.dashboardService.getCategoryBreakdown(req.user!.id, query);
      ResponseUtil.success(res, breakdown);
    } catch (error) {
      next(error);
    }
  };

  getTrends = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query: GetTrendsQuery = req.query as any;
      const trends = await this.dashboardService.getTrends(req.user!.id, query);
      ResponseUtil.success(res, trends);
    } catch (error) {
      next(error);
    }
  };

  getRecentActivity = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const query: GetRecentActivityQuery = req.query as any;
      const activity = await this.dashboardService.getRecentActivity(req.user!.id, query);
      ResponseUtil.success(res, activity);
    } catch (error) {
      next(error);
    }
  };
}