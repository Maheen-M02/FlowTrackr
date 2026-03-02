import { AppError } from '../AppError';

describe('AppError', () => {
  describe('constructor', () => {
    it('should create an error with statusCode, message, and isOperational', () => {
      const error = new AppError(400, 'Test error message');

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(AppError);
      expect(error.statusCode).toBe(400);
      expect(error.message).toBe('Test error message');
      expect(error.isOperational).toBe(true);
      expect(error.stack).toBeDefined();
    });

    it('should allow setting isOperational to false', () => {
      const error = new AppError(500, 'Programming error', false);

      expect(error.statusCode).toBe(500);
      expect(error.message).toBe('Programming error');
      expect(error.isOperational).toBe(false);
    });

    it('should default isOperational to true', () => {
      const error = new AppError(404, 'Not found');

      expect(error.isOperational).toBe(true);
    });

    it('should maintain proper stack trace', () => {
      const error = new AppError(500, 'Test error');

      expect(error.stack).toContain('AppError.test.ts');
    });
  });

  describe('factory methods', () => {
    describe('badRequest', () => {
      it('should create a 400 error', () => {
        const error = AppError.badRequest('Invalid input');

        expect(error).toBeInstanceOf(AppError);
        expect(error.statusCode).toBe(400);
        expect(error.message).toBe('Invalid input');
        expect(error.isOperational).toBe(true);
      });
    });

    describe('unauthorized', () => {
      it('should create a 401 error with custom message', () => {
        const error = AppError.unauthorized('Invalid token');

        expect(error).toBeInstanceOf(AppError);
        expect(error.statusCode).toBe(401);
        expect(error.message).toBe('Invalid token');
        expect(error.isOperational).toBe(true);
      });

      it('should create a 401 error with default message', () => {
        const error = AppError.unauthorized();

        expect(error.statusCode).toBe(401);
        expect(error.message).toBe('Authentication required');
        expect(error.isOperational).toBe(true);
      });
    });

    describe('forbidden', () => {
      it('should create a 403 error with custom message', () => {
        const error = AppError.forbidden('Access denied');

        expect(error).toBeInstanceOf(AppError);
        expect(error.statusCode).toBe(403);
        expect(error.message).toBe('Access denied');
        expect(error.isOperational).toBe(true);
      });

      it('should create a 403 error with default message', () => {
        const error = AppError.forbidden();

        expect(error.statusCode).toBe(403);
        expect(error.message).toBe('Insufficient permissions');
        expect(error.isOperational).toBe(true);
      });
    });

    describe('notFound', () => {
      it('should create a 404 error with custom message', () => {
        const error = AppError.notFound('Order not found');

        expect(error).toBeInstanceOf(AppError);
        expect(error.statusCode).toBe(404);
        expect(error.message).toBe('Order not found');
        expect(error.isOperational).toBe(true);
      });

      it('should create a 404 error with default message', () => {
        const error = AppError.notFound();

        expect(error.statusCode).toBe(404);
        expect(error.message).toBe('Resource not found');
        expect(error.isOperational).toBe(true);
      });
    });

    describe('conflict', () => {
      it('should create a 409 error', () => {
        const error = AppError.conflict('Resource already exists');

        expect(error).toBeInstanceOf(AppError);
        expect(error.statusCode).toBe(409);
        expect(error.message).toBe('Resource already exists');
        expect(error.isOperational).toBe(true);
      });
    });

    describe('internalServer', () => {
      it('should create a 500 error with custom message', () => {
        const error = AppError.internalServer('Database connection failed');

        expect(error).toBeInstanceOf(AppError);
        expect(error.statusCode).toBe(500);
        expect(error.message).toBe('Database connection failed');
        expect(error.isOperational).toBe(false);
      });

      it('should create a 500 error with default message', () => {
        const error = AppError.internalServer();

        expect(error.statusCode).toBe(500);
        expect(error.message).toBe('Internal server error');
        expect(error.isOperational).toBe(false);
      });

      it('should allow setting isOperational to true', () => {
        const error = AppError.internalServer('Operational error', true);

        expect(error.statusCode).toBe(500);
        expect(error.isOperational).toBe(true);
      });
    });
  });

  describe('instanceof checks', () => {
    it('should work correctly with instanceof Error', () => {
      const error = AppError.badRequest('Test');

      expect(error instanceof Error).toBe(true);
    });

    it('should work correctly with instanceof AppError', () => {
      const error = AppError.badRequest('Test');

      expect(error instanceof AppError).toBe(true);
    });

    it('should distinguish AppError from regular Error', () => {
      const appError = AppError.badRequest('Test');
      const regularError = new Error('Test');

      expect(appError instanceof AppError).toBe(true);
      expect(regularError instanceof AppError).toBe(false);
    });
  });

  describe('error properties', () => {
    it('should have name property set to Error', () => {
      const error = AppError.badRequest('Test');

      expect(error.name).toBe('Error');
    });

    it('should be throwable and catchable', () => {
      expect(() => {
        throw AppError.badRequest('Test error');
      }).toThrow(AppError);

      expect(() => {
        throw AppError.badRequest('Test error');
      }).toThrow('Test error');
    });

    it('should preserve error message when caught', () => {
      try {
        throw AppError.notFound('User not found');
      } catch (error) {
        expect(error).toBeInstanceOf(AppError);
        if (error instanceof AppError) {
          expect(error.message).toBe('User not found');
          expect(error.statusCode).toBe(404);
        }
      }
    });
  });
});
