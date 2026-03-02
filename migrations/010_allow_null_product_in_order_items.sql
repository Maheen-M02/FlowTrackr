-- Migration: Allow NULL product_id in order_items
-- This allows products to be deleted while preserving order history

-- Make product_id nullable in order_items
ALTER TABLE order_items 
ALTER COLUMN product_id DROP NOT NULL;

-- Add a comment to explain why this is nullable
COMMENT ON COLUMN order_items.product_id IS 'Product ID - can be NULL if product was deleted after order was placed';
