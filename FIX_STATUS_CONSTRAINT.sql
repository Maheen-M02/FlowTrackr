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
