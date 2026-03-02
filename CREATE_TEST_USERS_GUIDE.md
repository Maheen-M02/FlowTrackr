# Create Test Users - Step by Step Guide

## Overview
Your database schema separates authentication (handled by Supabase Auth) from application roles. Here's how to create test users:

## Step 1: Create Users in Supabase Dashboard

1. Go to your Supabase project: https://jpzxlfpovkscgfhjalkx.supabase.co
2. Navigate to **Authentication** > **Users**
3. Click **Add user** > **Create new user**
4. Create these three users:

   **Buyer User:**
   - Email: `buyer@test.com`
   - Password: `Test123!@#` (or your choice)
   - Auto Confirm User: ✓ (check this box)

   **Seller User:**
   - Email: `seller@test.com`
   - Password: `Test123!@#`
   - Auto Confirm User: ✓

   **Driver User:**
   - Email: `driver@test.com`
   - Password: `Test123!@#`
   - Auto Confirm User: ✓

## Step 2: Get User UUIDs

After creating the users, you need their UUIDs. Run this in Supabase SQL Editor:

```sql
SELECT id, email, created_at 
FROM auth.users 
ORDER BY created_at DESC;
```

Copy the UUIDs for each user.

## Step 3: Run the Setup SQL

1. Open `create-test-users.sql` in this directory
2. Replace all the placeholder UUIDs with the actual UUIDs from Step 2:
   - Replace `REPLACE-WITH-BUYER-UUID` with buyer's UUID
   - Replace `REPLACE-WITH-SELLER-UUID` with seller's UUID
   - Replace `REPLACE-WITH-DRIVER-UUID` with driver's UUID
3. Copy the entire modified SQL
4. Paste and execute in Supabase SQL Editor

## Step 4: Test the Backend

Use the test script to verify everything works:

```bash
node test-backend.js
```

Or test manually with curl:

```bash
# Health check
curl http://localhost:3001/health

# Login as buyer (replace with actual credentials)
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"buyer@test.com","password":"Test123!@#"}'
```

## Alternative: Quick Setup Script

If you prefer automation, use the Node.js script:

```bash
node create-users-automated.js
```

This will:
1. Create users via Supabase Auth API
2. Automatically link them to app_users table
3. Create sample data (buyers, sellers, drivers, products)

## Troubleshooting

**Error: "column email does not exist"**
- This is expected! The `app_users` table only stores `user_id` and `role`
- Email is stored in `auth.users` (managed by Supabase)
- Follow the steps above to create users properly

**Error: "User already exists"**
- Check existing users: `SELECT * FROM auth.users;`
- Delete if needed: `DELETE FROM auth.users WHERE email = 'test@test.com';`

**Can't login after creating users**
- Make sure "Auto Confirm User" was checked when creating users
- Or manually confirm: `UPDATE auth.users SET email_confirmed_at = NOW() WHERE email = 'buyer@test.com';`

## What Gets Created

After completing all steps, you'll have:

- ✅ 3 authenticated users (buyer, seller, driver)
- ✅ 3 app_users records with roles
- ✅ 1 buyer record with contact info
- ✅ 1 seller record with contact info
- ✅ 1 driver record (status: AVAILABLE)
- ✅ 1 buyer-seller mapping (APPROVED)
- ✅ 1 sample product
- ✅ Inventory for the product

## Next Steps

Once users are created:

1. Test authentication endpoints
2. Create orders as buyer
3. Confirm/reject orders as seller
4. Update shipment status as driver
5. Check the API documentation in `BACKEND_READY.md`
