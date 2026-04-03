import { Response, NextFunction } from 'express';
import { JwtUtil } from '../utils/jwt.util.js';
import { UnauthorizedError } from '../errors/AppError.js';
import { AuthRequest, AuthUser } from '../types/common.types.js';
import { db } from '../../database/db.js';
import { users } from '../../database/schema/index.js';
import { eq, and, isNull } from 'drizzle-orm';
import { UserStatus } from '../types/common.types.js';

export async function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('No token provided');
    }

    const token = authHeader.substring(7);

    // Verify token
    const payload = JwtUtil.verifyAccessToken(token);

    // Get user from database
    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        role: users.role,
        status: users.status,
      })
      .from(users)
      .where(and(eq(users.id, payload.userId), isNull(users.deletedAt)));

    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedError('Account is inactive');
    }

    // Attach user to request
    req.user = user as AuthUser;
    next();
  } catch (error) {
    next(error);
  }
}

export function optionalAuthenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  // If token exists, verify it
  authenticate(req, res, next);
}