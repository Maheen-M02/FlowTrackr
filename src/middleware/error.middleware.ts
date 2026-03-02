import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError';
import { APIResponse } from '../types/common.types';
import { logger } from '../utils/logger';

/**
 * Centralized error handler middleware
 * This middleware should be registered as the last middleware in the Express app
 * It handles all types of errors and returns consistent APIResponse format
 * 
 * Error handling priority:
 * 1. AppError instances (operational errors with status codes)
 * 2. Zod validation errors (400)
 * 3. Supabase JWT errors (401)
 * 4. Database errors (409 for duplicates, 500 for others)
 * 5. Default internal server error (500)
 */
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Log all errors with stack traces
  logger.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    userId: (req as any).user?.userId,
    body: req.body,
    query: req.query,
    params: req.params,
  });

  // Handle AppError instances (operational errors)
  if (err instanceof AppError) {
    const response: APIResponse = {
      success: false,
      error: err.message,
    };
    res.status(err.statusCode).json(response);
    return;
  }

  // Handle Zod validation errors (400)
  if (err instanceof ZodError) {
    const response: APIResponse = {
      success: false,
      error: 'Validation failed',
      data: {
        details: err.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      },
    };
    res.status(400).json(response);
    return;
  }

  // Handle Supabase JWT errors (401)
  if (
    err.message.includes('JWT') ||
    err.message.includes('jwt') ||
    err.message.includes('token') ||
    err.message.includes('Invalid token') ||
    err.message.includes('Token expired')
  ) {
    const response: APIResponse = {
      success: false,
      error: 'Invalid or expired authentication token',
    };
    res.status(401).json(response);
    return;
  }

  // Handle database duplicate key errors (409)
  if (
    err.message.includes('duplicate key') ||
    err.message.includes('unique constraint') ||
    err.message.includes('already exists')
  ) {
    const response: APIResponse = {
      success: false,
      error: 'Resource already exists',
    };
    res.status(409).json(response);
    return;
  }

  // Handle database foreign key errors (400)
  if (
    err.message.includes('foreign key') ||
    err.message.includes('violates foreign key constraint')
  ) {
    const response: APIResponse = {
      success: false,
      error: 'Invalid reference to related resource',
    };
    res.status(400).json(response);
    return;
  }

  // Handle database connection errors (500)
  if (
    err.message.includes('connection') ||
    err.message.includes('ECONNREFUSED') ||
    err.message.includes('timeout')
  ) {
    const response: APIResponse = {
      success: false,
      error: 'Database connection error',
    };
    res.status(500).json(response);
    return;
  }

  // Default to 500 Internal Server Error for unknown errors
  // In development, include the actual error message for debugging
  const isDevelopment = process.env.NODE_ENV !== 'production';
  const response: APIResponse = {
    success: false,
    error: isDevelopment ? err.message : 'Internal server error',
  };
  res.status(500).json(response);
}

/**
 * Async error wrapper for route handlers
 * Wraps async route handlers to catch errors and pass them to the error handler
 * 
 * Usage:
 * router.get('/path', asyncHandler(async (req, res) => {
 *   // async code that might throw
 * }))
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
