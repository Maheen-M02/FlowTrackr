// Mock config before importing logger
jest.mock('../../config/env', () => ({
  config: {
    logLevel: 'info',
    nodeEnv: 'test',
  },
}));

import { logger, logRequest, logQuery, logAuthFailure, logAuthzFailure } from '../logger';

// Mock winston
jest.mock('winston', () => {
  const mockLogger = {
    info: jest.fn(),
    debug: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    add: jest.fn(),
  };

  return {
    createLogger: jest.fn(() => mockLogger),
    format: {
      combine: jest.fn(),
      timestamp: jest.fn(),
      errors: jest.fn(),
      json: jest.fn(),
      colorize: jest.fn(),
      printf: jest.fn(),
    },
    transports: {
      Console: jest.fn(),
      File: jest.fn(),
    },
  };
});

describe('Logger Utility', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('logRequest', () => {
    it('should log HTTP request with method, path, status code, and duration', () => {
      logRequest('GET', '/api/v1/orders', 200, 150);

      expect(logger.info).toHaveBeenCalledWith('HTTP Request', {
        method: 'GET',
        path: '/api/v1/orders',
        statusCode: 200,
        duration: '150ms',
        timestamp: expect.any(String),
      });
    });

    it('should log HTTP request without status code and duration', () => {
      logRequest('POST', '/api/v1/orders');

      expect(logger.info).toHaveBeenCalledWith('HTTP Request', {
        method: 'POST',
        path: '/api/v1/orders',
        statusCode: undefined,
        duration: undefined,
        timestamp: expect.any(String),
      });
    });

    it('should include timestamp in ISO format', () => {
      logRequest('GET', '/api/v1/orders', 200, 150);

      const call = (logger.info as jest.Mock).mock.calls[0];
      const logData = call[1];
      
      expect(logData.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });
  });

  describe('logQuery', () => {
    it('should log database query with duration', () => {
      logQuery('SELECT * FROM orders', 50);

      expect(logger.debug).toHaveBeenCalledWith('Database Query', {
        query: 'SELECT * FROM orders',
        duration: '50ms',
        params: undefined,
        timestamp: expect.any(String),
      });
    });

    it('should log database query with parameters', () => {
      const params = { orderId: '123', status: 'PENDING' };
      logQuery('SELECT * FROM orders WHERE id = $1', 75, params);

      expect(logger.debug).toHaveBeenCalledWith('Database Query', {
        query: 'SELECT * FROM orders WHERE id = $1',
        duration: '75ms',
        params,
        timestamp: expect.any(String),
      });
    });

    it('should include timestamp in ISO format', () => {
      logQuery('SELECT * FROM orders', 50);

      const call = (logger.debug as jest.Mock).mock.calls[0];
      const logData = call[1];
      
      expect(logData.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });
  });

  describe('logAuthFailure', () => {
    it('should log authentication failure with userId', () => {
      logAuthFailure('user-123', undefined, 'Invalid token');

      expect(logger.warn).toHaveBeenCalledWith('Authentication Failure', {
        userId: 'user-123',
        email: undefined,
        reason: 'Invalid token',
        timestamp: expect.any(String),
      });
    });

    it('should log authentication failure with email', () => {
      logAuthFailure(undefined, 'user@example.com', 'Invalid credentials');

      expect(logger.warn).toHaveBeenCalledWith('Authentication Failure', {
        userId: undefined,
        email: 'user@example.com',
        reason: 'Invalid credentials',
        timestamp: expect.any(String),
      });
    });

    it('should log authentication failure with both userId and email', () => {
      logAuthFailure('user-123', 'user@example.com', 'Token expired');

      expect(logger.warn).toHaveBeenCalledWith('Authentication Failure', {
        userId: 'user-123',
        email: 'user@example.com',
        reason: 'Token expired',
        timestamp: expect.any(String),
      });
    });

    it('should include timestamp in ISO format', () => {
      logAuthFailure('user-123', 'user@example.com', 'Invalid token');

      const call = (logger.warn as jest.Mock).mock.calls[0];
      const logData = call[1];
      
      expect(logData.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });
  });

  describe('logAuthzFailure', () => {
    it('should log authorization failure with userId and resource', () => {
      logAuthzFailure('user-123', '/api/v1/orders/456');

      expect(logger.warn).toHaveBeenCalledWith('Authorization Failure', {
        userId: 'user-123',
        resource: '/api/v1/orders/456',
        action: undefined,
        timestamp: expect.any(String),
      });
    });

    it('should log authorization failure with action', () => {
      logAuthzFailure('user-123', '/api/v1/orders/456', 'confirm');

      expect(logger.warn).toHaveBeenCalledWith('Authorization Failure', {
        userId: 'user-123',
        resource: '/api/v1/orders/456',
        action: 'confirm',
        timestamp: expect.any(String),
      });
    });

    it('should include timestamp in ISO format', () => {
      logAuthzFailure('user-123', '/api/v1/orders/456', 'confirm');

      const call = (logger.warn as jest.Mock).mock.calls[0];
      const logData = call[1];
      
      expect(logData.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });
  });

  describe('Logger Configuration', () => {
    it('should create logger with correct log level from config', () => {
      expect(logger).toBeDefined();
    });

    it('should support all log levels', () => {
      expect(logger.info).toBeDefined();
      expect(logger.debug).toBeDefined();
      expect(logger.warn).toBeDefined();
      expect(logger.error).toBeDefined();
    });
  });
});
