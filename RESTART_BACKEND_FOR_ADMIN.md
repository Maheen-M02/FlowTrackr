# Restart Backend to Load Admin Routes

## The Issue

The admin routes were added to the code, but the backend server needs to be restarted to load them.

## Solution

### Step 1: Stop Current Backend

If the backend is running in a terminal, press `Ctrl+C` to stop it.

### Step 2: Start Backend Again

In the `msme-logistics-backend` directory, run:

```bash
npm run dev
```

### Step 3: Verify Admin Routes Loaded

You should see output like:
```
Server running on port 3001
```

### Step 4: Test Admin API

Run the test script:
```bash
node test-admin-api.js
```

Expected output:
```
✅ Admin logged in
✅ Dashboard metrics
✅ Users found
✅ Orders found
✅ Shipments found
✅ Audit logs found
✅ Access denied for non-admin user
✅ All admin API tests passed!
```

## Quick Commands

```bash
# In msme-logistics-backend directory:

# 1. Start backend (if not running)
npm run dev

# 2. In a NEW terminal, test admin API
node test-admin-api.js
```

## Troubleshooting

### If you see "Route not found"
- Backend is not running
- Admin routes not loaded (need restart)

### If you see "Connection refused"
- Backend is not running on port 3001
- Check if another process is using port 3001

### If you see "Invalid token"
- Token expired
- Try logging in again

## What Was Added

The following files were added and need to be loaded:
- `src/modules/admin/admin.repository.ts`
- `src/modules/admin/admin.service.ts`
- `src/modules/admin/admin.controller.ts`
- `src/modules/admin/admin.routes.ts`
- `src/middleware/requireAdmin.middleware.ts`
- `src/utils/asyncHandler.ts`

And these files were updated:
- `src/app.ts` - Added admin routes
- `src/middleware/auth.middleware.ts` - Added suspension check

All changes are in the code, just need a restart!

