import winston from 'winston';
import { config } from '../config/env';

/**
 * Winston logger configuration with structured JSON logging
 * Supports log levels: debug, info, warn, error
 * Uses JSON format for production and human-readable format for development
 */

// Define custom format for development (human-readable)
const developmentFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.colorize(),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const metaStr = Object.keys(meta).filter(k => k !== 'service').length 
      ? JSON.stringify(meta, null, 2) 
      : '';
    return `${timestamp} [${level}]: ${message} ${metaStr}`;
  })
);

// Define JSON format for production (structured logging)
const productionFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

/**
 * Create Winston logger instance with environment-specific configuration
 */
const logger = winston.createLogger({
  level: config.logging.level,
  format: config.env === 'production' ? productionFormat : developmentFormat,
  defaultMeta: { service: 'msme-logistics-backend' },
  transports: [
    new winston.transports.Console({
      format: config.env === 'production' ? productionFormat : developmentFormat,
    }),
  ],
});

// Add file transport in production for persistent logging
if (config.env === 'production') {
  logger.add(
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      format: winston.format.json(),
    })
  );
  logger.add(
    new winston.transports.File({
      filename: 'logs/combined.log',
      format: winston.format.json(),
    })
  );
}

/**
 * Log HTTP request with method, path, and timestamp
 */
export const logRequest = (method: string, path: string, statusCode?: number, duration?: number) => {
  logger.info('HTTP Request', {
    method,
    path,
    statusCode,
    duration: duration ? `${duration}ms` : undefined,
    timestamp: new Date().toISOString(),
  });
};

/**
 * Log database query with execution time
 */
export const logQuery = (query: string, duration: number, params?: unknown) => {
  logger.debug('Database Query', {
    query,
    duration: `${duration}ms`,
    params,
    timestamp: new Date().toISOString(),
  });
};

/**
 * Log authentication failure
 */
export const logAuthFailure = (userId?: string, email?: string, reason?: string) => {
  logger.warn('Authentication Failure', {
    userId,
    email,
    reason,
    timestamp: new Date().toISOString(),
  });
};

/**
 * Log authorization failure
 */
export const logAuthzFailure = (userId: string, resource: string, action?: string) => {
  logger.warn('Authorization Failure', {
    userId,
    resource,
    action,
    timestamp: new Date().toISOString(),
  });
};

export { logger };
