# Add price_per_unit Column to order_items Table

## Problem
The `order_items` table is missing the `price_per_unit` column, which is required for storing the price at the time of order.

## Solution
Run this SQL in your Supabase SQL Editor:

```sql
ALTER TABLE order_items 
ADD COLUMN IF NOT EXISTS price_per_unit DECIMAL(10, 2) NOT NULL DEFAULT 0;

COMMENT ON COLUMN order_items.price_per_unit IS 'Price per unit at the time of order';
```

## Steps
1. Go to your Supabase Dashboard
2. Navigate to SQL Editor
3. Paste the SQL above
4. Click "Run"

## Verification
After running, test with:
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'order_items';
```

You should see `price_per_unit` in the list.

## Alternative: Run via psql
If you have direct database access:
```bash
psql "your-connection-string" -f add-price-per-unit-column.sql
```
