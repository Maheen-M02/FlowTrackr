import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../types/common.types';

/**
 * Role-based authorization middleware factory
 * Creates middleware that checks if authenticated user has one of the allowed roles
 * Returns 403 Forbidden if user doesn't have required permissions
 * 
 * @param roles - Array of allowed user roles
 * @returns Express middleware function
 */
export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    // Check if user is authenticated (should be set by verifyToken middleware)
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required',
      });
      return;
    }

    // Check if user's role is in the allowed roles
    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
      });
      return;
    }

    next();
  };
}
