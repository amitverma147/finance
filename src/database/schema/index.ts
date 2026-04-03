// Export all schemas
export * from './users.schema.js';
export * from './records.schema.js';
export * from './refreshTokens.schema.js';
export * from './activityLogs.schema.js';

// Export all relations for Drizzle
export {
  users,
  usersRelations,
} from './users.schema.js';

export {
  records,
  recordsRelations,
} from './records.schema.js';

export {
  refreshTokens,
  refreshTokensRelations,
} from './refreshTokens.schema.js';

export {
  activityLogs,
  activityLogsRelations,
} from './activityLogs.schema.js';
