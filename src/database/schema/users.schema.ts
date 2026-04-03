import { pgTable, uuid, varchar, text, timestamp, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { UserRole, UserStatus } from '../../common/types/common.types.js';

// Enums
export const userRoleEnum = pgEnum('user_role', [
  UserRole.VIEWER,
  UserRole.ANALYST,
  UserRole.ADMIN,
]);

export const userStatusEnum = pgEnum('user_status', [
  UserStatus.ACTIVE,
  UserStatus.INACTIVE,
]);

// Users table
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: text('password').notNull(),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  role: userRoleEnum('role').notNull().default(UserRole.VIEWER),
  status: userStatusEnum('status').notNull().default(UserStatus.ACTIVE),
  
  // Audit fields
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  records: many(records),
  refreshTokens: many(refreshTokens),
  activityLogs: many(activityLogs),
}));

// Types
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

// Re-export for convenience
import { records } from './records.schema.js';
import { refreshTokens } from './refreshTokens.schema.js';
import { activityLogs } from './activityLogs.schema.js';