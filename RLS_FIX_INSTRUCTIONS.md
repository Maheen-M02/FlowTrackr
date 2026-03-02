# FIX: Disable RLS on Shipments Table

## The Problem
Row Level Security (RLS) is blocking shipment creation even though the backend uses SERVICE_ROLE_KEY.

Error: `new row violates row-level security policy for table "shipments"`

## Root Cause
The `execute_sql` RPC function doesn't preserve the service role context, so RLS policies are still enforced.

## Quick Fix
Run this SQL in Supabase Dashboard:

```sql
ALTER TABLE shipments DISABLE ROW LEVEL SECURITY;
```

This will allow all operations on the shipments table.

## How to Apply
1. Open Supabase Dashboard
2. Go to SQL Editor
3. Paste the SQL above
4. Click "Run"

## Test After Fix
```bash
node test-confirm-with-logging.js
```

Expected: ✅ Order confirmed successfully!

## Better Long-term Solution
Instead of using `execute_sql` RPC, use Supabase client's `.from()` methods directly:

```typescript
// Instead of:
await this.client.queryOne(sql, params);

// Use:
const { data, error } = await this.client.getClient()
  .from('shipments')
  .insert(shipmentData)
  .select()
  .single();
```

This way, the SERVICE_ROLE_KEY will properly bypass RLS.

## Why This Happened
The shipments table was created with RLS enabled and policies that don't account for the execute_sql RPC function's security context.

## Files to Check
- `src/config/supabase.ts` - Uses SERVICE_ROLE_KEY ✅
- `src/repositories/base.repository.ts` - Uses execute_sql RPC ⚠️
- `migrations/007_fix_shipments_driver_id.sql` - Created RLS policies

## Alternative: Fix execute_sql Function
Make the execute_sql function run with SECURITY DEFINER:

```sql
CREATE OR REPLACE FUNCTION execute_sql(query text, params jsonb DEFAULT '[]'::jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER  -- Run with creator's privileges
AS $$
-- function body
$$;
```

But for now, disabling RLS is the quickest fix.
