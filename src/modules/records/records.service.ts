import { RecordsRepository } from './records.repository.js';
import { NotFoundError, ForbiddenError } from '../../common/errors/AppError.js';
import { CreateRecordInput, UpdateRecordInput, ListRecordsQuery } from './records.schema.js';
import { RecordListItem } from './records.types.js';
import { PaginationUtil } from '../../common/utils/pagination.util.js';
import { PaginationMeta, UserRole } from '../../common/types/common.types.js';
import { logger } from '../../config/logger.js';

export class RecordsService {
  constructor(private recordsRepository: RecordsRepository) {}

  async createRecord(
    input: CreateRecordInput,
    userId: string,
    userRole: UserRole
  ): Promise<RecordListItem> {
    // Only Analysts and Admins can create records
    if (userRole === UserRole.VIEWER) {
      throw new ForbiddenError('Viewers cannot create records');
    }

    const record = await this.recordsRepository.create({
      userId,
      amount: input.amount.toString(),
      type: input.type,
      category: input.category,
      date: input.date,
      description: input.description,
      notes: input.notes,
      createdBy: userId,
    });

    logger.info(`Record created: ${record.id}`, {
      recordId: record.id,
      userId,
      type: record.type,
      amount: record.amount,
    });

    const { deletedAt, ...recordItem } = record;
    return recordItem;
  }

  async getRecordById(id: string, userId: string, userRole: UserRole): Promise<RecordListItem> {
    const record = await this.recordsRepository.findById(id);
    if (!record) {
      throw new NotFoundError('Record not found');
    }

    // Users can only view their own records, admins can view all
    if (record.userId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenError('You can only view your own records');
    }

    const { deletedAt, ...recordItem } = record;
    return recordItem;
  }

  async listRecords(
    query: ListRecordsQuery,
    userId: string,
    userRole: UserRole
  ): Promise<{ records: RecordListItem[]; meta: PaginationMeta }> {
    const pagination = PaginationUtil.parsePaginationParams(query.page, query.limit);

    const filters = {
      // Non-admins can only see their own records
      userId: userRole === UserRole.ADMIN ? undefined : userId,
      type: query.type,
      category: query.category,
      startDate: query.startDate ? new Date(query.startDate) : undefined,
      endDate: query.endDate ? new Date(query.endDate) : undefined,
      minAmount: query.minAmount,
      maxAmount: query.maxAmount,
      search: query.search,
    };

    const sorting = {
      sortBy: query.sortBy || 'date',
      sortOrder: query.sortOrder || 'desc',
    };

    const { records: recordsList, total } = await this.recordsRepository.findAll(
      filters,
      sorting,
      pagination
    );

    const recordsWithoutDeleted = recordsList.map(({ deletedAt, ...record }) => record);
    const meta = PaginationUtil.createMeta(pagination.page, pagination.limit, total);

    return {
      records: recordsWithoutDeleted,
      meta,
    };
  }

  async updateRecord(
    id: string,
    input: UpdateRecordInput,
    userId: string,
    userRole: UserRole
  ): Promise<RecordListItem> {
    const record = await this.recordsRepository.findById(id);
    if (!record) {
      throw new NotFoundError('Record not found');
    }

    // Users can only update their own records, admins can update all
    if (record.userId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenError('You can only update your own records');
    }

    // Only Analysts and Admins can update records
    if (userRole === UserRole.VIEWER) {
      throw new ForbiddenError('Viewers cannot update records');
    }

    const updateData: any = { ...input, updatedBy: userId };
    if (input.amount !== undefined) {
      updateData.amount = input.amount.toString();
    }

    const updatedRecord = await this.recordsRepository.update(id, updateData);
    if (!updatedRecord) {
      throw new NotFoundError('Record not found');
    }

    logger.info(`Record updated: ${updatedRecord.id}`, {
      recordId: id,
      updatedBy: userId,
    });

    const { deletedAt, ...recordItem } = updatedRecord;
    return recordItem;
  }

  async deleteRecord(id: string, userId: string, userRole: UserRole): Promise<void> {
    const record = await this.recordsRepository.findById(id);
    if (!record) {
      throw new NotFoundError('Record not found');
    }

    // Users can only delete their own records, admins can delete all
    if (record.userId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenError('You can only delete your own records');
    }

    // Only Admins can delete records
    if (userRole !== UserRole.ADMIN) {
      throw new ForbiddenError('Only admins can delete records');
    }

    await this.recordsRepository.softDelete(id);

    logger.info(`Record soft deleted: ${id}`, {
      recordId: id,
      deletedBy: userId,
    });
  }
}