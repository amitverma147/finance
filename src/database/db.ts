import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { DATABASE_URL } from '../config/env.js';
import { logger } from '../config/logger.js';
import * as schema from './schema/index.js';

// Create postgres connection
const client = postgres(DATABASE_URL, {
  max: 10,
  idle_timeout: 20,
  connect_timeout: 10,
});

// Create drizzle instance
export const db = drizzle(client, { schema, logger: false });

// Test connection
export async function testConnection(): Promise<boolean> {
  try {
    await client`SELECT 1`;
    logger.info('✅ Database connection established successfully');
    return true;
  } catch (error) {
    logger.error('❌ Database connection failed:', error);
    return false;
  }
}

// Close connection
export async function closeConnection(): Promise<void> {
  await client.end();
  logger.info('Database connection closed');
}

export type Database = typeof db;