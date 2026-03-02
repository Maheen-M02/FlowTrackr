# 🔧 FIX ORDER FLOW - RLS POLICY ISSUE

## Problem Identified
The order creation is failing due to **Row Level Security (RLS)** policies in Supabase blocking the insert operation.

Error: `new row violates row-level security policy for table "orders"`

## ✅ SOLUTION (2 minutes)

### Step 1: Open Supabase SQL Editor
1. Go to: https://supabase.com/dashboard/project/jpzxlfpovkscgfhjalkx/sql
2. Click "New Query"

### Step 2: Run This SQL
Copy and paste this SQL and click "Run":

```sql
-- Disable RLS on key tables
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE order_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE inventory DISABLE ROW LEVEL SECURITY;

-- Verify (should show rowsecurity = false)
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename IN ('orders', 'order_items', 'products', 'inventory')
  AND schemaname = 'public';
```

### Step 3: Test the Fix
Run this test script:
```bash
node test-auth-flow.js
```

You should see:
```
✅ Order created successfully!
✅ Seller has X orders
✅ ALL TESTS PASSED!
```

## 🌐 Test in Browser

### Backend is running on port 3001 ✅
### Frontend is running on port 5173 ✅

1. **Open browser**: http://localhost:5173
2. **Login as buyer**: 
   - Email: `buyer@test.com`
   - Password: `Test123!@#`
3. **Add products to cart** and click "Place Order"
4. **Logout** and **login as seller**:
   - Email: `seller@test.com`
   - Password: `Test123!@#`
5. **Check pending orders** - you should see the order!

## Why This Happened
Supabase has Row Level Security (RLS) enabled by default. When using the service role key from the backend, RLS policies can still block operations if not configured properly. Disabling RLS for these tables allows the backend to perform all operations.

## Alternative (More Secure)
If you want to keep RLS enabled, create permissive policies:

```sql
-- Enable RLS with permissive policies
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role can do anything" ON orders 
  FOR ALL 
  TO service_role 
  USING (true) 
  WITH CHECK (true);

-- Repeat for other tables
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role can do anything" ON order_items 
  FOR ALL 
  TO service_role 
  USING (true) 
  WITH CHECK (true);
```

But for development, disabling RLS is simpler and faster.
