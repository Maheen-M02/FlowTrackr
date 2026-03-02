# 🚀 Quick Fix Guide - 5 Minutes

## Problem
Orders and Shipments APIs returning 500 errors.

## Solution
Create the missing database function.

## Steps

### 1. Open Supabase SQL Editor (1 min)
- Go to https://supabase.com/dashboard
- Select your project
- Click "SQL Editor" → "New query"

### 2. Copy & Paste This SQL (2 min)

```sql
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
    param_value := params->i;
    final_query := replace(final_query, '$' || (i + 1)::text, quote_literal(param_value));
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

### 3. Run the SQL (30 sec)
- Click "Run" or press Ctrl+Enter
- You should see: "Success. No rows returned"

### 4. Restart Backend (1 min)
```bash
# Stop backend (Ctrl+C)
npm run dev
```

### 5. Test (30 sec)
```bash
node test-frontend-backend-connection.js
```

## Expected Result
```
✅ Authentication: Working
✅ Products: Working
✅ Orders: Working (was failing)
✅ Shipments: Working (was failing)
```

## Still Having Issues?

### Check Backend Logs
Look for specific error messages in the terminal where backend is running.

### Verify Function Created
Run this in SQL Editor:
```sql
SELECT routine_name FROM information_schema.routines WHERE routine_name = 'execute_sql';
```

### Check Environment Variables
Make sure `.env` has:
```
SUPABASE_URL=your_url
SUPABASE_SERVICE_ROLE_KEY=your_key  # Not ANON key!
```

## Need More Help?
See detailed guides:
- `SETUP_DATABASE_FUNCTION.md` - Detailed instructions
- `FIX_DATABASE_CONNECTION.md` - Troubleshooting
- `BACKEND_FRONTEND_CONNECTION_STATUS.md` - Full status report
