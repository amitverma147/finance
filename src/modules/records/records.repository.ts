import { eq, and, isNull, gte, lte, between, or, ilike, sql, desc, asc } from 'drizzle-orm';
import { Database } from '../../database/db.js';
import { records } from '../../database/schema/index.js';
import { NewRecord, Record } from '../../database/schema/records.schema.js';
import { RecordFilters, RecordSorting } from './records.types.js';
import { PaginationParams } from '../../common/types/common.types.js';

export class RecordsRepository {
  constructor(private db: Database) {}

  async create(data: NewRecord): Promise<Record> {
    const [record] = await this.db.insert(records).values(data).returning();
    return record;
  }

  async findById(id: string): Promise<Record | undefined> {
    const [record] = await this.db
      .select()
      .from(records)
      .where(and(eq(records.id, id), isNull(records.deletedAt)));
    return record;
  }

  async findAll(
    filters: RecordFilters,
    sorting: RecordSorting,
    pagination: PaginationParams
  ): Promise<{ records: Record[]; total: number }> {
    const conditions = [isNull(records.deletedAt)];

    // Apply filters
    if (filters.userId) {
      conditions.push(eq(records.userId, filters.userId));
    }

    if (filters.type) {
      conditions.push(eq(records.type, filters.type));
    }

    if (filters.category) {
      conditions.push(eq(records.category, filters.category));
    }

    if (filters.startDate && filters.endDate) {
      conditions.push(between(records.date, filters.startDate, filters.endDate));
    } else if (filters.startDate) {
      conditions.push(gte(records.date, filters.startDate));
    } else if (filters.endDate) {
      conditions.push(lte(records.date, filters.endDate));
    }

    if (filters.minAmount !== undefined) {
      conditions.push(gte(records.amount, filters.minAmount.toString()));
    }

    if (filters.maxAmount !== undefined) {
      conditions.push(lte(records.amount, filters.maxAmount.toString()));
    }

    if (filters.search) {
      conditions.push(
        or(
          ilike(records.description, `%${filters.search}%`),
          ilike(records.notes, `%${filters.search}%`)
        )!
      );
    }

    // Get total count
    const [{ count }] = await this.db
      .select({ count: sql<number>`count(*)::int` })
      .from(records)
      .where(and(...conditions));

    // Determine sort column
    let sortColumn;
    switch (sorting.sortBy) {
      case 'amount':
        sortColumn = records.amount;
        break;
      case 'createdAt':
        sortColumn = records.createdAt;
        break;
      case 'date':
      default:
        sortColumn = records.date;
        break;
    }

    // Get paginated records
    const recordsList = await this.db
      .select()
      .from(records)
      .where(and(...conditions))
      .orderBy(sorting.sortOrder === 'asc' ? asc(sortColumn) : desc(sortColumn))
      .limit(pagination.limit)
      .offset((pagination.page - 1) * pagination.limit);

    return {
      records: recordsList,
      total: count,
    };
  }

  async update(id: string, data: Partial<Record>): Promise<Record | undefined> {
    const [updatedRecord] = await this.db
      .update(records)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(records.id, id), isNull(records.deletedAt)))
      .returning();
    return updatedRecord;
  }

  async softDelete(id: string): Promise<Record | undefined> {
    const [deletedRecord] = await this.db
      .update(records)
      .set({ deletedAt: new Date() })
      .where(and(eq(records.id, id), isNull(records.deletedAt)))
      .returning();
    return deletedRecord;
  }
}