# Validation Middleware

The validation middleware provides request validation using Zod schemas. It validates request body, query parameters, and route parameters, returning 400 Bad Request with detailed field-level errors on validation failure.

## Features

- ✅ Validates request body, query parameters, and route parameters
- ✅ Returns 400 status code with detailed field-level errors
- ✅ Supports nested object and array validation
- ✅ Integrates with centralized error handler
- ✅ Type-safe with TypeScript and Zod

## Requirements

**Validates Requirements**: 9.1, 9.2

## Usage

### Basic Body Validation

```typescript
import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware';

const router = Router();

// Define schema
const createOrderSchema = z.object({
  sellerId: z.string().uuid('Invalid seller ID format'),
  items: z.array(
    z.object({
      productId: z.string().uuid('Invalid product ID format'),
      quantity: z.number().int().positive('Quantity must be positive'),
      pricePerUnit: z.number().positive('Price must be positive')
    })
  ).min(1, 'At least one item is required')
});

// Apply validation middleware
router.post('/orders', validate(createOrderSchema), orderController.create);
```

### Query Parameter Validation

```typescript
const listOrdersSchema = z.object({
  page: z.string().regex(/^\d+$/, 'Page must be a number').optional(),
  limit: z.string().regex(/^\d+$/, 'Limit must be a number').optional(),
  status: z.enum(['PENDING', 'CONFIRMED', 'REJECTED', 'COMPLETED']).optional()
});

router.get('/orders', validate(listOrdersSchema, 'query'), orderController.list);
```

### Route Parameter Validation

```typescript
const orderIdSchema = z.object({
  id: z.string().uuid('Invalid order ID format')
});

router.get('/orders/:id', validate(orderIdSchema, 'params'), orderController.getById);
```

### Multiple Target Validation

```typescript
import { validateMultiple } from '../middleware';

router.patch(
  '/orders/:id',
  validateMultiple({
    params: z.object({ id: z.string().uuid() }),
    body: z.object({ status: z.enum(['CONFIRMED', 'REJECTED']) })
  }),
  orderController.update
);
```

## Response Format

### Success Response

When validation passes, the middleware calls `next()` and the request continues to the next middleware/controller.

### Error Response

When validation fails, the middleware returns a 400 status code with the following format:

```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "field": "sellerId",
      "message": "Invalid seller ID format"
    },
    {
      "field": "items.0.quantity",
      "message": "Quantity must be positive"
    }
  ]
}
```

## Common Validation Patterns

### Email Validation

```typescript
const schema = z.object({
  email: z.string().email('Invalid email format')
});
```

### Phone Number Validation

```typescript
const schema = z.object({
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number format')
});
```

### UUID Validation

```typescript
const schema = z.object({
  id: z.string().uuid('Invalid UUID format')
});
```

### Enum Validation

```typescript
const schema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'REJECTED'], {
    errorMap: () => ({ message: 'Invalid status value' })
  })
});
```

### Array Validation

```typescript
const schema = z.object({
  items: z.array(
    z.object({
      id: z.string().uuid(),
      quantity: z.number().int().positive()
    })
  ).min(1, 'At least one item is required')
    .max(100, 'Maximum 100 items allowed')
});
```

### Nested Object Validation

```typescript
const schema = z.object({
  user: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email format'),
    address: z.object({
      street: z.string(),
      city: z.string(),
      zipCode: z.string().regex(/^\d{5}$/, 'Invalid zip code')
    })
  })
});
```

### Optional Fields

```typescript
const schema = z.object({
  name: z.string(),
  description: z.string().optional(),
  tags: z.array(z.string()).optional()
});
```

### String Length Constraints

```typescript
const schema = z.object({
  username: z.string().min(3).max(20),
  password: z.string().min(8, 'Password must be at least 8 characters')
});
```

### Number Range Constraints

```typescript
const schema = z.object({
  age: z.number().int().min(18).max(120),
  price: z.number().positive().max(999999.99)
});
```

### OTP Validation

```typescript
const schema = z.object({
  otp: z.string().length(6, 'OTP must be exactly 6 digits').regex(/^\d{6}$/, 'OTP must contain only digits')
});
```

## Integration with Error Handler

The validation middleware integrates seamlessly with the centralized error handler. When validation fails, it returns a 400 response directly. For unexpected errors (non-ZodError), it passes them to the error handler via `next(error)`.

The error handler also catches any ZodError instances that might be thrown elsewhere in the application and formats them consistently.

## Testing

The validation middleware includes comprehensive unit tests covering:

- ✅ Valid request body validation
- ✅ Invalid request body with field-level errors
- ✅ Missing required fields
- ✅ Nested object validation
- ✅ Array validation (min/max length)
- ✅ Enum validation
- ✅ Query parameter validation
- ✅ Route parameter validation
- ✅ Multiple target validation
- ✅ Edge cases (empty body, undefined body)
- ✅ Error propagation for non-ZodError errors
- ✅ Real-world schemas (order creation, shipment status update)

Run tests with:

```bash
npm test -- validation.middleware.test.ts
```

## Best Practices

1. **Define schemas at the module level** - Reuse schemas across routes and tests
2. **Use descriptive error messages** - Help frontend developers understand validation failures
3. **Validate early** - Apply validation middleware before business logic
4. **Keep schemas focused** - One schema per endpoint/operation
5. **Use TypeScript inference** - Let Zod infer types for better type safety
6. **Test your schemas** - Write unit tests for complex validation logic

## Example: Complete Route with Validation

```typescript
import { Router } from 'express';
import { z } from 'zod';
import { validate, verifyToken, requireRole, asyncHandler } from '../middleware';
import { orderController } from '../controllers/order.controller';

const router = Router();

// Schema definitions
const createOrderSchema = z.object({
  sellerId: z.string().uuid('Invalid seller ID format'),
  items: z.array(
    z.object({
      productId: z.string().uuid('Invalid product ID format'),
      quantity: z.number().int().positive('Quantity must be positive'),
      pricePerUnit: z.number().positive('Price must be positive')
    })
  ).min(1, 'At least one item is required')
});

// Route with full middleware chain
router.post(
  '/orders',
  verifyToken,                          // 1. Verify JWT token
  requireRole('BUYER'),                 // 2. Check user role
  validate(createOrderSchema),          // 3. Validate request body
  asyncHandler(orderController.create)  // 4. Handle request
);

export default router;
```
