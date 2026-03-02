# Error Handler Middleware

## Overview

The centralized error handler middleware provides consistent error handling across the entire application. It handles all types of errors and returns responses in the standard `APIResponse` format.

## Features

- **Centralized Error Handling**: Single point for all error handling logic
- **Standard Response Format**: All errors return `{ success: false, error: string }`
- **Comprehensive Error Logging**: Logs all errors with stack traces and request context
- **Multiple Error Types**: Handles AppError, Zod validation, JWT, and database errors
- **Async Error Support**: Includes `asyncHandler` wrapper for async route handlers

## Installation

The error handler is automatically available when you import from the middleware module:

```typescript
import { errorHandler, asyncHandler } from './middleware';
```

## Usage

### 1. Register Error Handler (CRITICAL)

The error handler **MUST** be registered as the **LAST** middleware in your Express app:

```typescript
import express from 'express';
import { errorHandler } from './middleware';

const app = express();

// All other middleware
app.use(express.json());

// All routes
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/shipments', shipmentRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// MUST BE LAST: Error handler
app.use(errorHandler);
```

### 2. Using asyncHandler for Async Routes

Wrap async route handlers with `asyncHandler` to automatically catch errors:

```typescript
import { asyncHandler } from './middleware';
import { AppError } from './utils/AppError';

router.post('/orders', asyncHandler(async (req, res) => {
  // Any errors thrown here will be caught and passed to errorHandler
  const order = await orderService.createOrder(req.body);
  
  res.json({
    success: true,
    data: order
  });
}));
```

### 3. Throwing Errors in Services

Use `AppError` class for operational errors:

```typescript
import { AppError } from './utils/AppError';

class OrderService {
  async createOrder(data: CreateOrderRequest) {
    // Validation error (400)
    if (!data.items || data.items.length === 0) {
      throw AppError.badRequest('Order must contain at least one item');
    }
    
    // Authorization error (403)
    const mapping = await this.checkBuyerSellerMapping(data.buyerId, data.sellerId);
    if (!mapping) {
      throw AppError.forbidden('No approved relationship between buyer and seller');
    }
    
    // Not found error (404)
    const product = await this.productRepo.findById(data.productId);
    if (!product) {
      throw AppError.notFound('Product not found');
    }
    
    // Conflict error (409)
    const existing = await this.orderRepo.findByReference(data.reference);
    if (existing) {
      throw AppError.conflict('Order with this reference already exists');
    }
    
    // Internal server error (500)
    try {
      return await this.orderRepo.create(data);
    } catch (error) {
      throw AppError.internalServer('Failed to create order');
    }
  }
}
```

## Error Types Handled

### 1. AppError (Operational Errors)

Custom application errors with specific status codes:

```typescript
// 400 Bad Request
throw AppError.badRequest('Invalid input');

// 401 Unauthorized
throw AppError.unauthorized('Authentication required');

// 403 Forbidden
throw AppError.forbidden('Insufficient permissions');

// 404 Not Found
throw AppError.notFound('Resource not found');

// 409 Conflict
throw AppError.conflict('Resource already exists');

// 500 Internal Server Error
throw AppError.internalServer('Server error');
```

**Response Format:**
```json
{
  "success": false,
  "error": "Error message"
}
```

### 2. Zod Validation Errors

Automatically handles Zod schema validation errors:

```typescript
import { z } from 'zod';

const schema = z.object({
  email: z.string().email(),
  age: z.number().positive()
});

// If validation fails, returns 400 with details
schema.parse(data); // Throws ZodError if invalid
```

**Response Format:**
```json
{
  "success": false,
  "error": "Validation failed",
  "data": {
    "details": [
      {
        "field": "email",
        "message": "Invalid email"
      },
      {
        "field": "age",
        "message": "Number must be greater than 0"
      }
    ]
  }
}
```

### 3. Supabase JWT Errors

Handles JWT authentication errors (401):

- "JWT verification failed"
- "Invalid token"
- "Token expired"

**Response Format:**
```json
{
  "success": false,
  "error": "Invalid or expired authentication token"
}
```

### 4. Database Errors

#### Duplicate Key (409)
- "duplicate key value violates unique constraint"
- "unique constraint violation"
- "already exists"

**Response:**
```json
{
  "success": false,
  "error": "Resource already exists"
}
```

#### Foreign Key Constraint (400)
- "violates foreign key constraint"

**Response:**
```json
{
  "success": false,
  "error": "Invalid reference to related resource"
}
```

#### Connection Errors (500)
- "connection refused"
- "ECONNREFUSED"
- "timeout"

**Response:**
```json
{
  "success": false,
  "error": "Database connection error"
}
```

### 5. Unknown Errors (500)

Any unhandled error defaults to 500:

**Response:**
```json
{
  "success": false,
  "error": "Internal server error"
}
```

## Error Logging

All errors are logged with comprehensive context:

```typescript
logger.error('Error occurred:', {
  message: err.message,
  stack: err.stack,
  path: req.path,
  method: req.method,
  userId: req.user?.userId,
  body: req.body,
  query: req.query,
  params: req.params
});
```

## Best Practices

### 1. Always Use asyncHandler

```typescript
// ✅ GOOD: Errors are caught automatically
router.get('/orders/:id', asyncHandler(async (req, res) => {
  const order = await orderService.getById(req.params.id);
  res.json({ success: true, data: order });
}));

// ❌ BAD: Errors won't be caught
router.get('/orders/:id', async (req, res) => {
  const order = await orderService.getById(req.params.id);
  res.json({ success: true, data: order });
});
```

### 2. Use AppError for Operational Errors

```typescript
// ✅ GOOD: Specific error with appropriate status code
if (!user) {
  throw AppError.notFound('User not found');
}

// ❌ BAD: Generic error with unclear status
if (!user) {
  throw new Error('User not found');
}
```

### 3. Let Errors Bubble Up

```typescript
// ✅ GOOD: Let error propagate to error handler
async createOrder(data: CreateOrderRequest) {
  const order = await this.orderRepo.create(data);
  return order;
}

// ❌ BAD: Catching and returning null hides errors
async createOrder(data: CreateOrderRequest) {
  try {
    const order = await this.orderRepo.create(data);
    return order;
  } catch (error) {
    return null; // Don't do this!
  }
}
```

### 4. Register Error Handler Last

```typescript
// ✅ GOOD: Error handler is last
app.use('/api', routes);
app.use(errorHandler);

// ❌ BAD: Error handler before routes
app.use(errorHandler);
app.use('/api', routes);
```

## Testing

The error handler includes comprehensive unit tests covering:

- AppError handling (400, 401, 403, 404, 409, 500)
- Zod validation error handling
- JWT error handling
- Database error handling
- Default error handling
- Error logging
- asyncHandler functionality
- Standard APIResponse format

Run tests:
```bash
npm test -- error.middleware.test.ts
```

## Requirements Validation

This implementation validates the following requirements:

- **10.1**: Centralized error handling middleware
- **10.2**: Standard APIResponse format
- **10.3**: Success/failure response structure
- **10.4**: Error message inclusion
- **10.10**: Error logging with stack traces

## Related Files

- `src/utils/AppError.ts` - Custom error class
- `src/types/common.types.ts` - APIResponse interface
- `src/utils/logger.ts` - Winston logger configuration
- `src/middleware/__tests__/error.middleware.test.ts` - Unit tests
