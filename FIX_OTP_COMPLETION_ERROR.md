# Fix: Database Operation Failed on OTP Completion

## Problem
When driver enters OTP and clicks "Complete Order", getting "Database operation failed" error.

## Root Cause
The driver lookup is failing due to RLS (Row Level Security) policies blocking the query, even with SERVICE_ROLE_KEY.

## Solution

### Step 1: Apply SQL Fix (CRITICAL)

Go to Supabase Dashboard → SQL Editor and run:

```sql
-- Disable RLS on all tables
ALTER TABLE drivers DISABLE ROW LEVEL SECURITY;
ALTER TABLE shipments DISABLE ROW LEVEL SECURITY;
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE order_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE otp_verifications DISABLE ROW LEVEL SECURITY;
ALTER TABLE payments DISABLE ROW LEVEL SECURITY;
ALTER TABLE inventory DISABLE ROW LEVEL SECURITY;
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE app_users DISABLE ROW LEVEL SECURITY;

-- Create notifications table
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

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;
```

### Step 2: Restart Backend

```bash
cd msme-logistics-backend

# Stop any running backend (Ctrl+C if running in terminal)

# Start backend
npm start
```

### Step 3: Test the Flow

```bash
# Run the test script
node test-complete-flow-with-otp.js
```

## Expected Flow

1. ✅ Driver logs in
2. ✅ Gets list of shipments
3. ✅ Completes delivery (generates OTP)
4. ✅ Enters OTP and completes order
5. ✅ Shipment status → COMPLETED
6. ✅ OTP marked as verified
7. ✅ Inventory deducted
8. ✅ Driver status → AVAILABLE
9. ✅ Payment created
10. ✅ Order status → COMPLETED

## Verify Fix Worked

Run this SQL to check RLS is disabled:

```sql
SELECT 
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'drivers', 'shipments', 'orders', 'otp_verifications'
  )
ORDER BY tablename;
```

All should show `rls_enabled: false`

## If Still Failing

1. **Check backend logs** for specific error
2. **Verify driver exists**:
   ```sql
   SELECT * FROM drivers WHERE user_id = '2eecd559-2eaf-41db-86a3-3a271061857e';
   ```
3. **Check OTP exists and not verified**:
   ```sql
   SELECT * FROM otp_verifications WHERE shipment_id = YOUR_SHIPMENT_ID ORDER BY otp_id DESC LIMIT 1;
   ```
4. **Reset OTP if needed**:
   ```sql
   UPDATE otp_verifications SET verified = false WHERE shipment_id = YOUR_SHIPMENT_ID;
   ```

## Common Errors

### "Driver not found"
- RLS not disabled on drivers table
- Run: `ALTER TABLE drivers DISABLE ROW LEVEL SECURITY;`

### "OTP has already been used"
- OTP was verified in previous attempt
- Reset: `UPDATE otp_verifications SET verified = false WHERE shipment_id = X;`

### "Database operation failed"
- Generic error, check backend logs
- Usually means RLS is blocking a query
- Disable RLS on all tables

## Production Note

⚠️ **Before production**, you MUST:
1. Re-enable RLS on all tables
2. Create proper RLS policies
3. Test with different user roles
4. Ensure SERVICE_ROLE_KEY is only used server-side
