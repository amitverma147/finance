import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { UserRole } from '../../common/types/common.types.js';

extendZodWithOpenApi(z);

// Register schema
export const registerSchema = z.object({
  body: z.object({
    email: z
      .string()
      .email('Invalid email format')
      .toLowerCase()
      .openapi({ example: 'user@example.com' }),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Password must contain at least one special character')
      .openapi({ example: 'Password123!' }),
    firstName: z
      .string()
      .min(1, 'First name is required')
      .max(100, 'First name must be less than 100 characters')
      .openapi({ example: 'John' }),
    lastName: z
      .string()
      .min(1, 'Last name is required')
      .max(100, 'Last name must be less than 100 characters')
      .openapi({ example: 'Doe' }),
    role: z
      .nativeEnum(UserRole)
      .optional()
      .default(UserRole.VIEWER)
      .openapi({ example: UserRole.VIEWER }),
  }),
});

// Login schema
export const loginSchema = z.object({
  body: z.object({
    email: z
      .string()
      .email('Invalid email format')
      .toLowerCase()
      .openapi({ example: 'admin@finance.com' }),
    password: z
      .string()
      .min(1, 'Password is required')
      .openapi({ example: 'Password123!' }),
  }),
});

// Refresh token schema
export const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().optional().openapi({
      description: 'Refresh token (can also be provided via cookie)',
    }),
  }),
});

// Response schemas
export const authResponseSchema = z.object({
  success: z.boolean().openapi({ example: true }),
  data: z.object({
    user: z.object({
      id: z.string().uuid().openapi({ example: '123e4567-e89b-12d3-a456-426614174000' }),
      email: z.string().email().openapi({ example: 'user@example.com' }),
      firstName: z.string().openapi({ example: 'John' }),
      lastName: z.string().openapi({ example: 'Doe' }),
      role: z.nativeEnum(UserRole).openapi({ example: UserRole.VIEWER }),
      status: z.string().openapi({ example: 'active' }),
      createdAt: z.string().datetime().openapi({ example: '2024-01-01T00:00:00Z' }),
    }),
    accessToken: z.string().openapi({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }),
    refreshToken: z.string().openapi({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }),
  }),
});

export const userResponseSchema = z.object({
  success: z.boolean().openapi({ example: true }),
  data: z.object({
    id: z.string().uuid(),
    email: z.string().email(),
    firstName: z.string(),
    lastName: z.string(),
    role: z.nativeEnum(UserRole),
    status: z.string(),
    createdAt: z.string().datetime(),
  }),
});

// Types
export type RegisterInput = z.infer<typeof registerSchema>['body'];
export type LoginInput = z.infer<typeof loginSchema>['body'];
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>['body'];