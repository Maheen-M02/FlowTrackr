/**
 * Unit tests for validation middleware
 * 
 * Tests validation of request body, query parameters, and route parameters
 * using Zod schemas. Verifies proper error handling and response formatting.
 */

import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validate, validateMultiple } from '../validation.middleware';

describe('Validation Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    // Reset mocks before each test
    jsonMock = jest.fn();
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });
    mockNext = jest.fn();

    mockRequest = {
      body: {},
      query: {},
      params: {}
    };

    mockResponse = {
      status: statusMock,
      json: jsonMock
    };
  });

  describe('validate() - body validation', () => {
    it('should pass validation for valid request body', () => {
      // Arrange
      const schema = z.object({
        name: z.string(),
        age: z.number().int().positive()
      });

      mockRequest.body = {
        name: 'John Doe',
        age: 30
      };

      const middleware = validate(schema);

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalledWith();
      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should return 400 for invalid request body with field-level errors', () => {
      // Arrange
      const schema = z.object({
        email: z.string().email(),
        age: z.number().int().positive()
      });

      mockRequest.body = {
        email: 'invalid-email',
        age: -5
      };

      const middleware = validate(schema);

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Validation failed',
        details: expect.arrayContaining([
          expect.objectContaining({
            field: 'email',
            message: expect.any(String)
          }),
          expect.objectContaining({
            field: 'age',
            message: expect.any(String)
          })
        ])
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should return 400 for missing required fields', () => {
      // Arrange
      const schema = z.object({
        sellerId: z.string().uuid(),
        items: z.array(z.object({
          productId: z.string().uuid(),
          quantity: z.number().int().positive()
        })).min(1)
      });

      mockRequest.body = {
        // Missing sellerId and items
      };

      const middleware = validate(schema);

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Validation failed',
        details: expect.arrayContaining([
          expect.objectContaining({
            field: 'sellerId',
            message: expect.any(String)
          }),
          expect.objectContaining({
            field: 'items',
            message: expect.any(String)
          })
        ])
      });
    });

    it('should validate nested object fields', () => {
      // Arrange
      const schema = z.object({
        user: z.object({
          name: z.string().min(2),
          email: z.string().email()
        }),
        items: z.array(z.object({
          id: z.string().uuid(),
          quantity: z.number().positive()
        }))
      });

      mockRequest.body = {
        user: {
          name: 'A', // Too short
          email: 'invalid'
        },
        items: [
          {
            id: 'not-a-uuid',
            quantity: -1
          }
        ]
      };

      const middleware = validate(schema);

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Validation failed',
        details: expect.arrayContaining([
          expect.objectContaining({
            field: 'user.name',
            message: expect.any(String)
          }),
          expect.objectContaining({
            field: 'user.email',
            message: expect.any(String)
          }),
          expect.objectContaining({
            field: 'items.0.id',
            message: expect.any(String)
          }),
          expect.objectContaining({
            field: 'items.0.quantity',
            message: expect.any(String)
          })
        ])
      });
    });

    it('should validate array minimum length', () => {
      // Arrange
      const schema = z.object({
        items: z.array(z.string()).min(1, 'At least one item is required')
      });

      mockRequest.body = {
        items: []
      };

      const middleware = validate(schema);

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Validation failed',
        details: [
          {
            field: 'items',
            message: 'At least one item is required'
          }
        ]
      });
    });

    it('should validate enum values', () => {
      // Arrange
      const schema = z.object({
        status: z.enum(['PENDING', 'CONFIRMED', 'REJECTED'])
      });

      mockRequest.body = {
        status: 'INVALID_STATUS'
      };

      const middleware = validate(schema);

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Validation failed',
        details: [
          expect.objectContaining({
            field: 'status',
            message: expect.any(String)
          })
        ]
      });
    });
  });

  describe('validate() - query validation', () => {
    it('should validate query parameters', () => {
      // Arrange
      const schema = z.object({
        page: z.string().regex(/^\d+$/),
        limit: z.string().regex(/^\d+$/)
      });

      mockRequest.query = {
        page: '1',
        limit: '10'
      };

      const middleware = validate(schema, 'query');

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalledWith();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should return 400 for invalid query parameters', () => {
      // Arrange
      const schema = z.object({
        page: z.string().regex(/^\d+$/, 'Page must be a number')
      });

      mockRequest.query = {
        page: 'invalid'
      };

      const middleware = validate(schema, 'query');

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Validation failed',
        details: [
          {
            field: 'page',
            message: 'Page must be a number'
          }
        ]
      });
    });
  });

  describe('validate() - params validation', () => {
    it('should validate route parameters', () => {
      // Arrange
      const schema = z.object({
        id: z.string().uuid()
      });

      mockRequest.params = {
        id: '123e4567-e89b-12d3-a456-426614174000'
      };

      const middleware = validate(schema, 'params');

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalledWith();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should return 400 for invalid route parameters', () => {
      // Arrange
      const schema = z.object({
        id: z.string().uuid()
      });

      mockRequest.params = {
        id: 'not-a-uuid'
      };

      const middleware = validate(schema, 'params');

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Validation failed',
        details: [
          expect.objectContaining({
            field: 'id',
            message: expect.any(String)
          })
        ]
      });
    });
  });

  describe('validateMultiple()', () => {
    it('should validate multiple targets successfully', () => {
      // Arrange
      const schemas = {
        params: z.object({ id: z.string().uuid() }),
        body: z.object({ status: z.enum(['CONFIRMED', 'REJECTED']) }),
        query: z.object({ notify: z.string().optional() })
      };

      mockRequest.params = { id: '123e4567-e89b-12d3-a456-426614174000' };
      mockRequest.body = { status: 'CONFIRMED' };
      mockRequest.query = { notify: 'true' };

      const middleware = validateMultiple(schemas);

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalledWith();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should return 400 with errors from multiple targets', () => {
      // Arrange
      const schemas = {
        params: z.object({ id: z.string().uuid() }),
        body: z.object({ status: z.enum(['CONFIRMED', 'REJECTED']) })
      };

      mockRequest.params = { id: 'invalid-uuid' };
      mockRequest.body = { status: 'INVALID_STATUS' };

      const middleware = validateMultiple(schemas);

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Validation failed',
        details: expect.arrayContaining([
          expect.objectContaining({
            field: 'params.id',
            message: expect.any(String)
          }),
          expect.objectContaining({
            field: 'body.status',
            message: expect.any(String)
          })
        ])
      });
    });

    it('should validate only specified targets', () => {
      // Arrange
      const schemas = {
        body: z.object({ name: z.string() })
      };

      mockRequest.body = { name: 'Test' };
      mockRequest.params = { id: 'not-validated' }; // This won't be validated

      const middleware = validateMultiple(schemas);

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalledWith();
      expect(statusMock).not.toHaveBeenCalled();
    });
  });

  describe('Edge cases', () => {
    it('should handle empty body gracefully', () => {
      // Arrange
      const schema = z.object({
        name: z.string().optional()
      });

      mockRequest.body = {};

      const middleware = validate(schema);

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalledWith();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should handle undefined body', () => {
      // Arrange
      const schema = z.object({}).optional();

      mockRequest.body = undefined;

      const middleware = validate(schema);

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalledWith();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should pass non-ZodError errors to next middleware', () => {
      // Arrange
      // Mock schema.parse to throw a non-ZodError
      const mockSchema = {
        parse: jest.fn().mockImplementation(() => {
          throw new Error('Unexpected error');
        })
      };

      mockRequest.body = { name: 'Test' };

      const middleware = validate(mockSchema as any);

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
      expect(statusMock).not.toHaveBeenCalled();
    });
  });

  describe('Real-world schemas', () => {
    it('should validate order creation schema', () => {
      // Arrange
      const createOrderSchema = z.object({
        sellerId: z.string().uuid('Invalid seller ID format'),
        items: z
          .array(
            z.object({
              productId: z.string().uuid('Invalid product ID format'),
              quantity: z.number().int().positive('Quantity must be positive'),
              pricePerUnit: z.number().positive('Price must be positive')
            })
          )
          .min(1, 'At least one item is required')
      });

      mockRequest.body = {
        sellerId: '123e4567-e89b-12d3-a456-426614174000',
        items: [
          {
            productId: '223e4567-e89b-12d3-a456-426614174000',
            quantity: 5,
            pricePerUnit: 99.99
          }
        ]
      };

      const middleware = validate(createOrderSchema);

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalledWith();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should validate shipment status update schema', () => {
      // Arrange
      const updateShipmentStatusSchema = z.object({
        status: z.enum(['ACCEPTED', 'IN_TRANSIT', 'DELIVERED', 'COMPLETED']),
        otp: z.string().length(6).optional()
      });

      mockRequest.body = {
        status: 'DELIVERED',
        otp: '123456'
      };

      const middleware = validate(updateShipmentStatusSchema);

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockNext).toHaveBeenCalledWith();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should reject invalid OTP length', () => {
      // Arrange
      const updateShipmentStatusSchema = z.object({
        status: z.enum(['ACCEPTED', 'IN_TRANSIT', 'DELIVERED', 'COMPLETED']),
        otp: z.string().length(6, 'OTP must be exactly 6 digits').optional()
      });

      mockRequest.body = {
        status: 'COMPLETED',
        otp: '12345' // Too short
      };

      const middleware = validate(updateShipmentStatusSchema);

      // Act
      middleware(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        success: false,
        error: 'Validation failed',
        details: [
          {
            field: 'otp',
            message: 'OTP must be exactly 6 digits'
          }
        ]
      });
    });
  });
});
