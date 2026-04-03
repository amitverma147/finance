import { db } from '../../database/db.js';
import { activityLogs } from '../../database/schema/index.js';
import { ActivityAction } from '../types/common.types.js';
import { logger } from '../../config/logger.js';

export class ActivityLogger {
  static async log(params: {
    userId?: string;
    action: ActivityAction;
    entityType: string;
    entityId?: string;
    description: string;
    metadata?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
    requestId?: string;
  }): Promise<void> {
    try {
      await db.insert(activityLogs).values({
        userId: params.userId,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        description: params.description,
        metadata: params.metadata,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
        requestId: params.requestId,
      });
    } catch (error) {
      logger.error('Failed to log activity:', error);
      // Don't throw - activity logging should not break the main flow
    }
  }

  static async logLogin(params: {
    userId: string;
    email: string;
    ipAddress?: string;
    userAgent?: string;
    requestId?: string;
  }): Promise<void> {
    await this.log({
      userId: params.userId,
      action: ActivityAction.LOGIN,
      entityType: 'auth',
      description: `User logged in: ${params.email}`,
      metadata: { email: params.email },
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
      requestId: params.requestId,
    });
  }

  static async logLogout(params: {
    userId: string;
    email: string;
    ipAddress?: string;
    userAgent?: string;
    requestId?: string;
  }): Promise<void> {
    await this.log({
      userId: params.userId,
      action: ActivityAction.LOGOUT,
      entityType: 'auth',
      description: `User logged out: ${params.email}`,
      metadata: { email: params.email },
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
      requestId: params.requestId,
    });
  }

  static async logRecordCreate(params: {
    userId: string;
    recordId: string;
    type: string;
    amount: number;
    category: string;
    requestId?: string;
  }): Promise<void> {
    await this.log({
      userId: params.userId,
      action: ActivityAction.CREATE,
      entityType: 'record',
      entityId: params.recordId,
      description: `Created ${params.type} record: ${params.category} - $${params.amount}`,
      metadata: {
        type: params.type,
        amount: params.amount,
        category: params.category,
      },
      requestId: params.requestId,
    });
  }

  static async logRecordUpdate(params: {
    userId: string;
    recordId: string;
    requestId?: string;
  }): Promise<void> {
    await this.log({
      userId: params.userId,
      action: ActivityAction.UPDATE,
      entityType: 'record',
      entityId: params.recordId,
      description: `Updated record`,
      requestId: params.requestId,
    });
  }

  static async logRecordDelete(params: {
    userId: string;
    recordId: string;
    requestId?: string;
  }): Promise<void> {
    await this.log({
      userId: params.userId,
      action: ActivityAction.DELETE,
      entityType: 'record',
      entityId: params.recordId,
      description: `Deleted record`,
      requestId: params.requestId,
    });
  }

  static async logUserCreate(params: {
    adminId: string;
    userId: string;
    email: string;
    role: string;
    requestId?: string;
  }): Promise<void> {
    await this.log({
      userId: params.adminId,
      action: ActivityAction.CREATE,
      entityType: 'user',
      entityId: params.userId,
      description: `Created user: ${params.email} with role ${params.role}`,
      metadata: {
        email: params.email,
        role: params.role,
      },
      requestId: params.requestId,
    });
  }

  static async logUserUpdate(params: {
    adminId: string;
    userId: string;
    requestId?: string;
  }): Promise<void> {
    await this.log({
      userId: params.adminId,
      action: ActivityAction.UPDATE,
      entityType: 'user',
      entityId: params.userId,
      description: `Updated user`,
      requestId: params.requestId,
    });
  }

  static async logUserDelete(params: {
    adminId: string;
    userId: string;
    requestId?: string;
  }): Promise<void> {
    await this.log({
      userId: params.adminId,
      action: ActivityAction.DELETE,
      entityType: 'user',
      entityId: params.userId,
      description: `Deleted user`,
      requestId: params.requestId,
    });
  }
}