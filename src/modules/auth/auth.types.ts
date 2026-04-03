import { User } from '../../database/schema/users.schema.js';
import { RefreshToken } from '../../database/schema/refreshTokens.schema.js';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: Omit<User, 'password'>;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshTokenPayload {
  token: string;
  userId: string;
  expiresAt: Date;
  userAgent?: string;
  ipAddress?: string;
}

export interface LoginContext {
  userAgent?: string;
  ipAddress?: string;
}