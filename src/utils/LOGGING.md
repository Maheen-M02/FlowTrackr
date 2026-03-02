# Logging Infrastructure

This document describes the logging infrastructure implemented for the MSME Smart Logistics Platform backend.

## Overview

The logging system uses Winston for structured logging with JSON formatting in production and human-readable formatting in development. It provides comprehensive logging for HTTP requests, database queries, authentication failures, and authorization failures.

## Features

- **Structured JSON Logging**: All logs in production are formatted as JSON for easy parsing and analysis
- **Environment-Specific Formatting**: Human-readable logs in development, JSON in production
- **Log Levels**: Supports debug, info, warn, and error levels
- **Request Logging**: Automatically logs all HTTP requests with method, path, status code, and duration
- **Database Query Logging**: Logs all database queries with execution time
- **Authentication/Authorization Logging**: Specialized logging for security events
- **File Logging**: In production, logs are written to files (error.log and combined.log)

## Configuration

Log level is configured via the `LOG_LEVEL` environment variable:

```env
LOG_LEVEL=info  # Options: debug, info, warn, error
NODE_ENV=development  # Options: development, staging, production
```

## Usage

### Basic Logging

```typescript
import { logger } from './utils/logger';

// Info level
logger.info('Order created successfully', { orderId: '123', buyerId: 'buyer-456' });

// Debug level (only shown when LOG_LEVEL=debug)
logger.debug('Processing order items', { itemCount: 5 });

// Warning level
logger.warn('Low inventory detected', { productId: 'prod-789', quantity: 2 });

// Error level
logger.error('Failed to process payment', { 
  orderId: '123', 
  error: error.message,
  stack: error.stack 
});
```

### Request Logging Middleware

The request logging middleware automatically logs all incoming HTTP requests:

```typescript
import express from 'express';
import { requestLogger } from './middleware/logging.middleware';

const app = express();

// Apply request logging middleware
app.use(requestLogger);

// All requests will now be logged with:
// - HTTP method
// - Request path
// - Status code
// - Duration in milliseconds
```

Example log output:
```json
{
  "level": "info",
  "message": "HTTP Request",
  "method": "POST",
  "path": "/api/v1/orders",
  "statusCode": 201,
  "duration": "150ms",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "service": "msme-logistics-backend"
}
```

### Database Query Logging

The Supabase client wrapper automatically logs all database queries:

```typescript
import { supabaseClient } from './config/supabase';

// Query logging is automatic
const result = await supabaseClient.query('orders');

// RPC calls are also logged
const data = await supabaseClient.rpc('reserve_inventory', { 
  productId: 'prod-123', 
  quantity: 5 
});
```

Example log output:
```json
{
  "level": "debug",
  "message": "Database Query",
  "query": "RPC: reserve_inventory",
  "duration": "45ms",
  "params": { "productId": "prod-123", "quantity": 5 },
  "timestamp": "2024-01-15T10:30:45.123Z",
  "service": "msme-logistics-backend"
}
```

### Authentication Failure Logging

```typescript
import { logAuthFailure } from './utils/logger';

// Log authentication failure
logAuthFailure('user-123', 'user@example.com', 'Invalid token');
```

Example log output:
```json
{
  "level": "warn",
  "message": "Authentication Failure",
  "userId": "user-123",
  "email": "user@example.com",
  "reason": "Invalid token",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "service": "msme-logistics-backend"
}
```

### Authorization Failure Logging

```typescript
import { logAuthzFailure } from './utils/logger';

// Log authorization failure
logAuthzFailure('user-123', '/api/v1/orders/456', 'confirm');
```

Example log output:
```json
{
  "level": "warn",
  "message": "Authorization Failure",
  "userId": "user-123",
  "resource": "/api/v1/orders/456",
  "action": "confirm",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "service": "msme-logistics-backend"
}
```

## Log Levels

### Debug
- Database queries with execution time
- Detailed operation traces
- Only shown when `LOG_LEVEL=debug`

### Info
- HTTP requests and responses
- Successful operations
- Application lifecycle events (startup, shutdown)

### Warn
- Authentication failures
- Authorization failures
- Deprecated API usage
- Non-critical errors

### Error
- Application errors
- Database errors
- External service failures
- Unhandled exceptions

## Production Logging

In production (`NODE_ENV=production`), logs are:

1. **Formatted as JSON** for structured logging
2. **Written to console** for container log collection
3. **Written to files**:
   - `logs/error.log` - Error level logs only
   - `logs/combined.log` - All logs

## Best Practices

1. **Use appropriate log levels**: Don't log everything at info level
2. **Include context**: Add relevant IDs and metadata to logs
3. **Don't log sensitive data**: Avoid logging passwords, tokens, or PII
4. **Use structured logging**: Pass objects instead of string concatenation
5. **Log errors with stack traces**: Include error.stack for debugging

### Good Example
```typescript
logger.info('Order created', { 
  orderId: order.id, 
  buyerId: order.buyerId,
  itemCount: order.items.length 
});
```

### Bad Example
```typescript
logger.info(`Order ${order.id} created by ${order.buyerId} with ${order.items.length} items`);
```

## Testing

The logging infrastructure includes comprehensive unit tests:

- `src/utils/__tests__/logger.test.ts` - Tests for logger utility functions
- `src/middleware/__tests__/logging.middleware.test.ts` - Tests for request logging middleware

Run tests with:
```bash
npm test -- --testPathPattern="logger.test.ts|logging.middleware.test.ts"
```

## Requirements Satisfied

This logging infrastructure satisfies the following requirements:

- **15.1**: Log all incoming HTTP requests with method, path, and timestamp
- **15.2**: Log all database queries with execution time
- **15.3**: Log all errors with stack traces
- **15.4**: Log authentication failures with user_id
- **15.5**: Log authorization failures with user_id and attempted resource
- **15.6**: Use structured logging with JSON format
- **15.7**: Support different log levels (debug, info, warn, error)
