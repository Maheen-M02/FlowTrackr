import { Request, Response, NextFunction } from 'express';
import { requestLogger } from '../logging.middleware';
import { logRequest } from '../../utils/logger';

// Mock the logger
jest.mock('../../utils/logger', () => ({
  logRequest: jest.fn(),
}));

describe('Request Logging Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let nextFunction: NextFunction;
  let finishCallback: () => void;

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockRequest = {
      method: 'GET',
      path: '/api/v1/orders',
    };

    mockResponse = {
      statusCode: 200,
      on: jest.fn((event: string, callback: () => void) => {
        if (event === 'finish') {
          finishCallback = callback;
        }
        return mockResponse as Response;
      }),
    };

    nextFunction = jest.fn();
  });

  it('should call next() immediately', () => {
    requestLogger(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(nextFunction).toHaveBeenCalledTimes(1);
  });

  it('should register finish event listener', () => {
    requestLogger(mockRequest as Request, mockResponse as Response, nextFunction);

    expect(mockResponse.on).toHaveBeenCalledWith('finish', expect.any(Function));
  });

  it('should log request on response finish', () => {
    requestLogger(mockRequest as Request, mockResponse as Response, nextFunction);

    // Simulate response finish
    finishCallback();

    expect(logRequest).toHaveBeenCalledWith(
      'GET',
      '/api/v1/orders',
      200,
      expect.any(Number)
    );
  });

  it('should calculate request duration', () => {
    requestLogger(mockRequest as Request, mockResponse as Response, nextFunction);

    // Simulate response finish
    finishCallback();

    const callArgs = (logRequest as jest.Mock).mock.calls[0];
    const duration = callArgs[3];

    expect(duration).toBeGreaterThanOrEqual(0);
  });

  it('should log POST requests', () => {
    mockRequest = {
      method: 'POST',
      path: '/api/v1/orders',
    };
    mockResponse.statusCode = 201;

    requestLogger(mockRequest as Request, mockResponse as Response, nextFunction);
    finishCallback();

    expect(logRequest).toHaveBeenCalledWith(
      'POST',
      '/api/v1/orders',
      201,
      expect.any(Number)
    );
  });

  it('should log error status codes', () => {
    mockRequest = {
      method: 'GET',
      path: '/api/v1/orders/123',
    };
    mockResponse.statusCode = 404;

    requestLogger(mockRequest as Request, mockResponse as Response, nextFunction);
    finishCallback();

    expect(logRequest).toHaveBeenCalledWith(
      'GET',
      '/api/v1/orders/123',
      404,
      expect.any(Number)
    );
  });

  it('should log server error status codes', () => {
    mockRequest = {
      method: 'POST',
      path: '/api/v1/orders',
    };
    mockResponse.statusCode = 500;

    requestLogger(mockRequest as Request, mockResponse as Response, nextFunction);
    finishCallback();

    expect(logRequest).toHaveBeenCalledWith(
      'POST',
      '/api/v1/orders',
      500,
      expect.any(Number)
    );
  });

  it('should handle different HTTP methods', () => {
    const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

    methods.forEach((method) => {
      jest.clearAllMocks();
      mockRequest = {
        method,
        path: '/api/v1/orders',
      };

      requestLogger(mockRequest as Request, mockResponse as Response, nextFunction);
      finishCallback();

      expect(logRequest).toHaveBeenCalledWith(
        method,
        '/api/v1/orders',
        200,
        expect.any(Number)
      );
    });
  });

  it('should handle different paths', () => {
    const paths = [
      '/api/v1/orders',
      '/api/v1/shipments',
      '/api/v1/users/me',
      '/health',
    ];

    paths.forEach((path) => {
      jest.clearAllMocks();
      mockRequest = {
        method: 'GET',
        path,
      };

      requestLogger(mockRequest as Request, mockResponse as Response, nextFunction);
      finishCallback();

      expect(logRequest).toHaveBeenCalledWith(
        'GET',
        path,
        200,
        expect.any(Number)
      );
    });
  });
});
