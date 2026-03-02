# 🚨 URGENT FIX - Apply This Now

## Problem Found

The `execute_sql` function exists but has a bug - it's double-quoting UUID parameters, causing "invalid input syntax for type bigint" errors.

## The Fix (2 minutes)

### Step 1: Open Supabase SQL Editor
1. Go to https://supabase.com/dashboard
2. Select your project
3. Click "SQL Editor"
4. Click "New query"

### Step 2: Paste and Run This SQL

```sql
DROP FUNCTION IF EXISTS execute_sql(text, jsonb);

CREATE OR REPLACE FUNCTION execute_sql(query text, params jsonb DEFAULT '[]'::jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result jsonb;
  param_count int;
  i int;
  param_value text;
  final_query text;
BEGIN
  final_query := query;
  param_count := jsonb_array_length(params);
  
  FOR i IN 0..(param_count - 1) LOOP
    param_value := params->>i;
    final_query := replace(final_query, '$' || (i + 1)::text, '''' || param_value || '''');
  END LOOP;
  
  EXECUTE 'SELECT jsonb_agg(row_to_json(t)) FROM (' || final_query || ') t' INTO result;
  
  IF result IS NULL THEN
    result := '[]'::jsonb;
  END IF;
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RAISE EXCEPTION 'SQL execution error: %', SQLERRM;
END;
$$;

GRANT EXECUTE ON FUNCTION execute_sql(text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION execute_sql(text, jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION execute_sql(text, jsonb) TO anon;
```

### Step 3: Click "Run"

You should see: "Success. No rows returned"

### Step 4: Test It

```bash
node debug-orders-query.js
```

You should now see:
```
✅ Parameterized query works!
```

### Step 5: Test Full Connection

```bash
node test-frontend-backend-connection.js
```

All tests should pass now!

## What Changed?

**Before:** `quote_literal(param_value)` → Added double quotes → `""uuid""` → Error  
**After:** `'''' || param_value || ''''` → Single quotes → `'uuid'` → Works!

## Verify It Works

After applying the fix, your orders and shipments APIs should work:
- ✅ GET /api/v1/orders
- ✅ POST /api/v1/orders  
- ✅ GET /api/v1/shipments
- ✅ PATCH /api/v1/shipments/:id/status

The frontend will now load data correctly!
