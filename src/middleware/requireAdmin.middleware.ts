import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types/api.types';
import { AppError } from '../utils/AppError';

/**
 * Middleware to ensure user has ADMIN role
 */
export const requireAdmin = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required');
  }

  if (req.user.role !== 'ADMIN') {
    throw new AppError(403, 'Admin access required');
  }

  next();
};
