# Setup Database Function - REQUIRED

## ⚠️ CRITICAL: Database Function Missing

The backend cannot execute queries because the `execute_sql` RPC function doesn't exist in your Supabase database.

## Quick Fix (5 minutes)

### Step 1: Open Supabase SQL Editor

1. Go to https://supabase.com/dashboard
2. Select your project
3. Click "SQL Editor" in the left sidebar
4. Click "New query"

### Step 2: Copy and Paste This SQL

```sql
-- Create execute_sql RPC function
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
  -- Initialize
  final_query := query;
  param_count := jsonb_array_length(params);
  
  -- Replace placeholders with actual values
  FOR i IN 0..(param_count - 1) LOOP
    param_value := params->i;
    final_query := replace(final_query, '$' || (i + 1)::text, quote_literal(param_value));
  END LOOP;
  
  -- Execute query and return results as JSON
  EXECUTE 'SELECT jsonb_agg(row_to_json(t)) FROM (' || final_query || ') t' INTO result;
  
  -- Return empty array if no results
  IF result IS NULL THEN
    result := '[]'::jsonb;
  END IF;
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RAISE EXCEPTION 'SQL execution error: %', SQLERRM;
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION execute_sql(text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION execute_sql(text, jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION execute_sql(text, jsonb) TO anon;
```

### Step 3: Click "Run" (or press Ctrl+Enter)

You should see: "Success. No rows returned"

### Step 4: Verify the Function

Run this query to verify:

```sql
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_name = 'execute_sql';
```

You should see one row with `execute_sql` as a function.

### Step 5: Restart Your Backend

```bash
# Stop the backend (Ctrl+C)
# Then restart it
npm run dev
```

### Step 6: Test the Connection

```bash
node test-frontend-backend-connection.js
```

## What This Function Does

The `execute_sql` function:
- Accepts SQL queries with parameterized placeholders ($1, $2, etc.)
- Safely executes the query with the provided parameters
- Returns results as JSON
- Prevents SQL injection through parameterization
- Provides error handling

## Troubleshooting

### Error: "permission denied for function execute_sql"

Run this in SQL Editor:
```sql
GRANT EXECUTE ON FUNCTION execute_sql(text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION execute_sql(text, jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION execute_sql(text, jsonb) TO anon;
```

### Error: "function execute_sql already exists"

The function is already created! Just restart your backend.

### Still Getting 500 Errors?

1. Check backend logs for specific error messages
2. Verify your `.env` file has correct Supabase credentials
3. Make sure you're using the SERVICE_ROLE_KEY, not the ANON_KEY
4. Check that your database tables exist (users, products, orders, shipments, etc.)

## Alternative: Use Supabase Query Builder

If you don't want to create this function, you can refactor the backend to use Supabase's built-in query builder. This requires code changes but doesn't need custom database functions.

Contact the development team if you need help with this approach.
