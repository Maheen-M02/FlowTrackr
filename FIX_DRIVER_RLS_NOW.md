# CRITICAL: Fix Driver Lookup Issue

## Problem
Driver lookup is failing intermittently due to RLS policies on the drivers table.

## Solution
Run this SQL in Supabase SQL Editor:

```sql
ALTER TABLE drivers DISABLE ROW LEVEL SECURITY;
```

## How to Apply
1. Go to Supabase Dashboard
2. Click on "SQL Editor" in the left sidebar
3. Paste the SQL above
4. Click "Run"

## Why This Works
The SERVICE_ROLE_KEY should bypass RLS, but the Supabase JS client is using the JWT token context from authenticated requests, causing the query to fail. Disabling RLS on the drivers table ensures consistent driver lookups.

## After Applying
Restart the backend and test the complete delivery flow again.
