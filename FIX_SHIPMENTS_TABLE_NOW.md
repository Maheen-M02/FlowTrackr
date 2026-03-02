# FIX SHIPMENTS TABLE - CRITICAL

## The Problem
The `shipments` table has `driver_id` as UUID type, but the `drivers` table has `driver_id` as INTEGER.
This causes the error: `invalid input syntax for type uuid: "1"`

## Solution
Run this SQL in Supabase SQL Editor to fix the table:

### Step 1: Open Supabase Dashboard
1. Go to your Supabase project
2. Click on "SQL Editor" in the left sidebar
3. Click "New Query"

### Step 2: Copy and Run This SQL

```sql
-- Drop existing shipments table (it's empty anyway)
DROP TABLE IF EXISTS shipments CASCADE;

-- Recreate with correct driver_id type (INTEGER)
CREATE TABLE shipments (
  shipment_id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
  driver_id INTEGER NOT NULL REFERENCES drivers(driver_id) ON DELETE RESTRICT,
  pickup_address TEXT NOT NULL,
  drop_address TEXT NOT NULL,
  pickup_lat DECIMAL(10, 8) NOT NULL DEFAULT 0,
  pickup_lng DECIMAL(11, 8) NOT NULL DEFAULT 0,
  drop_lat DECIMAL(10, 8) NOT NULL DEFAULT 0,
  drop_lng DECIMAL(11, 8) NOT NULL DEFAULT 0,
  status VARCHAR(50) NOT NULL DEFAULT 'CREATED',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT shipments_status_check CHECK (status IN ('CREATED', 'ACCEPTED', 'IN_TRANSIT', 'DELIVERED', 'COMPLETED'))
);

-- Create indexes
CREATE INDEX idx_shipments_order_id ON shipments(order_id);
CREATE INDEX idx_shipments_driver_id ON shipments(driver_id);
CREATE INDEX idx_shipments_status ON shipments(status);

-- Enable RLS
ALTER TABLE shipments ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own shipments"
  ON shipments FOR SELECT
  USING (
    driver_id IN (
      SELECT driver_id FROM drivers WHERE user_id = auth.uid()
    )
    OR order_id IN (
      SELECT order_id FROM orders WHERE buyer_id = auth.uid() OR seller_id = auth.uid()
    )
  );

CREATE POLICY "System can insert shipments"
  ON shipments FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Drivers can update their shipments"
  ON shipments FOR UPDATE
  USING (
    driver_id IN (
      SELECT driver_id FROM drivers WHERE user_id = auth.uid()
    )
  );
```

### Step 3: Click "Run" button

You should see: "Success. No rows returned"

### Step 4: Verify the Fix

Run this test:
```bash
node check-shipments-direct.js
```

Expected output:
```
✅ Insert successful!
```

### Step 5: Test Order Confirmation

```bash
node test-full-confirm-flow.js
```

Expected output:
```
=== TEST PASSED ===
✅ Order confirmation with auto-shipment creation working!
```

## What Changed

**Before:**
- `driver_id UUID` (wrong - doesn't match drivers table)

**After:**
- `driver_id INTEGER` (correct - matches drivers table)

## Why This Happened

The shipments table was likely created with the wrong schema initially. The drivers table uses:
- `driver_id SERIAL PRIMARY KEY` (which is INTEGER)

But shipments was created with:
- `driver_id UUID`

This mismatch caused the foreign key relationship to fail.

## After Fix

Once this is applied:
1. Backend code will work correctly (already has `String(driver.driver_id)` but we need integer)
2. Actually, we need to update the controller to pass integer directly
3. Order confirmation will create shipments successfully
4. Driver assignment will work

## Update Controller After Fix

The controller currently has:
```typescript
String(driver.driver_id)
```

But since shipments now expects INTEGER, change it back to:
```typescript
driver.driver_id
```

File: `src/modules/orders/orders.controller.ts` line ~95
