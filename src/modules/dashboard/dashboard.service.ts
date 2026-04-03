import { DashboardRepository } from './dashboard.repository.js';
import {
  FinancialSummary,
  CategoryBreakdownResponse,
  CategoryBreakdown,
  TrendsResponse,
  TrendDataPoint,
  RecentActivityItem,
} from './dashboard.types.js';
import {
  GetSummaryQuery,
  GetCategoryBreakdownQuery,
  GetTrendsQuery,
  GetRecentActivityQuery,
} from './dashboard.schema.js';
import { RecordCategory, RecordType } from '../../common/types/common.types.js';
import { logger } from '../../config/logger.js';

export class DashboardService {
  constructor(private dashboardRepository: DashboardRepository) {}

  private toISOString(value: Date | string): string {
    if (value instanceof Date) {
      return value.toISOString();
    }

    const parsedDate = new Date(value);

    if (Number.isNaN(parsedDate.getTime())) {
      throw new Error(`Invalid date value: ${value}`);
    }

    return parsedDate.toISOString();
  }

  async getFinancialSummary(userId: string, query: GetSummaryQuery): Promise<FinancialSummary> {
    const startDate = query.startDate ? new Date(query.startDate) : undefined;
    const endDate = query.endDate ? new Date(query.endDate) : undefined;

    const summary = await this.dashboardRepository.getSummary(userId, startDate, endDate);

    const totalIncome = parseFloat(summary.totalIncome);
    const totalExpenses = parseFloat(summary.totalExpenses);
    const netBalance = totalIncome - totalExpenses;

    logger.info('Financial summary generated', {
      userId,
      totalIncome,
      totalExpenses,
      netBalance,
    });

    return {
      totalIncome,
      totalExpenses,
      netBalance,
      transactionCount: summary.transactionCount,
      period: {
        startDate: startDate?.toISOString() || null,
        endDate: endDate?.toISOString() || null,
      },
    };
  }

  async getCategoryBreakdown(
    userId: string,
    query: GetCategoryBreakdownQuery
  ): Promise<CategoryBreakdownResponse> {
    const startDate = query.startDate ? new Date(query.startDate) : undefined;
    const endDate = query.endDate ? new Date(query.endDate) : undefined;

    const breakdown = await this.dashboardRepository.getCategoryBreakdown(
      userId,
      query.type,
      startDate,
      endDate
    );

    // Calculate total for percentage
    const total = breakdown.reduce((sum, item) => sum + parseFloat(item.total), 0);

    // Map to response format with percentages
    const categories: CategoryBreakdown[] = breakdown.map((item) => ({
      category: item.category as RecordCategory,
      total: parseFloat(item.total),
      count: item.count,
      percentage: total > 0 ? (parseFloat(item.total) / total) * 100 : 0,
    }));

    logger.info('Category breakdown generated', {
      userId,
      type: query.type || 'all',
      categoriesCount: categories.length,
      total,
    });

    return {
      type: query.type || 'all',
      categories,
      total,
    };
  }

  async getTrends(userId: string, query: GetTrendsQuery): Promise<TrendsResponse> {
    const trends = await this.dashboardRepository.getTrends(
      userId,
      query.period,
      query.type,
      query.limit
    );

    const data: TrendDataPoint[] = trends.map((item) => ({
      period: item.period,
      income: parseFloat(item.income),
      expenses: parseFloat(item.expenses),
      net: parseFloat(item.income) - parseFloat(item.expenses),
      date: this.toISOString(item.date),
    }));

    // Reverse to show oldest first
    data.reverse();

    logger.info('Trends generated', {
      userId,
      period: query.period,
      dataPoints: data.length,
    });

    return {
      period: query.period,
      data,
    };
  }

  async getRecentActivity(
    userId: string,
    query: GetRecentActivityQuery
  ): Promise<RecentActivityItem[]> {
    const activity = await this.dashboardRepository.getRecentActivity(userId, query.limit);

    const recentActivity: RecentActivityItem[] = activity.map((item) => ({
      id: item.id,
      amount: parseFloat(item.amount),
      type: item.type as RecordType,
      category: item.category as RecordCategory,
      description: item.description || '',
      date: this.toISOString(item.date),
      createdAt: this.toISOString(item.createdAt),
    }));

    logger.info('Recent activity retrieved', {
      userId,
      count: recentActivity.length,
    });

    return recentActivity;
  }
}
