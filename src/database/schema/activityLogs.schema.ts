import { pgTable, uuid, varchar, text, timestamp, jsonb, pgEnum, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { users } from './users.schema.js';
import { ActivityAction } from '../../common/types/common.types.js';

// Enums
export const activityActionEnum = pgEnum('activity_action', [
  ActivityAction.CREATE,
  ActivityAction.UPDATE,
  ActivityAction.DELETE,
  ActivityAction.LOGIN,
  ActivityAction.LOGOUT,
  ActivityAction.VIEW,
]);

// Activity logs table
export const activityLogs = pgTable(
  'activity_logs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    
    action: activityActionEnum('action').notNull(),
    entityType: varchar('entity_type', { length: 100 }).notNull(), // 'user', 'record', etc.
    entityId: uuid('entity_id'),
    
    description: text('description').notNull(),
    metadata: jsonb('metadata'), // Additional context data
    
    // Request info
    ipAddress: varchar('ip_address', { length: 45 }),
    userAgent: varchar('user_agent', { length: 500 }),
    requestId: uuid('request_id'),
    
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    userIdIdx: index('activity_logs_user_id_idx').on(table.userId),
    actionIdx: index('activity_logs_action_idx').on(table.action),
    entityTypeIdx: index('activity_logs_entity_type_idx').on(table.entityType),
    entityIdIdx: index('activity_logs_entity_id_idx').on(table.entityId),
    createdAtIdx: index('activity_logs_created_at_idx').on(table.createdAt),
  })
);

// Relations
export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  user: one(users, {
    fields: [activityLogs.userId],
    references: [users.id],
  }),
}));

// Types
export type ActivityLog = typeof activityLogs.$inferSelect;
export type NewActivityLog = typeof activityLogs.$inferInsert;