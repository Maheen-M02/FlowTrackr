-- Migration 006: Add delivery address fields to orders table
-- This enables drivers to see delivery locations and navigate to them

-- Add delivery address fields to orders
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS delivery_address TEXT,
ADD COLUMN IF NOT EXISTS delivery_latitude DECIMAL(10, 8),
ADD COLUMN IF NOT EXISTS delivery_longitude DECIMAL(11, 8),
ADD COLUMN IF NOT EXISTS delivery_instructions TEXT;

-- Add comment
COMMENT ON COLUMN orders.delivery_address IS 'Full delivery address as text';
COMMENT ON COLUMN orders.delivery_latitude IS 'Delivery location latitude for map navigation';
COMMENT ON COLUMN orders.delivery_longitude IS 'Delivery location longitude for map navigation';
COMMENT ON COLUMN orders.delivery_instructions IS 'Special delivery instructions from buyer';
