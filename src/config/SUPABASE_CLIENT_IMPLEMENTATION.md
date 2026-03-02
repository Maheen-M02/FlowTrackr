# Supabase Client Wrapper Implementation

## Overview

This document describes the enhanced Supabase client wrapper implementation that provides a robust database access layer with transaction support, error handling, and retry logic.

## Features Implemented

### 1. Interface Definition (Requirement 11.1)

Created `ISupabaseClient` interface that defines the contract for database operations:

```typescript
export interface ISupabaseClient {
  query<T>(sql: string, params?: any[]): Promise<T[]>;
  queryOne<T>(sql: string, params?: any[]): Promise<T | null>;
  execute(sql: string, params?: any[]): Promise<void>;
  transaction<T>(callback: (client: ISupabaseClient) => Promise<T>): Promise<T>;
  rpc<T>(functionName: string, params?: Record<string, unknown>): Promise<T>;
  getClient(): SupabaseClientType;
  verifyToken(token: string): Promise<any>;
}
```

### 2. CRUD Operations (Requirement 11.2)

Implemented comprehensive database operation methods:

- **query()**: Execute SQL queries and return multiple rows
- **queryOne()**: Execute SQL queries and return a single row or null
- **execute()**: Execute SQL statements without returning data
- **rpc()**: Call database RPC functions with parameters

All methods use parameterized queries to prevent SQL injection (Requirement 11.5).

### 3. Transaction Support (Requirements 11.3, 11.4)

Implemented full transaction support with automatic rollback:

```typescript
public async transaction<T>(callback: (client: ISupabaseClient) => Promise<T>): Promise<T> {
  // Begin transaction
  await this.client.rpc('begin_transaction');
  
  try {
    // Execute callback with transaction client
    const result = await callback(this);
    
    // Commit transaction
    await this.client.rpc('commit_transaction');
    
    return result;
  } catch (error) {
    // Rollback on error
    await this.client.rpc('rollback_transaction');
    throw error;
  }
}
```

### 4. Connection Error Handling (Requirement 11.6)

Implemented comprehensive error handling with specific error codes:

- **23505** (unique violation) → 409 Conflict
- **23503** (foreign key violation) → 400 Bad Request
- **23514** (check constraint) → 400 Bad Request
- **42501** (permission denied) → 403 Forbidden
- **Connection errors** → 503 Service Unavailable
- **Unknown errors** → 500 Internal Server Error

### 5. Retry Logic for Transient Errors (Requirement 11.7)

Implemented exponential backoff retry logic for transient errors:

```typescript
const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  initialDelayMs: 100,
  maxDelayMs: 5000,
  backoffMultiplier: 2,
};
```

**Transient errors detected:**
- Connection timeouts
- Connection refused (ECONNREFUSED)
- Host not found (ENOTFOUND)
- PostgreSQL serialization failures (40001)
- Deadlock detected (40p01)
- Connection exceptions (08000, 08003, 08006)
- Cannot connect now (57p03)

**Retry behavior:**
- Retries up to 3 times for transient errors
- Uses exponential backoff (100ms, 200ms, 400ms, 800ms)
- Caps delay at 5000ms
- Does NOT retry non-transient errors (constraint violations, permission errors)
- Logs retry attempts with warnings

### 6. Query Logging (Requirement 15.2)

All database operations are logged with execution time:

```typescript
const startTime = Date.now();
// ... execute operation ...
const duration = Date.now() - startTime;
logQuery(sql, duration, params);
```

### 7. Singleton Pattern

Implemented singleton pattern to ensure only one database connection pool exists:

```typescript
public static getInstance(): SupabaseClientWrapper {
  if (!SupabaseClientWrapper.instance) {
    SupabaseClientWrapper.instance = new SupabaseClientWrapper();
  }
  return SupabaseClientWrapper.instance;
}
```

## Usage Examples

### Basic Query

```typescript
import { supabaseClient } from './config/supabase';

// Query multiple rows
const users = await supabaseClient.query<User>(
  'SELECT * FROM users WHERE role = $1',
  ['BUYER']
);

// Query single row
const user = await supabaseClient.queryOne<User>(
  'SELECT * FROM users WHERE id = $1',
  [userId]
);

// Execute statement
await supabaseClient.execute(
  'UPDATE users SET last_login = NOW() WHERE id = $1',
  [userId]
);
```

### Transaction

```typescript
const order = await supabaseClient.transaction(async (client) => {
  // Create order
  const order = await client.queryOne<Order>(
    'INSERT INTO orders (buyer_id, seller_id, status) VALUES ($1, $2, $3) RETURNING *',
    [buyerId, sellerId, 'PENDING']
  );
  
  // Create order items
  for (const item of items) {
    await client.execute(
      'INSERT INTO order_items (order_id, product_id, quantity) VALUES ($1, $2, $3)',
      [order.order_id, item.productId, item.quantity]
    );
  }
  
  // Reserve inventory
  await client.rpc('reserve_inventory', {
    product_id: item.productId,
    quantity: item.quantity
  });
  
  return order;
});
```

### RPC Function Call

```typescript
// Call database function
await supabaseClient.rpc('reserve_inventory', {
  product_id: productId,
  quantity: 5
});

// Call function and get result
const stats = await supabaseClient.rpc<Stats>('get_order_stats', {
  seller_id: sellerId
});
```

### Token Verification

```typescript
const user = await supabaseClient.verifyToken(jwtToken);
console.log(user.id, user.email);
```

## Error Handling

All methods throw `AppError` instances with appropriate status codes:

```typescript
try {
  await supabaseClient.query('SELECT * FROM users');
} catch (error) {
  if (error instanceof AppError) {
    console.error(`Database error (${error.statusCode}): ${error.message}`);
  }
}
```

## Testing

Comprehensive unit tests cover:
- Interface contract validation
- Error handling with correct status codes
- Retry configuration and exponential backoff
- SQL injection prevention
- Transaction semantics
- Implementation notes for singleton, connection pooling, logging, and retry logic

Run tests:
```bash
npm test -- supabase.test.ts
```

## Requirements Satisfied

- ✅ 11.1: Repository layer provides reusable Supabase client wrapper
- ✅ 11.2: Implements methods for CRUD operations on each table
- ✅ 11.3: Uses database transactions when multiple operations must succeed together
- ✅ 11.4: Rollbacks all changes when a transaction fails
- ✅ 11.5: Uses parameterized queries to prevent SQL injection
- ✅ 11.6: Handles database connection errors gracefully
- ✅ 11.7: Implements retry logic for transient database errors
- ✅ 15.2: Logs all database queries with execution time

## Future Enhancements

Potential improvements for future iterations:

1. **Connection Pool Configuration**: Expose connection pool settings
2. **Query Builder**: Add type-safe query builder methods
3. **Prepared Statements**: Cache prepared statements for frequently used queries
4. **Metrics**: Add detailed metrics for query performance monitoring
5. **Read Replicas**: Support read replica routing for read-heavy operations
6. **Circuit Breaker**: Add circuit breaker pattern for cascading failure prevention
