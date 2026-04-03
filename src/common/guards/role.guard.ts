import { Response, NextFunction } from 'express';
import { AuthRequest, UserRole } from '../types/common.types.js';
import { ForbiddenError, UnauthorizedError } from '../errors/AppError.js';

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ForbiddenError(
          `Access denied. Required roles: ${allowedRoles.join(', ')}. Your role: ${req.user.role}`
        )
      );
    }

    next();
  };
}

// Convenience functions
export const requireAdmin = requireRole(UserRole.ADMIN);
export const requireAnalyst = requireRole(UserRole.ANALYST, UserRole.ADMIN);
export const requireViewer = requireRole(UserRole.VIEWER, UserRole.ANALYST, UserRole.ADMIN);