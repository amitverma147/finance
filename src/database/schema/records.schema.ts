import { pgTable, uuid, varchar, numeric, text, timestamp, pgEnum, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { users } from './users.schema.js';
import { RecordType, RecordCategory } from '../../common/types/common.types.js';

// Enums
export const recordTypeEnum = pgEnum('record_type', [
  RecordType.INCOME,
  RecordType.EXPENSE,
]);

export const recordCategoryEnum = pgEnum('record_category', [
  RecordCategory.SALARY,
  RecordCategory.FREELANCE,
  RecordCategory.INVESTMENT,
  RecordCategory.FOOD,
  RecordCategory.RENT,
  RecordCategory.UTILITIES,
  RecordCategory.TRANSPORTATION,
  RecordCategory.ENTERTAINMENT,
  RecordCategory.HEALTHCARE,
  RecordCategory.EDUCATION,
  RecordCategory.OTHER,
]);

// Records table
export const records = pgTable(
  'records',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    
    amount: numeric('amount', { precision: 15, scale: 2 }).notNull(),
    type: recordTypeEnum('type').notNull(),
    category: recordCategoryEnum('category').notNull(),
    date: timestamp('date', { withTimezone: true }).notNull(),
    description: text('description'),
    notes: text('notes'),
    
    // Audit fields
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
    createdBy: uuid('created_by').references(() => users.id),
    updatedBy: uuid('updated_by').references(() => users.id),
  },
  (table) => ({
    userIdIdx: index('records_user_id_idx').on(table.userId),
    typeIdx: index('records_type_idx').on(table.type),
    categoryIdx: index('records_category_idx').on(table.category),
    dateIdx: index('records_date_idx').on(table.date),
    deletedAtIdx: index('records_deleted_at_idx').on(table.deletedAt),
  })
);

// Relations
export const recordsRelations = relations(records, ({ one }) => ({
  user: one(users, {
    fields: [records.userId],
    references: [users.id],
  }),
  creator: one(users, {
    fields: [records.createdBy],
    references: [users.id],
  }),
  updater: one(users, {
    fields: [records.updatedBy],
    references: [users.id],
  }),
}));

// Types
export type Record = typeof records.$inferSelect;
export type NewRecord = typeof records.$inferInsert;