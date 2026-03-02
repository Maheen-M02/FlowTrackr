-- Create Test Users for MSME Logistics Backend
-- Run this in Supabase SQL Editor AFTER creating users in Authentication

-- First, create users in Supabase Dashboard (Authentication > Users):
-- 1. buyer@test.com
-- 2. seller@test.com  
-- 3. driver@test.com

-- Then get their UUIDs from the auth.users table and replace below:

-- Check existing auth users
SELECT id, email FROM auth.users;

-- Add roles to app_users table (replace the UUIDs with actual ones from above)
INSERT INTO app_users (user_id, name, role)
VALUES 
  ('REPLACE-WITH-BUYER-UUID', 'Test Buyer', 'BUYER'),
  ('REPLACE-WITH-SELLER-UUID', 'Test Seller', 'SELLER'),
  ('REPLACE-WITH-DRIVER-UUID', 'Test Driver', 'DRIVER')
ON CONFLICT (user_id) DO UPDATE SET 
  name = EXCLUDED.name,
  role = EXCLUDED.role;

-- Verify the users were created
SELECT * FROM app_users;

-- Optional: Create sample data for testing

-- Create a buyer record
INSERT INTO buyers (buyer_id, name, contact_info)
VALUES 
  ('REPLACE-WITH-BUYER-UUID', 'Test Buyer', '{"phone": "1234567890", "address": "123 Test St"}')
ON CONFLICT (buyer_id) DO NOTHING;

-- Create a seller record
INSERT INTO sellers (seller_id, name, contact_info)
VALUES 
  ('REPLACE-WITH-SELLER-UUID', 'Test Seller', '{"phone": "0987654321", "address": "456 Seller Ave"}')
ON CONFLICT (seller_id) DO NOTHING;

-- Create a driver record
INSERT INTO drivers (driver_id, name, contact_info, status)
VALUES 
  ('REPLACE-WITH-DRIVER-UUID', 'Test Driver', '{"phone": "5555555555", "license": "DL123456"}', 'AVAILABLE')
ON CONFLICT (driver_id) DO NOTHING;

-- Create buyer-seller mapping (so buyer can order from seller)
INSERT INTO buyer_seller_mapping (buyer_id, seller_id, status)
VALUES 
  ('REPLACE-WITH-BUYER-UUID', 'REPLACE-WITH-SELLER-UUID', 'APPROVED')
ON CONFLICT (buyer_id, seller_id) DO NOTHING;

-- Create a sample product
INSERT INTO products (product_id, seller_id, name, description, price)
VALUES 
  (gen_random_uuid(), 'REPLACE-WITH-SELLER-UUID', 'Test Product', 'A sample product for testing', 100.00)
ON CONFLICT DO NOTHING
RETURNING product_id;

-- Create inventory for the product (use the product_id from above)
INSERT INTO inventory (product_id, available_quantity, reserved_quantity)
VALUES 
  ('REPLACE-WITH-PRODUCT-UUID', 100, 0)
ON CONFLICT (product_id) DO NOTHING;

-- Verify everything
SELECT 'Users' as table_name, COUNT(*) as count FROM app_users
UNION ALL
SELECT 'Buyers', COUNT(*) FROM buyers
UNION ALL
SELECT 'Sellers', COUNT(*) FROM sellers
UNION ALL
SELECT 'Drivers', COUNT(*) FROM drivers
UNION ALL
SELECT 'Products', COUNT(*) FROM products
UNION ALL
SELECT 'Inventory', COUNT(*) FROM inventory
UNION ALL
SELECT 'Buyer-Seller Mappings', COUNT(*) FROM buyer_seller_mapping;
