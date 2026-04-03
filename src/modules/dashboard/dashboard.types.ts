import { RecordType, RecordCategory } from '../../common/types/common.types.js';

export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  transactionCount: number;
  period: {
    startDate: string | null;
    endDate: string | null;
  };
}

export interface CategoryBreakdown {
  category: RecordCategory;
  total: number;
  count: number;
  percentage: number;
}

export interface CategoryBreakdownResponse {
  type: RecordType | 'all';
  categories: CategoryBreakdown[];
  total: number;
}

export interface TrendDataPoint {
  period: string;
  income: number;
  expenses: number;
  net: number;
  date: string;
}

export interface TrendsResponse {
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  data: TrendDataPoint[];
}

export interface RecentActivityItem {
  id: string;
  amount: number;
  type: RecordType;
  category: RecordCategory;
  description: string;
  date: string;
  createdAt: string;
}