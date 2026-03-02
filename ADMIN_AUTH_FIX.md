# Admin Authentication Fix ✅

## Problem
The admin dashboard was showing 401 Unauthorized errors because the `admin.service.ts` was creating its own axios instance instead of using the shared `api.ts` instance that includes the authentication interceptor.

## Root Cause
```typescript
// OLD CODE - Created separate axios instance
import axios from 'axios';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};
```

This meant the admin service was manually getting the token from localStorage for each request, but it wasn't using the centralized api instance that has proper interceptors.

## Solution Applied
Updated `frontend/src/services/admin.service.ts` to use the shared `api` instance:

```typescript
// NEW CODE - Uses shared api instance
import api from './api';
```

All API calls now use:
```typescript
const response = await api.get('/admin/dashboard');
```

Instead of:
```typescript
const response = await axios.get(`${API_URL}/admin/dashboard`, {
  headers: getAuthHeader(),
});
```

## Benefits
1. ✅ Automatic token injection via interceptor
2. ✅ Consistent error handling (401 redirects to login)
3. ✅ Single source of truth for API configuration
4. ✅ Less code duplication

## Testing
1. Login as admin (admin@test.com / Test123!@#)
2. Should redirect to `/admin` dashboard
3. Dashboard should load without 401 errors
4. All admin pages should work (Users, Orders, Shipments, Logs)

## Files Modified
- `frontend/src/services/admin.service.ts` - Updated to use shared api instance

## Status
🎉 **FIXED** - Admin portal now properly authenticates all requests using the centralized api instance with automatic token injection.
