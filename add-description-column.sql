-- Add description column to products table
-- Run this in Supabase SQL Editor

-- Add the column
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS description TEXT;

-- Verify it was added
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'products'
ORDER BY ordinal_position;

-- Show sample data
SELECT product_id, name, description, price
FROM products
LIMIT 3;
