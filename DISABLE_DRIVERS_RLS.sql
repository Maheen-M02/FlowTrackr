-- Fix driver lookup issues by disabling RLS on drivers table
-- This allows SERVICE_ROLE_KEY to bypass all access restrictions
-- Run this in Supabase SQL Editor

ALTER TABLE drivers DISABLE ROW LEVEL SECURITY;

-- Verify RLS is disabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'drivers';

-- Expected result: rowsecurity = false
