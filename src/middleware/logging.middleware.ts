import { Request, Response, NextFunction } from 'express';
import { logRequest } from '../utils/logger';

/**
 * Request logging middleware
 * Logs all incoming HTTP requests with method, path, status code, and duration
 * 
 * Requirements: 15.1 - Log all incoming HTTP requests with method, path, and timestamp
 */
export const loggingMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = Date.now();

  // Log request on response finish
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    logRequest(req.method, req.path, res.statusCode, duration);
  });

  next();
};

// Alias for backward compatibility
export const requestLogger = loggingMiddleware;
