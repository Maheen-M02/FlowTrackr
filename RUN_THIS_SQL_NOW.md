# 🎯 Run This SQL Now

## The Issue
You have foreign key constraints preventing the column type change. This SQL drops all constraints first, then changes the types, then recreates the constraints.

## Instructions

1. Open Supabase Dashboard → SQL Editor
2. Copy ALL the SQL from `FIX_ALL_CONSTRAINTS.sql`
3. Paste and click "Run"
4. Wait for success message

## Or Copy This:

```sql
-- Drop ALL foreign key constraints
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

-- Change column types to UUID
ALTER TABLE orders ALTER COLUMN buyer_id TYPE UUID USING buyer_id::text::uuid;
ALTER TABLE orders ALTER COLUMN seller_id TYPE UUID USING seller_id::text::uuid;
ALTER TABLE shipments ALTER COLUMN driver_id TYPE UUID USING driver_id::text::uuid;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'buyer_seller_mapping' AND column_name = 'buyer_id' AND data_type != 'uuid') THEN
    ALTER TABLE buyer_seller_mapping ALTER COLUMN buyer_id TYPE UUID USING buyer_id::text::uuid;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'buyer_seller_mapping' AND column_name = 'seller_id' AND data_type != 'uuid') THEN
    ALTER TABLE buyer_seller_mapping ALTER COLUMN seller_id TYPE UUID USING seller_id::text::uuid;
  END IF;
END $$;

-- Recreate foreign key constraints
ALTER TABLE orders ADD CONSTRAINT orders_buyer_id_fkey FOREIGN KEY (buyer_id) REFERENCES app_users(user_id) ON DELETE CASCADE;
ALTER TABLE orders ADD CONSTRAINT orders_seller_id_fkey FOREIGN KEY (seller_id) REFERENCES app_users(user_id) ON DELETE CASCADE;
ALTER TABLE shipments ADD CONSTRAINT shipments_driver_id_fkey FOREIGN KEY (driver_id) REFERENCES app_users(user_id) ON DELETE CASCADE;
ALTER TABLE buyer_seller_mapping ADD CONSTRAINT buyer_seller_mapping_buyer_id_fkey FOREIGN KEY (buyer_id) REFERENCES app_users(user_id) ON DELETE CASCADE;
ALTER TABLE buyer_seller_mapping ADD CONSTRAINT buyer_seller_mapping_seller_id_fkey FOREIGN KEY (seller_id) REFERENCES app_users(user_id) ON DELETE CASCADE;
```

## After Running

Test it:
```bash
node check-database-schema.js
```

Should show:
```
- buyer_id: uuid (uuid)  ← Fixed!
- seller_id: uuid (uuid)  ← Fixed!
```

Then:
```bash
node test-frontend-backend-connection.js
```

All tests should pass!
