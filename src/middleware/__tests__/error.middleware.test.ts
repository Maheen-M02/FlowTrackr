import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { errorHandler, asyncHandler } from '../error.middleware';
import { AppError } from '../../utils/AppError';
import { logger } from '../../utils/logger';

// Mock logger
jest.mock('../../utils/logger', () => ({
  logger: {
    error: jest.fn(),
  },
}));

describe('Error Handler Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Setup mock request
    mockRequest = {
      path: '/api/v1/test',
      method: 'POST',
      body: { test: 'data' },
      query: {},
      params: {},
    };

    // Setup mock response
    jsonMock = jest.fn();
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });
    mockResponse = {
      status: statusMock,
      json: jsonMock,
    };

    // Setup mock next
    mockNext = jest.fn();
  });

  describe('AppError handling', () => {
    it('should handle AppError with correct status code and message', () => {
      const error = new AppError(400, 'Bad request error');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Bad request error',
      });
      expect(logger.error).toHaveBeenCalled();
    });

    it('should handle 401 Unauthorized AppError', () => {
      const error = AppError.unauthorized('Invalid credentials');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Invalid credentials',
      });
    });

    it('should handle 403 Forbidden AppError', () => {
      const error = AppError.forbidden('Insufficient permissions');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Insufficient permissions',
      });
    });

    it('should handle 404 Not Found AppError', () => {
      const error = AppError.notFound('Resource not found');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Resource not found',
      });
    });

    it('should handle 409 Conflict AppError', () => {
      const error = AppError.conflict('Resource already exists');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(409);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Resource already exists',
      });
    });

    it('should handle 500 Internal Server AppError', () => {
      const error = AppError.internalServer('Server error');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(500);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Server error',
      });
    });
  });

  describe('Zod validation error handling', () => {
    it('should handle ZodError with validation details', () => {
      const schema = z.object({
        email: z.string().email(),
        age: z.number().positive(),
      });

      try {
        schema.parse({ email: 'invalid', age: -5 });
      } catch (error) {
        errorHandler(
          error as Error,
          mockRequest as Request,
          mockResponse as Response,
          mockNext
        );

        expect(statusMock).toHaveBeenCalledWith(400);
        expect(jsonMock).toHaveBeenCalledWith(
          expect.objectContaining({
            success: false,
            error: 'Validation failed',
            data: expect.objectContaining({
              details: expect.arrayContaining([
                expect.objectContaining({
                  field: expect.any(String),
                  message: expect.any(String),
                }),
              ]),
            }),
          })
        );
      }
    });

    it('should format Zod error paths correctly', () => {
      const schema = z.object({
        user: z.object({
          name: z.string().min(1),
        }),
      });

      try {
        schema.parse({ user: { name: '' } });
      } catch (error) {
        errorHandler(
          error as Error,
          mockRequest as Request,
          mockResponse as Response,
          mockNext
        );

        const callArgs = jsonMock.mock.calls[0][0];
        expect(callArgs.data.details[0].field).toBe('user.name');
      }
    });
  });

  describe('Supabase JWT error handling', () => {
    it('should handle JWT error with "JWT" in message', () => {
      const error = new Error('JWT verification failed');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Invalid or expired authentication token',
      });
    });

    it('should handle jwt error with lowercase "jwt"', () => {
      const error = new Error('Invalid jwt token');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(401);
    });

    it('should handle token error', () => {
      const error = new Error('Invalid token provided');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(401);
    });

    it('should handle expired token error', () => {
      const error = new Error('Token expired');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(401);
    });
  });

  describe('Database error handling', () => {
    it('should handle duplicate key error with 409', () => {
      const error = new Error('duplicate key value violates unique constraint');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(409);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Resource already exists',
      });
    });

    it('should handle unique constraint error with 409', () => {
      const error = new Error('unique constraint violation');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(409);
    });

    it('should handle "already exists" error with 409', () => {
      const error = new Error('Resource already exists');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(409);
    });

    it('should handle foreign key constraint error with 400', () => {
      const error = new Error('violates foreign key constraint');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Invalid reference to related resource',
      });
    });

    it('should handle connection error with 500', () => {
      const error = new Error('connection refused');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(500);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Database connection error',
      });
    });

    it('should handle ECONNREFUSED error with 500', () => {
      const error = new Error('ECONNREFUSED');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(500);
    });

    it('should handle timeout error with 500', () => {
      const error = new Error('Connection timeout');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(500);
    });
  });

  describe('Default error handling', () => {
    it('should handle unknown errors with 500', () => {
      const error = new Error('Some unexpected error');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(500);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Internal server error',
      });
    });

    it('should handle errors without message', () => {
      const error = new Error();

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(statusMock).toHaveBeenCalledWith(500);
    });
  });

  describe('Error logging', () => {
    it('should log error with stack trace', () => {
      const error = new AppError(400, 'Test error');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(logger.error).toHaveBeenCalledWith(
        'Error occurred:',
        expect.objectContaining({
          message: 'Test error',
          stack: expect.any(String),
          path: '/api/v1/test',
          method: 'POST',
        })
      );
    });

    it('should log request context', () => {
      const error = new Error('Test error');
      mockRequest.body = { sensitive: 'data' };
      mockRequest.query = { page: '1' };
      mockRequest.params = { id: '123' };

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(logger.error).toHaveBeenCalledWith(
        'Error occurred:',
        expect.objectContaining({
          body: { sensitive: 'data' },
          query: { page: '1' },
          params: { id: '123' },
        })
      );
    });

    it('should log userId if present in request', () => {
      const error = new Error('Test error');
      (mockRequest as any).user = { userId: 'user-123' };

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(logger.error).toHaveBeenCalledWith(
        'Error occurred:',
        expect.objectContaining({
          userId: 'user-123',
        })
      );
    });
  });

  describe('asyncHandler', () => {
    it('should catch async errors and pass to next', async () => {
      const error = new Error('Async error');
      const asyncFn = jest.fn().mockRejectedValue(error);
      const handler = asyncHandler(asyncFn);

      await handler(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalledWith(error);
    });

    it('should handle successful async operations', async () => {
      const asyncFn = jest.fn().mockResolvedValue(undefined);
      const handler = asyncHandler(asyncFn);

      await handler(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(asyncFn).toHaveBeenCalled();
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should pass request, response, and next to handler', async () => {
      const asyncFn = jest.fn().mockResolvedValue(undefined);
      const handler = asyncHandler(asyncFn);

      await handler(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(asyncFn).toHaveBeenCalledWith(
        mockRequest,
        mockResponse,
        mockNext
      );
    });
  });

  describe('Standard APIResponse format', () => {
    it('should always return success: false for errors', () => {
      const errors = [
        new AppError(400, 'Bad request'),
        new Error('JWT error'),
        new Error('duplicate key'),
        new Error('Unknown error'),
      ];

      errors.forEach((error) => {
        jest.clearAllMocks();
        errorHandler(
          error,
          mockRequest as Request,
          mockResponse as Response,
          mockNext
        );

        const response = jsonMock.mock.calls[0][0];
        expect(response.success).toBe(false);
        expect(response.error).toBeDefined();
      });
    });

    it('should include error message in response', () => {
      const error = new AppError(400, 'Validation failed');

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      const response = jsonMock.mock.calls[0][0];
      expect(response.error).toBe('Validation failed');
    });
  });
});
