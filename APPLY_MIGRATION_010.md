# Migration 010: Allow Product Deletion

## Problem
Products cannot be deleted if they have been ordered because of foreign key constraints.

## Solution
Make the `product_id` column in `order_items` nullable, so when a product is deleted, the order history is preserved with NULL product references.

## Steps to Apply

### Option 1: Supabase Dashboard (Recommended)
1. Go to your Supabase Dashboard
2. Navigate to SQL Editor
3. Run this SQL:

```sql
ALTER TABLE order_items 
ALTER COLUMN product_id DROP NOT NULL;
```

### Option 2: Direct Database Access
If you have direct PostgreSQL access, run the same SQL command.

## What This Does
- Allows `product_id` in `order_items` to be NULL
- When a product is deleted, the backend will:
  1. Set `product_id` to NULL in all related order_items
  2. Delete the inventory record
  3. Delete the product
- Order history is preserved (buyers can still see their orders)
- Product name and price are stored in order_items, so the order details remain intact

## Verification
After running the migration, try deleting a product that has orders. It should work without errors.
