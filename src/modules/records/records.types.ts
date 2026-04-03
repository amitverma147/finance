import { Record } from '../../database/schema/records.schema.js';
import { RecordType, RecordCategory } from '../../common/types/common.types.js';

export interface RecordFilters {
  userId?: string;
  type?: RecordType;
  category?: RecordCategory;
  startDate?: Date;
  endDate?: Date;
  minAmount?: number;
  maxAmount?: number;
  search?: string;
}

export interface RecordSorting {
  sortBy: 'date' | 'amount' | 'createdAt';
  sortOrder: 'asc' | 'desc';
}

export interface RecordListItem extends Omit<Record, 'deletedAt'> {}