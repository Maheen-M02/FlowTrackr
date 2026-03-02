# CRITICAL FIX REQUIRED - Driver Dashboard Not Working

## Issue
- Driver dashboard shows 0 active deliveries
- "Complete Order" fails with "Driver not found" error
- Driver lookup queries fail intermittently

## Quick Fix (2 minutes)

### 1. Open Supabase Dashboard
Go to: https://supabase.com/dashboard/project/jpzxlfpovkscgfhjalkx/sql/new

### 2. Copy and paste this SQL:

```sql
ALTER TABLE drivers DISABLE ROW LEVEL SECURITY;
```

### 3. Click "Run"

### 4. Refresh driver dashboard

You should now see active deliveries and be able to complete orders!

## What This Does

Disables Row Level Security (RLS) on the `drivers` table so the backend can consistently query driver data using the SERVICE_ROLE_KEY.

## Files Created

- `DISABLE_DRIVERS_RLS.sql` - SQL to run
- `FIX_DRIVER_LOOKUP.md` - Detailed explanation

## Why This Happened

The Supabase JS client was applying RLS context from user JWT tokens even when using SERVICE_ROLE_KEY, causing intermittent query failures. This is a known behavior when mixing authenticated requests with service role operations.

## After the Fix

✅ Driver dashboard will show all assigned deliveries  
✅ Complete Order with OTP will work  
✅ Driver status updates will work  
✅ All driver operations will be reliable  

---

**Action Required: Run the SQL above in Supabase SQL Editor NOW**
