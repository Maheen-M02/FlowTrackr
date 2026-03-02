# Fix Database Connection Issue

## Problem
The backend is returning 500 errors for `/api/v1/orders` and `/api/v1/shipments` endpoints with the message "Database operation failed". This is because the Supabase client is trying to call an RPC function `execute_sql` that doesn't exist in the database.

## Root Cause
The backend uses a custom Supabase client wrapper that executes raw SQL queries through an RPC function called `execute_sql`. This function needs to be created in the Supabase database.

## Solution

### Option 1: Run Migration Script (Recommended)

1. **Run the migration script:**
   ```bash
   node run-migration-003.js
   ```

2. **Restart the backend server:**
   ```bash
   npm run dev
   ```

### Option 2: Manual Setup via Supabase Dashboard

If the migration script fails, you can manually create the function:

1. **Go to Supabase Dashboard**
   - Navigate to your project at https://supabase.com/dashboard
   - Click on "SQL Editor" in the left sidebar

2. **Copy the migration SQL**
   - Open `migrations/003_create_execute_sql_function.sql`
   - Copy all the contents

3. **Execute in SQL Editor**
   - Paste the SQL into the SQL Editor
   - Click "Run" to execute

4. **Verify the function was created:**
   ```sql
   SELECT routine_name 
   FROM information_schema.routines 
   WHERE routine_name = 'execute_sql';
   ```

5. **Restart the backend server**

## What the Migration Does

The migration creates a PostgreSQL function called `execute_sql` that:
- Accepts a SQL query string and parameters as JSON
- Executes the query with parameterized values
- Returns results as JSON
- Provides proper error handling
- Grants permissions to authenticated users and service_role

## Verification

After running the migration, test the endpoints:

```bash
# Test orders endpoint
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3001/api/v1/orders

# Test shipments endpoint
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3001/api/v1/shipments
```

Or use the test script:
```bash
node test-frontend-backend-connection.js
```

## Alternative: Use Supabase Query Builder

If you prefer not to use raw SQL, you can refactor the repositories to use Supabase's query builder instead. This would require:

1. Updating `BaseRepository` to use `.from()` and `.select()` methods
2. Refactoring all repository methods
3. Removing the `execute_sql` dependency

This is a larger refactoring effort but provides better type safety and doesn't require custom RPC functions.

## Next Steps

Once the database connection is fixed:
1. ✅ Orders API will work
2. ✅ Shipments API will work
3. ✅ Frontend can load data successfully
4. ✅ Complete order flow will be functional
