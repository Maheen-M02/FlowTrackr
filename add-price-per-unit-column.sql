-- Add price_per_unit column to order_items table
ALTER TABLE order_items 
ADD COLUMN IF NOT EXISTS price_per_unit DECIMAL(10, 2) NOT NULL DEFAULT 0;

-- Update comment
COMMENT ON COLUMN order_items.price_per_unit IS 'Price per unit at the time of order';
