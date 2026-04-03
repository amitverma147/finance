import { sql, eq, and, gte, lte, between, isNull, desc } from 'drizzle-orm';
import { Database } from '../../database/db.js';
import { records } from '../../database/schema/index.js';
import { RecordType } from '../../common/types/common.types.js';

export class DashboardRepository {
  constructor(private db: Database) {}

  async getSummary(
    userId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<{
    totalIncome: string;
    totalExpenses: string;
    transactionCount: number;
  }> {
    const conditions = [eq(records.userId, userId), isNull(records.deletedAt)];

    if (startDate && endDate) {
      conditions.push(between(records.date, startDate, endDate));
    } else if (startDate) {
      conditions.push(gte(records.date, startDate));
    } else if (endDate) {
      conditions.push(lte(records.date, endDate));
    }

    const [result] = await this.db
      .select({
        totalIncome: sql<string>`COALESCE(SUM(CASE WHEN ${records.type} = ${RecordType.INCOME} THEN ${records.amount}::numeric ELSE 0 END), 0)`,
        totalExpenses: sql<string>`COALESCE(SUM(CASE WHEN ${records.type} = ${RecordType.EXPENSE} THEN ${records.amount}::numeric ELSE 0 END), 0)`,
        transactionCount: sql<number>`COUNT(*)::int`,
      })
      .from(records)
      .where(and(...conditions));

    return result;
  }

  async getCategoryBreakdown(
    userId: string,
    type?: RecordType,
    startDate?: Date,
    endDate?: Date
  ): Promise<
    Array<{
      category: string;
      total: string;
      count: number;
    }>
  > {
    const conditions = [eq(records.userId, userId), isNull(records.deletedAt)];

    if (type) {
      conditions.push(eq(records.type, type));
    }

    if (startDate && endDate) {
      conditions.push(between(records.date, startDate, endDate));
    } else if (startDate) {
      conditions.push(gte(records.date, startDate));
    } else if (endDate) {
      conditions.push(lte(records.date, endDate));
    }

    const result = await this.db
      .select({
        category: records.category,
        total: sql<string>`SUM(${records.amount}::numeric)`,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(records)
      .where(and(...conditions))
      .groupBy(records.category)
      .orderBy(sql`SUM(${records.amount}::numeric) DESC`);

    return result;
  }

  async getTrends(
    userId: string,
    period: 'daily' | 'weekly' | 'monthly' | 'yearly',
    type?: RecordType,
    limit: number = 12
  ): Promise<
    Array<{
      period: string;
      income: string;
      expenses: string;
      date: Date;
    }>
  > {
    const conditions = [eq(records.userId, userId), isNull(records.deletedAt)];

    if (type) {
      conditions.push(eq(records.type, type));
    }

    // Determine date truncation based on period
    let dateTrunc: string;
    switch (period) {
      case 'daily':
        dateTrunc = 'day';
        break;
      case 'weekly':
        dateTrunc = 'week';
        break;
      case 'yearly':
        dateTrunc = 'year';
        break;
      case 'monthly':
      default:
        dateTrunc = 'month';
        break;
    }

    const result = await this.db
      .select({
        period: sql<string>`TO_CHAR(date_trunc('${sql.raw(dateTrunc)}', ${records.date}), 'YYYY-MM-DD')`,
        income: sql<string>`COALESCE(SUM(CASE WHEN ${records.type} = ${RecordType.INCOME} THEN ${records.amount}::numeric ELSE 0 END), 0)`,
        expenses: sql<string>`COALESCE(SUM(CASE WHEN ${records.type} = ${RecordType.EXPENSE} THEN ${records.amount}::numeric ELSE 0 END), 0)`,
        date: sql<Date>`date_trunc('${sql.raw(dateTrunc)}', ${records.date})`,
      })
      .from(records)
      .where(and(...conditions))
      .groupBy(sql`date_trunc('${sql.raw(dateTrunc)}', ${records.date})`)
      .orderBy(sql`date_trunc('${sql.raw(dateTrunc)}', ${records.date}) DESC`)
      .limit(limit);

    return result;
  }

  async getRecentActivity(userId: string, limit: number = 10) {
    const result = await this.db
      .select({
        id: records.id,
        amount: records.amount,
        type: records.type,
        category: records.category,
        description: records.description,
        date: records.date,
        createdAt: records.createdAt,
      })
      .from(records)
      .where(and(eq(records.userId, userId), isNull(records.deletedAt)))
      .orderBy(desc(records.createdAt))
      .limit(limit);

    return result;
  }
}