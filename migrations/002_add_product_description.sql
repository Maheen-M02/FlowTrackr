-- Migration: Add description column to products table
-- Date: 2026-02-19
-- Purpose: Complete the products CRUD feature with description field

-- Add description column
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS description TEXT;

-- Add comment for documentation
COMMENT ON COLUMN products.description IS 'Detailed description of the product';

-- Verify the column was added
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_name = 'products' 
    AND column_name = 'description'
  ) THEN
    RAISE NOTICE 'Description column added successfully to products table';
  ELSE
    RAISE EXCEPTION 'Failed to add description column to products table';
  END IF;
END $$;
