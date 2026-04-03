import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { RecordType, RecordCategory } from '../../common/types/common.types.js';

extendZodWithOpenApi(z);

// Create record schema
export const createRecordSchema = z.object({
  body: z.object({
    amount: z
      .number()
      .positive('Amount must be positive')
      .max(999999999999.99, 'Amount is too large')
      .openapi({ example: 1500.50 }),
    type: z.nativeEnum(RecordType).openapi({ example: RecordType.INCOME }),
    category: z.nativeEnum(RecordCategory).openapi({ example: RecordCategory.SALARY }),
    date: z
      .string()
      .datetime('Invalid date format')
      .or(z.date())
      .transform((val) => (typeof val === 'string' ? new Date(val) : val))
      .openapi({ example: '2024-01-15T10:00:00Z' }),
    description: z.string().min(1, 'Description is required').max(500).openapi({
      example: 'Monthly salary payment',
    }),
    notes: z.string().max(1000).optional().openapi({
      example: 'Received on time',
    }),
  }),
});

// Update record schema
export const updateRecordSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid record ID'),
  }),
  body: z.object({
    amount: z.number().positive('Amount must be positive').max(999999999999.99).optional(),
    type: z.nativeEnum(RecordType).optional(),
    category: z.nativeEnum(RecordCategory).optional(),
    date: z
      .string()
      .datetime()
      .or(z.date())
      .transform((val) => (typeof val === 'string' ? new Date(val) : val))
      .optional(),
    description: z.string().min(1).max(500).optional(),
    notes: z.string().max(1000).optional(),
  }),
});

// Get record by ID schema
export const getRecordSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid record ID'),
  }),
});

// List records schema
export const listRecordsSchema = z.object({
  query: z.object({
    page: z.string().optional().default('1'),
    limit: z.string().optional().default('20'),
    type: z.nativeEnum(RecordType).optional(),
    category: z.nativeEnum(RecordCategory).optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
    minAmount: z.string().transform(Number).pipe(z.number().positive()).optional(),
    maxAmount: z.string().transform(Number).pipe(z.number().positive()).optional(),
    sortBy: z.enum(['date', 'amount', 'createdAt']).optional().default('date'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
    search: z.string().optional(),
  }),
});

// Delete record schema
export const deleteRecordSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid record ID'),
  }),
});

// Types
export type CreateRecordInput = z.infer<typeof createRecordSchema>['body'];
export type UpdateRecordInput = z.infer<typeof updateRecordSchema>['body'];
export type ListRecordsQuery = z.infer<typeof listRecordsSchema>['query'];