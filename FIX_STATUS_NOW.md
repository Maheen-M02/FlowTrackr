# 🎯 Fix Order Status Constraint Error

## Error Message
```
Failed to update order: new row for relation "orders" violates check constraint "orders_status_check"
```

## Problem
The database has a CHECK constraint on the `orders.status` column that doesn't match the status values used by the application.

## Solution (2 minutes)

### Step 1: Open Supabase SQL Editor
Go to: https://supabase.com/dashboard/project/jpzxlfpovkscgfhjalkx/sql

### Step 2: Click "New Query"

### Step 3: Copy and Paste This SQL

```sql
-- Fix orders status check constraint
-- This ensures the database accepts the status values used by the application

-- First, drop the existing constraint if it exists
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;

-- Add the correct constraint with all valid status values
ALTER TABLE orders ADD CONSTRAINT orders_status_check 
  CHECK (status IN ('PENDING', 'CONFIRMED', 'REJECTED', 'COMPLETED'));

-- Verify the constraint
SELECT 
  conname as constraint_name,
  pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint
WHERE conrelid = 'orders'::regclass
  AND contype = 'c'
  AND conname = 'orders_status_check';
```

### Step 4: Click "Run"

You should see output showing the constraint definition:
```
constraint_name: orders_status_check
constraint_definition: CHECK ((status = ANY (ARRAY['PENDING'::text, 'CONFIRMED'::text, 'REJECTED'::text, 'COMPLETED'::text])))
```

### Step 5: Test It

1. Go to browser: http://localhost:5173
2. Login as buyer: `buyer@test.com` / `Test123!@#`
3. Add product to cart
4. Place order → Should work ✅
5. Logout
6. Login as seller: `seller@test.com` / `Test123!@#`
7. Click "Confirm" or "Reject" on pending order → Should work ✅

## What Was Wrong

The database constraint was likely:
- Missing some status values (e.g., only had 'pending', 'confirmed')
- Using different case (e.g., 'pending' instead of 'PENDING')
- Using an old enum type that doesn't match the current code

## What This Fixes

- ✅ Allows creating orders with status 'PENDING'
- ✅ Allows updating orders to 'CONFIRMED'
- ✅ Allows updating orders to 'REJECTED'
- ✅ Allows updating orders to 'COMPLETED'
- ✅ Prevents invalid status values

## Valid Status Transitions

According to the order state machine:

1. **PENDING** → Can transition to:
   - CONFIRMED (seller accepts)
   - REJECTED (seller rejects)

2. **CONFIRMED** → Can transition to:
   - COMPLETED (shipment delivered)

3. **REJECTED** → Terminal state (no further transitions)

4. **COMPLETED** → Terminal state (no further transitions)

## If Still Not Working

1. Check backend logs for the exact error
2. Run this test:
   ```bash
   node check-status-constraint-simple.js
   ```
3. Verify the constraint was applied:
   - Go to Supabase Dashboard
   - Navigate to Table Editor → orders table
   - Check the status column definition

## Alternative: Use Enum Type

If you prefer using PostgreSQL enum types instead of CHECK constraints:

```sql
-- Create enum type
CREATE TYPE order_status AS ENUM ('PENDING', 'CONFIRMED', 'REJECTED', 'COMPLETED');

-- Alter table to use enum
ALTER TABLE orders 
  ALTER COLUMN status TYPE order_status 
  USING status::order_status;
```

But the CHECK constraint approach is simpler and works just as well.
