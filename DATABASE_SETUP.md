# Database Setup Guide

## Prerequisites

Before running the backend application, you need to set up the database schema and RPC functions in Supabase.

## Step 1: Create Database Tables

Your Supabase database should have the following tables (based on the existing schema):

- `auth.users` (managed by Supabase Auth)
- `app_users`
- `buyers`
- `sellers`
- `drivers`
- `buyer_seller_mapping`
- `products`
- `inventory`
- `orders`
- `order_items`
- `shipments`
- `payments`
- `otp_verifications`

## Step 2: Install RPC Functions (REQUIRED)

The backend code relies on three PostgreSQL RPC functions for atomic inventory management. These **must** be installed before running the application.

### How to Install:

1. **Open Supabase Dashboard**
   - Go to https://app.supabase.com
   - Select your project

2. **Navigate to SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New Query"

3. **Copy and Execute the Migration**
   - Open the file: `msme-logistics-backend/migrations/001_inventory_rpc_functions.sql`
   - Copy the entire contents
   - Paste into the Supabase SQL Editor
   - Click "Run" or press Ctrl+Enter

4. **Verify Installation**
   - You should see a success message
   - The functions are now available for the backend to call

### What Gets Installed:

Three RPC functions:
- `reserve_inventory(product_id, quantity)` - Called when orders are created
- `release_inventory(product_id, quantity)` - Called when orders are rejected
- `deduct_inventory(product_id, quantity)` - Called when shipments are completed

## Step 3: Configure Environment Variables

Create a `.env` file in the `msme-logistics-backend` directory:

```env
# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key

# Server Configuration
PORT=3000
NODE_ENV=development

# Logging
LOG_LEVEL=info
```

## Step 4: Install Dependencies

```bash
cd msme-logistics-backend
npm install
```

## Step 5: Run Tests (Optional)

Verify everything is working:

```bash
npm test
```

## Step 6: Start the Server

```bash
npm run dev
```

## Troubleshooting

### Error: "function reserve_inventory does not exist"

**Solution**: You haven't installed the RPC functions. Follow Step 2 above.

### Error: "Insufficient inventory"

**Solution**: This is expected behavior when trying to reserve more inventory than available. Check your `inventory` table has sufficient `available_qty`.

### Error: "Database connection failed"

**Solution**: 
- Verify your `SUPABASE_URL` and `SUPABASE_SERVICE_KEY` in `.env`
- Check that your Supabase project is active
- Ensure you're using the service role key, not the anon key

## Database Schema Verification

To verify your database is set up correctly, run this query in Supabase SQL Editor:

```sql
-- Check if RPC functions exist
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN ('reserve_inventory', 'release_inventory', 'deduct_inventory');

-- Check if inventory table exists
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'inventory';
```

You should see all three functions and the inventory table listed.

## Next Steps

Once the database is set up:
1. Create test data (products, inventory, users)
2. Test the API endpoints
3. Monitor logs for any database errors

## Additional Resources

- [Supabase RPC Documentation](https://supabase.com/docs/guides/database/functions)
- [PostgreSQL Functions](https://www.postgresql.org/docs/current/sql-createfunction.html)
- Project migrations: `msme-logistics-backend/migrations/`
