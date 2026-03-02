# Apply Admin Migration - Step by Step Guide

## Step 1: Run Migration in Supabase Dashboard

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Click on "SQL Editor" in the left sidebar
4. Click "New Query"
5. Copy and paste the ENTIRE content from `migrations/012_add_admin_role_and_audit.sql`
6. Click "Run" button
7. You should see success messages in the output

## Step 2: Create Admin User

After the migration is successful, run:

```bash
node create-admin-user.js
```

This will create an admin user with:
- Email: admin@test.com
- Password: Test123!@#
- Role: ADMIN

## Step 3: Restart Backend

Restart your backend server to pick up the new admin routes (once they're implemented):

```bash
# Stop the current backend (Ctrl+C in the terminal)
# Then start it again:
npm run dev
```

## Step 4: Test Admin Login

1. Go to http://localhost:5173
2. Login with admin@test.com / Test123!@#
3. You should be redirected to the admin dashboard (once frontend is implemented)

## What This Migration Does

✅ Adds ADMIN role support (TEXT column with check constraint)
✅ Creates audit_logs table for tracking all admin actions
✅ Adds user management fields (is_active, last_login, suspended_at, etc.)
✅ Creates performance indexes
✅ Disables RLS on audit_logs for admin access

## Troubleshooting

### If migration fails:
- Check that you're using the SQL Editor in Supabase Dashboard
- Make sure you copied the ENTIRE migration file
- Check for any error messages in the output

### If admin user creation fails:
- Check that migration was applied successfully first
- Verify your .env file has correct SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
- Check the error message for specific issues

## Next Steps

After migration and admin user creation:
1. Implement backend admin module (controller, service, repository, routes)
2. Implement frontend admin dashboard
3. Test all admin features

