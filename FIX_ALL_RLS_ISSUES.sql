-- Fix all RLS issues that are blocking the complete delivery flow
-- Run this in Supabase SQL Editor

-- 1. Disable RLS on drivers table (CRITICAL - fixes driver lookup)
ALTER TABLE drivers DISABLE ROW LEVEL SECURITY;

-- 2. Disable RLS on all related tables for development
ALTER TABLE shipments DISABLE ROW LEVEL SECURITY;
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE order_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE otp_verifications DISABLE ROW LEVEL SECURITY;
ALTER TABLE payments DISABLE ROW LEVEL SECURITY;
ALTER TABLE inventory DISABLE ROW LEVEL SECURITY;
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE app_users DISABLE ROW LEVEL SECURITY;

-- 3. Create notifications table if it doesn't exist
CREATE TABLE IF NOT EXISTS notifications (
  notification_id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  data JSONB,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Create indexes for notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);

-- 5. Disable RLS on notifications
ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;

-- 6. Verify all tables have RLS disabled
SELECT 
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'drivers', 'shipments', 'orders', 'order_items', 
    'otp_verifications', 'payments', 'inventory', 
    'products', 'app_users', 'notifications'
  )
ORDER BY tablename;
