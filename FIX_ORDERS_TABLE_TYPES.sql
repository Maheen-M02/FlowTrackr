-- Fix orders table to use UUID instead of bigint for foreign keys
-- This matches the app_users table which uses UUID for user_id

-- Step 1: Drop foreign key constraints if they exist
ALTER TABLE IF EXISTS orders DROP CONSTRAINT IF EXISTS orders_buyer_id_fkey;
ALTER TABLE IF EXISTS orders DROP CONSTRAINT IF EXISTS orders_seller_id_fkey;

-- Step 2: Change column types from bigint to UUID
ALTER TABLE orders ALTER COLUMN buyer_id TYPE UUID USING buyer_id::text::uuid;
ALTER TABLE orders ALTER COLUMN seller_id TYPE UUID USING seller_id::text::uuid;

-- Step 3: Recreate foreign key constraints
ALTER TABLE orders 
  ADD CONSTRAINT orders_buyer_id_fkey 
  FOREIGN KEY (buyer_id) REFERENCES app_users(user_id) ON DELETE CASCADE;

ALTER TABLE orders 
  ADD CONSTRAINT orders_seller_id_fkey 
  FOREIGN KEY (seller_id) REFERENCES app_users(user_id) ON DELETE CASCADE;

-- Also fix shipments table
ALTER TABLE IF EXISTS shipments DROP CONSTRAINT IF EXISTS shipments_driver_id_fkey;
ALTER TABLE shipments ALTER COLUMN driver_id TYPE UUID USING driver_id::text::uuid;
ALTER TABLE shipments 
  ADD CONSTRAINT shipments_driver_id_fkey 
  FOREIGN KEY (driver_id) REFERENCES app_users(user_id) ON DELETE CASCADE;

-- Check other tables that might need fixing
-- Fix buyer_seller_mapping if it exists
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'buyer_seller_mapping' AND column_name = 'buyer_id' AND data_type = 'bigint') THEN
    ALTER TABLE buyer_seller_mapping ALTER COLUMN buyer_id TYPE UUID USING buyer_id::text::uuid;
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'buyer_seller_mapping' AND column_name = 'seller_id' AND data_type = 'bigint') THEN
    ALTER TABLE buyer_seller_mapping ALTER COLUMN seller_id TYPE UUID USING seller_id::text::uuid;
  END IF;
END $$;

-- Verify the changes
SELECT 
  table_name,
  column_name,
  data_type
FROM information_schema.columns
WHERE table_name IN ('orders', 'shipments', 'buyer_seller_mapping')
  AND column_name LIKE '%_id'
ORDER BY table_name, ordinal_position;
