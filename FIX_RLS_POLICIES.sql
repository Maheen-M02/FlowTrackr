-- ============================================
-- FIX RLS POLICIES FOR ORDER FLOW
-- ============================================
-- This SQL disables Row Level Security on key tables
-- to allow the backend service role to perform operations
-- 
-- Run this in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/jpzxlfpovkscgfhjalkx/sql
-- ============================================

-- Disable RLS on orders table
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;

-- Disable RLS on order_items table
ALTER TABLE order_items DISABLE ROW LEVEL SECURITY;

-- Disable RLS on products table (if enabled)
ALTER TABLE products DISABLE ROW LEVEL SECURITY;

-- Disable RLS on inventory table (if enabled)
ALTER TABLE inventory DISABLE ROW LEVEL SECURITY;

-- Verify RLS is disabled
SELECT 
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables 
WHERE tablename IN ('orders', 'order_items', 'products', 'inventory')
  AND schemaname = 'public';

-- Expected output: rowsecurity should be 'false' for all tables
