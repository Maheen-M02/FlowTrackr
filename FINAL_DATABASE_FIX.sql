-- FINAL DATABASE FIX
-- This handles existing data and converts column types properly

-- Step 1: Drop ALL foreign key constraints
DO $$ 
DECLARE r RECORD;
BEGIN
    FOR r IN (SELECT constraint_name FROM information_schema.table_constraints WHERE table_name = 'orders' AND constraint_type = 'FOREIGN KEY') LOOP
        EXECUTE 'ALTER TABLE orders DROP CONSTRAINT IF EXISTS ' || quote_ident(r.constraint_name);
    END LOOP;
    FOR r IN (SELECT constraint_name FROM information_schema.table_constraints WHERE table_name = 'shipments' AND constraint_type = 'FOREIGN KEY') LOOP
        EXECUTE 'ALTER TABLE shipments DROP CONSTRAINT IF EXISTS ' || quote_ident(r.constraint_name);
    END LOOP;
    FOR r IN (SELECT constraint_name FROM information_schema.table_constraints WHERE table_name = 'buyer_seller_mapping' AND constraint_type = 'FOREIGN KEY') LOOP
        EXECUTE 'ALTER TABLE buyer_seller_mapping DROP CONSTRAINT IF EXISTS ' || quote_ident(r.constraint_name);
    END LOOP;
END $$;

-- Step 2: Clear existing data (since it has invalid IDs anyway)
TRUNCATE TABLE orders CASCADE;
TRUNCATE TABLE shipments CASCADE;
TRUNCATE TABLE buyer_seller_mapping CASCADE;

-- Step 3: Change column types to UUID
ALTER TABLE orders ALTER COLUMN buyer_id TYPE UUID USING NULL;
ALTER TABLE orders ALTER COLUMN seller_id TYPE UUID USING NULL;
ALTER TABLE shipments ALTER COLUMN driver_id TYPE UUID USING NULL;
ALTER TABLE buyer_seller_mapping ALTER COLUMN buyer_id TYPE UUID USING NULL;
ALTER TABLE buyer_seller_mapping ALTER COLUMN seller_id TYPE UUID USING NULL;

-- Step 4: Recreate foreign key constraints
ALTER TABLE orders ADD CONSTRAINT orders_buyer_id_fkey FOREIGN KEY (buyer_id) REFERENCES app_users(user_id) ON DELETE CASCADE;
ALTER TABLE orders ADD CONSTRAINT orders_seller_id_fkey FOREIGN KEY (seller_id) REFERENCES app_users(user_id) ON DELETE CASCADE;
ALTER TABLE shipments ADD CONSTRAINT shipments_driver_id_fkey FOREIGN KEY (driver_id) REFERENCES app_users(user_id) ON DELETE CASCADE;
ALTER TABLE buyer_seller_mapping ADD CONSTRAINT buyer_seller_mapping_buyer_id_fkey FOREIGN KEY (buyer_id) REFERENCES app_users(user_id) ON DELETE CASCADE;
ALTER TABLE buyer_seller_mapping ADD CONSTRAINT buyer_seller_mapping_seller_id_fkey FOREIGN KEY (seller_id) REFERENCES app_users(user_id) ON DELETE CASCADE;

-- Step 5: Verify the changes
SELECT 
  table_name,
  column_name,
  data_type
FROM information_schema.columns
WHERE table_name IN ('orders', 'shipments', 'buyer_seller_mapping', 'app_users')
  AND column_name LIKE '%_id'
ORDER BY table_name, ordinal_position;
